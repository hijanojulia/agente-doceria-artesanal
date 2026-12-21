import { listarCatalogoPublico } from "./catalogo.js";
import { interpretarMensagem } from "./interpretacao.js";
import { ErroPedido, validarPedidoEstruturado } from "./pedidos.js";

// Backend seguro do Agente para Doceria Artesanal.
//
// Primeira versão local, pensada para Cloudflare Workers:
// - o navegador nunca recebe chave de IA, token da dona ou dado privado;
// - cliente vê somente catálogo público e regras de atendimento;
// - Copiloto exige Authorization Bearer comparado a env.OWNER_TOKEN;
// - Gemini entra por Secret, nunca por código ou repositório;
// - persistência real e ligação com Databricks entram nas próximas etapas.

const VERSAO = "0.1.0";
const ORIGEM_GITHUB_PAGES = "https://hijanojulia.github.io";
const TAMANHO_MAXIMO_CORPO = 16 * 1024;

const RESUMO_COPILOTO_SIMULADO = Object.freeze({
  periodo: "2027-01",
  simulado: true,
  pedidos_aprovados: 108,
  faturamento: 4390,
  resultado_operacional: 2834.29,
  margem_percentual: 64.6,
  ticket_medio: 40.65,
  sobra_brownies: 90,
  custo_sobra: 237.15,
  aviso:
    "Resumo simulado de janeiro de 2027 para estudo. Não são vendas reais.",
});

function origemPermitida(origem) {
  if (!origem) return false;
  if (origem === ORIGEM_GITHUB_PAGES) return true;

  try {
    const url = new URL(origem);
    return (
      url.protocol === "http:" &&
      (url.hostname === "localhost" || url.hostname === "127.0.0.1")
    );
  } catch {
    return false;
  }
}

function cabecalhosCors(request) {
  const origem = request.headers.get("Origin");
  if (!origemPermitida(origem)) return {};

  return {
    "Access-Control-Allow-Origin": origem,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function responderJson(request, corpo, status = 200, extras = {}) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...cabecalhosCors(request),
      ...extras,
    },
  });
}

async function lerJson(request) {
  const texto = await request.text();
  if (texto.length > TAMANHO_MAXIMO_CORPO) {
    throw new ErroPedido(413, "corpo_muito_grande", "Corpo da requisição muito grande.");
  }

  try {
    return texto ? JSON.parse(texto) : {};
  } catch {
    throw new ErroPedido(400, "json_invalido", "Envie JSON válido.");
  }
}

function comparacaoSegura(a, b) {
  const textoA = String(a ?? "");
  const textoB = String(b ?? "");
  let diferenca = textoA.length ^ textoB.length;
  const tamanho = Math.max(textoA.length, textoB.length);

  for (let i = 0; i < tamanho; i += 1) {
    diferenca |= (textoA.charCodeAt(i) || 0) ^ (textoB.charCodeAt(i) || 0);
  }

  return diferenca === 0;
}

function autorizarCopiloto(request, env) {
  const tokenConfigurado = env?.OWNER_TOKEN;
  if (!tokenConfigurado) {
    return {
      ok: false,
      resposta: responderJson(
        request,
        {
          erro: "copiloto_nao_configurado",
          mensagem:
            "A área privada ainda não foi configurada neste ambiente.",
        },
        503,
      ),
    };
  }

  const autorizacao = request.headers.get("Authorization") ?? "";
  const [tipo, token] = autorizacao.split(/\s+/, 2);

  if (tipo !== "Bearer" || !token || !comparacaoSegura(token, tokenConfigurado)) {
    return {
      ok: false,
      resposta: responderJson(
        request,
        {
          erro: "nao_autorizado",
          mensagem: "Acesso privado da dona não autorizado.",
        },
        401,
        { "WWW-Authenticate": "Bearer" },
      ),
    };
  }

  return { ok: true };
}

export async function handleRequest(request, env = {}) {
  const url = new URL(request.url);
  const caminho = url.pathname.replace(/\/+$/, "") || "/";

  if (request.method === "OPTIONS") {
    const origem = request.headers.get("Origin");
    if (origem && !origemPermitida(origem)) {
      return responderJson(
        request,
        { erro: "origem_nao_permitida", mensagem: "Origem não permitida." },
        403,
      );
    }
    return new Response(null, {
      status: 204,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        ...cabecalhosCors(request),
      },
    });
  }

  try {
    if (caminho === "/health") {
      if (request.method !== "GET") {
        return responderJson(request, { erro: "metodo_nao_permitido" }, 405, {
          Allow: "GET, OPTIONS",
        });
      }
      return responderJson(request, {
        status: "ok",
        servico: "agente-doceria-api",
        versao: VERSAO,
        modo: "simulado",
        ia_conectada: Boolean(env.GEMINI_API_KEY),
        persistencia_real: false,
        modelo_ia: env.GEMINI_API_KEY ? (env.GEMINI_MODEL || "gemini-3.5-flash-lite") : null,
      });
    }

    if (caminho === "/catalogo") {
      if (request.method !== "GET") {
        return responderJson(request, { erro: "metodo_nao_permitido" }, 405, {
          Allow: "GET, OPTIONS",
        });
      }
      return responderJson(request, {
        simulado: true,
        produtos: listarCatalogoPublico(),
      });
    }

    if (caminho === "/mensagem") {
      if (request.method !== "POST") {
        return responderJson(request, { erro: "metodo_nao_permitido" }, 405, {
          Allow: "POST, OPTIONS",
        });
      }
      const corpo = await lerJson(request);
      if (typeof corpo.mensagem !== "string" || corpo.mensagem.trim().length === 0) {
        throw new ErroPedido(
          422,
          "mensagem_invalida",
          "Informe a mensagem da cliente.",
        );
      }
      const interpretacao = await interpretarMensagem(corpo.mensagem, env);
      return responderJson(request, {
        simulado: true,
        ...interpretacao,
      });
    }

    if (caminho === "/pedidos") {
      if (request.method !== "POST") {
        return responderJson(request, { erro: "metodo_nao_permitido" }, 405, {
          Allow: "POST, OPTIONS",
        });
      }
      const corpo = await lerJson(request);
      const pedido = validarPedidoEstruturado(corpo);
      const statusHttp = pedido.acao === "escalar_dona" ? 202 : 201;
      return responderJson(
        request,
        {
          simulado: true,
          ...pedido,
        },
        statusHttp,
      );
    }

    if (caminho === "/copiloto/resumo") {
      if (request.method !== "GET") {
        return responderJson(request, { erro: "metodo_nao_permitido" }, 405, {
          Allow: "GET, OPTIONS",
        });
      }
      const autorizacao = autorizarCopiloto(request, env);
      if (!autorizacao.ok) return autorizacao.resposta;
      return responderJson(request, RESUMO_COPILOTO_SIMULADO);
    }

    return responderJson(
      request,
      {
        erro: "rota_nao_encontrada",
        mensagem: "Rota não encontrada.",
      },
      404,
    );
  } catch (erro) {
    if (erro instanceof ErroPedido) {
      return responderJson(
        request,
        {
          erro: erro.codigo,
          mensagem: erro.message,
        },
        erro.status,
      );
    }

    return responderJson(
      request,
      {
        erro: "erro_interno",
        mensagem: "Não foi possível processar a solicitação agora.",
      },
      500,
    );
  }
}

export default {
  fetch(request, env) {
    return handleRequest(request, env);
  },
};
