import assert from "node:assert/strict";
import test from "node:test";

import { handleRequest } from "../src/index.js";

const ORIGEM = "https://hijanojulia.github.io";

function requisicao(caminho, opcoes = {}) {
  return new Request(`https://agente-doceria-api.exemplo${caminho}`, {
    ...opcoes,
    headers: {
      Origin: ORIGEM,
      "Content-Type": "application/json",
      ...(opcoes.headers ?? {}),
    },
  });
}

async function json(resposta) {
  return JSON.parse(await resposta.text());
}

test("health informa modo simulado sem IA nem persistência real", async () => {
  const resposta = await handleRequest(requisicao("/health"));
  const corpo = await json(resposta);

  assert.equal(resposta.status, 200);
  assert.equal(corpo.status, "ok");
  assert.equal(corpo.modo, "simulado");
  assert.equal(corpo.ia_conectada, false);
  assert.equal(corpo.persistencia_real, false);
});

test("catálogo público não expõe custo, margem nem receita", async () => {
  const resposta = await handleRequest(requisicao("/catalogo"));
  const corpo = await json(resposta);
  const texto = JSON.stringify(corpo).toLowerCase();

  assert.equal(resposta.status, 200);
  assert.equal(corpo.produtos.length, 6);
  assert.equal(
    corpo.produtos.find((produto) => produto.produto_id === "KIT_4_BROWNIES")
      .preco_venda,
    59,
  );
  assert.equal(texto.includes("custo"), false);
  assert.equal(texto.includes("margem"), false);
  assert.equal(texto.includes("receita"), false);
});

test("Kit 4 completo calcula total e aguarda aprovação", async () => {
  const resposta = await handleRequest(
    requisicao("/mensagem", {
      method: "POST",
      body: JSON.stringify({
        mensagem: "Oi, quero 1 kit 4 com 3 intenso e 1 castanhas para sexta",
      }),
    }),
  );
  const corpo = await json(resposta);

  assert.equal(resposta.status, 200);
  assert.equal(corpo.acao, "pedido_montado");
  assert.equal(corpo.status, "aguardando_aprovacao");
  assert.equal(corpo.total, 59);
  assert.equal(corpo.itens[0].qtd_intenso, 3);
  assert.equal(corpo.itens[0].qtd_castanhas, 1);
});

test("Kit 4 aceita todas as divisões completas", async () => {
  const casos = [
    ["quero um kit 4 com 2 intenso e 2 castanhas", 2, 2],
    ["quero um kit 4 com 3 intenso e 1 castanhas", 3, 1],
    ["quero um kit 4 com 1 intenso e 3 castanhas", 1, 3],
    ["quero um kit 4 com 4 intenso", 4, 0],
    ["quero um kit 4 com 4 castanhas", 0, 4],
  ];

  for (const [mensagem, intenso, castanhas] of casos) {
    const resposta = await handleRequest(
      requisicao("/mensagem", {
        method: "POST",
        body: JSON.stringify({ mensagem }),
      }),
    );
    const corpo = await json(resposta);
    assert.equal(corpo.status, "aguardando_aprovacao", mensagem);
    assert.equal(corpo.itens[0].qtd_intenso, intenso, mensagem);
    assert.equal(corpo.itens[0].qtd_castanhas, castanhas, mensagem);
  }
});

test("Kit 4 sem sabores pergunta a divisão antes de montar", async () => {
  const resposta = await handleRequest(
    requisicao("/mensagem", {
      method: "POST",
      body: JSON.stringify({ mensagem: "Quero um kit 4" }),
    }),
  );
  const corpo = await json(resposta);

  assert.equal(corpo.acao, "perguntar");
  assert.equal(corpo.status, "aguardando_informacao");
  assert.match(corpo.pergunta, /2 Intenso \+ 2 Castanhas/);
  assert.match(corpo.pergunta, /4 Castanhas/);
});

test("Kit café sem sabor pergunta Intenso ou Castanhas", async () => {
  const resposta = await handleRequest(
    requisicao("/mensagem", {
      method: "POST",
      body: JSON.stringify({ mensagem: "Quero 1 kit café" }),
    }),
  );
  const corpo = await json(resposta);

  assert.equal(corpo.acao, "perguntar");
  assert.match(corpo.pergunta, /Intenso ou com Castanhas/);
});

test("alergia escala para a dona", async () => {
  const resposta = await handleRequest(
    requisicao("/mensagem", {
      method: "POST",
      body: JSON.stringify({
        mensagem: "Tenho alergia a nozes, posso comer o brownie?",
      }),
    }),
  );
  const corpo = await json(resposta);

  assert.equal(corpo.acao, "escalar_dona");
  assert.equal(corpo.status, "aguardando_dona");
});

test("mensagem desconhecida pede esclarecimento sem inventar produto", async () => {
  const resposta = await handleRequest(
    requisicao("/mensagem", {
      method: "POST",
      body: JSON.stringify({ mensagem: "Vocês fazem bolo de aniversário?" }),
    }),
  );
  const corpo = await json(resposta);

  assert.equal(corpo.acao, "perguntar");
  assert.equal(corpo.status, "aguardando_informacao");
  assert.equal(corpo.total, undefined);
});

test("pedido estruturado recalcula total no servidor", async () => {
  const resposta = await handleRequest(
    requisicao("/pedidos", {
      method: "POST",
      body: JSON.stringify({
        cliente: { nome: "Cliente Simulada", contato: "simulada-001" },
        itens: [
          {
            produto_id: "KIT_4_BROWNIES",
            quantidade: 2,
            qtd_intenso: 6,
            qtd_castanhas: 2,
          },
          { produto_id: "GELEIA_150ML", quantidade: 1 },
        ],
        total: 146,
      }),
    }),
  );
  const corpo = await json(resposta);

  assert.equal(resposta.status, 201);
  assert.equal(corpo.status, "aguardando_aprovacao");
  assert.equal(corpo.total, 146);
  assert.equal(corpo.persistencia, "nao_gravado_sem_banco");
});

test("pedido inválido é rejeitado", async () => {
  const resposta = await handleRequest(
    requisicao("/pedidos", {
      method: "POST",
      body: JSON.stringify({
        cliente: { nome: "Cliente Simulada", contato: "simulada-001" },
        itens: [
          {
            produto_id: "KIT_4_BROWNIES",
            quantidade: 1,
            qtd_intenso: 3,
            qtd_castanhas: 0,
          },
        ],
      }),
    }),
  );
  const corpo = await json(resposta);

  assert.equal(resposta.status, 422);
  assert.equal(corpo.erro, "divisao_kit_4_invalida");
});

test("total divergente enviado pelo navegador é rejeitado", async () => {
  const resposta = await handleRequest(
    requisicao("/pedidos", {
      method: "POST",
      body: JSON.stringify({
        cliente: { nome: "Cliente Simulada", contato: "simulada-001" },
        itens: [{ produto_id: "BROWNIE_INTENSO", quantidade: 1 }],
        total: 1,
      }),
    }),
  );
  const corpo = await json(resposta);

  assert.equal(resposta.status, 422);
  assert.equal(corpo.erro, "total_divergente");
});

test("resumo privado sem token configurado retorna 503 seguro", async () => {
  const resposta = await handleRequest(requisicao("/copiloto/resumo"), {});
  const corpo = await json(resposta);

  assert.equal(resposta.status, 503);
  assert.equal(corpo.erro, "copiloto_nao_configurado");
});

test("resumo privado bloqueia token ausente ou errado", async () => {
  const semToken = await handleRequest(requisicao("/copiloto/resumo"), {
    OWNER_TOKEN: "token-de-teste-local",
  });
  assert.equal(semToken.status, 401);

  const tokenErrado = await handleRequest(
    requisicao("/copiloto/resumo", {
      headers: { Authorization: "Bearer errado" },
    }),
    { OWNER_TOKEN: "token-de-teste-local" },
  );
  assert.equal(tokenErrado.status, 401);
});

test("resumo privado libera somente com Bearer correto", async () => {
  const resposta = await handleRequest(
    requisicao("/copiloto/resumo", {
      headers: { Authorization: "Bearer token-de-teste-local" },
    }),
    { OWNER_TOKEN: "token-de-teste-local" },
  );
  const corpo = await json(resposta);

  assert.equal(resposta.status, 200);
  assert.equal(corpo.simulado, true);
  assert.equal(corpo.pedidos_aprovados, 108);
  assert.equal(corpo.ticket_medio, 40.65);
});

test("CORS libera GitHub Pages e bloqueia origem estranha no preflight", async () => {
  const permitido = await handleRequest(
    requisicao("/mensagem", { method: "OPTIONS" }),
  );
  assert.equal(permitido.status, 204);
  assert.equal(
    permitido.headers.get("Access-Control-Allow-Origin"),
    ORIGEM,
  );

  const bloqueado = await handleRequest(
    new Request("https://agente-doceria-api.exemplo/mensagem", {
      method: "OPTIONS",
      headers: { Origin: "https://site-estranho.exemplo" },
    }),
  );
  assert.equal(bloqueado.status, 403);
  assert.equal(bloqueado.headers.get("Access-Control-Allow-Origin"), null);
});


test("Gemini interpreta linguagem livre e regras calculam o total", async () => {
  const fetchOriginal = globalThis.fetch;
  globalThis.fetch = async (url, opcoes) => {
    assert.match(String(url), /gemini-3\.5-flash-lite:generateContent/);
    assert.equal(opcoes.headers["x-goog-api-key"], "chave-de-teste");
    return new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify({
        acao: "pedido",
        itens: [{ produto_id: "KIT_4_BROWNIES", quantidade: 1, qtd_intenso: 3, qtd_castanhas: 1 }],
      }) }] } }],
    }), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  try {
    const resposta = await handleRequest(
      requisicao("/mensagem", {
        method: "POST",
        body: JSON.stringify({ mensagem: "Quero aquela caixinha que vem quatro, deixa só um crocante e o resto do forte, pego depois do treino" }),
      }),
      { GEMINI_API_KEY: "chave-de-teste" },
    );
    const corpo = await json(resposta);
    assert.equal(corpo.ia_utilizada, true);
    assert.equal(corpo.origem_interpretacao, "gemini");
    assert.equal(corpo.total, 59);
    assert.equal(corpo.status, "aguardando_aprovacao");
  } finally {
    globalThis.fetch = fetchOriginal;
  }
});

test("falha do Gemini volta para as regras sem quebrar o atendimento", async () => {
  const fetchOriginal = globalThis.fetch;
  globalThis.fetch = async () => new Response("erro", { status: 500 });
  try {
    const resposta = await handleRequest(
      requisicao("/mensagem", {
        method: "POST",
        body: JSON.stringify({ mensagem: "Quero 1 kit café com castanhas" }),
      }),
      { GEMINI_API_KEY: "chave-de-teste" },
    );
    const corpo = await json(resposta);
    assert.equal(corpo.ia_utilizada, false);
    assert.equal(corpo.origem_interpretacao, "regras");
    assert.equal(corpo.total, 39);
  } finally {
    globalThis.fetch = fetchOriginal;
  }
});


test("pedido é gravado no D1, listado para a dona e aprovado uma vez", async () => {
  const pedidos = [];
  const itens = [];
  const DB = {
    prepare(sql) {
      return {
        valores: [],
        bind(...valores) { this.valores = valores; return this; },
        async all() {
          return { results: sql.includes("FROM itens_pedido") ? itens : pedidos };
        },
        async run() {
          const pedido = pedidos.find((item) => item.pedido_id === this.valores[2]);
          if (!pedido || pedido.status !== "aguardando_aprovacao") return { meta: { changes: 0 } };
          pedido.status = this.valores[0];
          pedido.atualizado_em = this.valores[1];
          return { meta: { changes: 1 } };
        },
        sql,
      };
    },
    async batch(comandos) {
      for (const comando of comandos) {
        const v = comando.valores;
        if (comando.sql.includes("INSERT INTO pedidos")) {
          pedidos.push({
            pedido_id: v[0], cliente_nome: v[1], cliente_contato: v[2],
            data_fornada: v[3], tipo_entrega: v[4], endereco_entrega: v[5],
            observacoes: v[6], status: v[7], total: v[8], criado_em: v[9],
            atualizado_em: v[10],
          });
        } else {
          itens.push({
            pedido_id: v[0], produto_id: v[1], nome: v[2], quantidade: v[3],
            preco_unitario: v[4], subtotal: v[5], qtd_intenso: v[6],
            qtd_castanhas: v[7],
          });
        }
      }
    },
  };
  const env = { DB, OWNER_TOKEN: "token-dona-teste" };
  const criado = await handleRequest(requisicao("/pedidos", {
    method: "POST",
    body: JSON.stringify({
      cliente: { nome: "Cliente Teste", contato: "teste-001" },
      itens: [{ produto_id: "KIT_4_BROWNIES", quantidade: 1, qtd_intenso: 3, qtd_castanhas: 1 }],
      data_fornada: "2027-01-29", tipo_entrega: "retirada", total: 59,
    }),
  }), env);
  const pedido = await json(criado);
  assert.equal(criado.status, 201);
  assert.equal(pedido.persistencia, "gravado_d1");
  assert.equal(pedidos.length, 1);
  assert.equal(itens.length, 1);

  const lista = await handleRequest(requisicao("/copiloto/pedidos", {
    headers: { Authorization: "Bearer token-dona-teste" },
  }), env);
  const dados = await json(lista);
  assert.equal(dados.pedidos[0].pedido_id, pedido.pedido_id);
  assert.equal(dados.pedidos[0].itens[0].qtd_intenso, 3);

  const aprovar = () => handleRequest(requisicao(`/copiloto/pedidos/${pedido.pedido_id}/status`, {
    method: "POST",
    headers: { Authorization: "Bearer token-dona-teste" },
    body: JSON.stringify({ status: "aprovado" }),
  }), env);
  assert.equal((await aprovar()).status, 200);
  assert.equal((await aprovar()).status, 409);
});


test("produção usa pedidos aprovados e recomenda formas, compras e decisões", async () => {
  const { planejarProducao } = await import("../src/producao.js");
  const plano = planejarProducao([{
    pedido_id: "PED-TESTE", status: "aprovado", total: 59, data_fornada: "2027-01-29",
    itens: [{ produto_id: "KIT_4_BROWNIES", quantidade: 1, qtd_intenso: 3, qtd_castanhas: 1 }],
  }]);
  const fornada = plano.fornadas[0];
  assert.equal(fornada.demanda.intenso, 3);
  assert.equal(fornada.demanda.castanhas, 1);
  assert.equal(fornada.producao.brownies_produzidos, 32);
  assert.equal(fornada.producao.sobra_brownies, 28);
  assert.ok(fornada.custo_total_compras > 0);
  assert.ok(fornada.decisoes.some((decisao) => decisao.tipo === "sobra"));
});
