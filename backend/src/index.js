import { listarCatalogoPublico } from "./catalogo.js";
import { interpretarMensagem } from "./interpretacao.js";
import { ErroPedido, validarPedidoEstruturado } from "./pedidos.js";
import { planejarProducao } from "./producao.js";

// Backend seguro do Agente para Doceria Artesanal.
//
// Primeira versão local, pensada para Cloudflare Workers:
// - o navegador nunca recebe chave de IA, token da dona ou dado privado;
// - cliente vê somente catálogo público e regras de atendimento;
// - Copiloto exige Authorization Bearer comparado a env.OWNER_TOKEN;
// - Gemini entra por Secret, nunca por código ou repositório;
// - pedidos são gravados no D1 quando env.DB está vinculado;
// - ligação analítica com Databricks entra em etapa posterior.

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
    "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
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

async function gravarPedido(env, pedido) {
  if (!env.DB) return { ...pedido, persistencia: "nao_gravado_sem_banco" };
  const comandos = [
    env.DB.prepare(
      `INSERT INTO pedidos
       (pedido_id, cliente_nome, cliente_contato, data_fornada, tipo_entrega,
        endereco_entrega, observacoes, status, total, criado_em, atualizado_em)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      pedido.pedido_id, pedido.cliente.nome, pedido.cliente.contato,
      pedido.data_fornada, pedido.tipo_entrega, pedido.endereco_entrega,
      pedido.observacoes, pedido.status, pedido.total, pedido.criado_em,
      pedido.atualizado_em,
    ),
    ...pedido.itens.map((item) => env.DB.prepare(
      `INSERT INTO itens_pedido
       (pedido_id, produto_id, nome, quantidade, preco_unitario, subtotal,
        qtd_intenso, qtd_castanhas)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      pedido.pedido_id, item.produto_id, item.nome, item.quantidade,
      item.preco_unitario, item.subtotal, item.qtd_intenso ?? null,
      item.qtd_castanhas ?? null,
    )),
  ];
  await env.DB.batch(comandos);
  return { ...pedido, persistencia: "gravado_d1" };
}

async function listarPedidos(env) {
  if (!env.DB) return [];
  const pedidos = await env.DB.prepare(
    `SELECT pedido_id, cliente_nome, cliente_contato, data_fornada,
            tipo_entrega, endereco_entrega, observacoes, status, total,
            criado_em, atualizado_em
       FROM pedidos ORDER BY criado_em DESC LIMIT 100`,
  ).all();
  const itens = await env.DB.prepare(
    `SELECT pedido_id, produto_id, nome, quantidade, preco_unitario,
            subtotal, qtd_intenso, qtd_castanhas
       FROM itens_pedido ORDER BY id ASC`,
  ).all();
  const porPedido = new Map();
  for (const item of itens.results ?? []) {
    const lista = porPedido.get(item.pedido_id) ?? [];
    lista.push(item);
    porPedido.set(item.pedido_id, lista);
  }
  return (pedidos.results ?? []).map((pedido) => ({
    ...pedido,
    cliente: { nome: pedido.cliente_nome, contato: pedido.cliente_contato },
    itens: porPedido.get(pedido.pedido_id) ?? [],
  }));
}

async function atualizarStatusPedido(env, pedidoId, novoStatus) {
  if (!env.DB) return null;
  const agora = new Date().toISOString();
  const resultado = await env.DB.prepare(
    `UPDATE pedidos SET status = ?, atualizado_em = ?
      WHERE pedido_id = ? AND status = 'aguardando_aprovacao'`,
  ).bind(novoStatus, agora, pedidoId).run();
  if (!resultado?.meta?.changes) return null;
  return { pedido_id: pedidoId, status: novoStatus, atualizado_em: agora };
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
        persistencia_real: Boolean(env.DB),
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
      const validado = validarPedidoEstruturado(corpo);
      if (validado.acao === "escalar_dona") {
        return responderJson(request, { simulado: true, ...validado }, 202);
      }
      const pedido = await gravarPedido(env, validado);
      return responderJson(request, { simulado: true, ...pedido }, 201);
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

    if (caminho === "/copiloto/pedidos") {
      if (request.method !== "GET") {
        return responderJson(request, { erro: "metodo_nao_permitido" }, 405, { Allow: "GET, OPTIONS" });
      }
      const autorizacao = autorizarCopiloto(request, env);
      if (!autorizacao.ok) return autorizacao.resposta;
      return responderJson(request, {
        persistencia_real: Boolean(env.DB),
        pedidos: await listarPedidos(env),
      });
    }

    if (caminho === "/copiloto/producao") {
      if (request.method !== "GET") return responderJson(request, { erro: "metodo_nao_permitido" }, 405, { Allow: "GET, OPTIONS" });
      const autorizacao = autorizarCopiloto(request, env);
      if (!autorizacao.ok) return autorizacao.resposta;
      const pedidos = await listarPedidos(env);
      return responderJson(request, planejarProducao(pedidos.filter((pedido) => pedido.status === "aprovado")));
    }

    const statusPedido = caminho.match(/^\/copiloto\/pedidos\/([^/]+)\/status$/);
    if (statusPedido) {
      if (request.method !== "POST") {
        return responderJson(request, { erro: "metodo_nao_permitido" }, 405, { Allow: "POST, OPTIONS" });
      }
      const autorizacao = autorizarCopiloto(request, env);
      if (!autorizacao.ok) return autorizacao.resposta;
      const corpo = await lerJson(request);
      if (!["aprovado", "recusado"].includes(corpo.status)) {
        throw new ErroPedido(422, "status_invalido", "Status precisa ser aprovado ou recusado.");
      }
      const atualizado = await atualizarStatusPedido(
        env, decodeURIComponent(statusPedido[1]), corpo.status,
      );
      if (!atualizado) {
        return responderJson(request, {
          erro: "pedido_nao_pendente",
          mensagem: "Pedido não encontrado ou já decidido.",
        }, 409);
      }
      return responderJson(request, atualizado);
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
