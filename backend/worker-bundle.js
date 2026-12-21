// ===== catalogo.js =====
// Catálogo público da doceria.
//
// Este módulo contém somente informações que podem aparecer para a cliente:
// nome, descrição pública, preço de venda e se o produto está ativo.
// Custo, margem, receita, estoque e ficha técnica nunca entram aqui.

const CATALOGO = Object.freeze([
  Object.freeze({
    produto_id: "BROWNIE_INTENSO",
    nome: "Brownie Intenso",
    descricao: "Brownie sem adição de açúcar, com chocolate intenso.",
    preco_venda: 15,
    ativo: true,
  }),
  Object.freeze({
    produto_id: "BROWNIE_CASTANHAS",
    nome: "Brownie com Castanhas",
    descricao: "Brownie sem adição de açúcar, com castanhas.",
    preco_venda: 18,
    ativo: true,
  }),
  Object.freeze({
    produto_id: "GELEIA_150ML",
    nome: "Geleia caseira sem açúcar 150 ml",
    descricao: "Geleia caseira sem adição de açúcar, pote de 150 ml.",
    preco_venda: 28,
    ativo: true,
  }),
  Object.freeze({
    produto_id: "DEGUSTACAO_1_1",
    nome: "Degustação 1+1",
    descricao: "Degustação com dois brownies para conhecer os sabores.",
    preco_venda: 29,
    ativo: true,
  }),
  Object.freeze({
    produto_id: "KIT_CAFE",
    nome: "Kit café",
    descricao: "Um brownie no sabor escolhido acompanhado de geleia caseira.",
    preco_venda: 39,
    ativo: true,
    requer_escolha_sabor: true,
  }),
  Object.freeze({
    produto_id: "KIT_4_BROWNIES",
    nome: "Kit 4 brownies",
    descricao: "Quatro brownies, com a divisão de sabores escolhida pela cliente.",
    preco_venda: 59,
    ativo: true,
    requer_escolha_sabor: true,
  }),
]);

function listarCatalogoPublico() {
  return CATALOGO
    .filter((produto) => produto.ativo)
    .map((produto) => ({ ...produto }));
}

function buscarProdutoAtivo(produtoId) {
  return CATALOGO.find(
    (produto) => produto.ativo && produto.produto_id === produtoId,
  );
}

function montarItemPrecificado(produtoId, quantidade, sabores = null) {
  const produto = buscarProdutoAtivo(produtoId);
  if (!produto) return null;

  const item = {
    produto_id: produto.produto_id,
    nome: produto.nome,
    quantidade,
    preco_unitario: produto.preco_venda,
    subtotal: arredondarMoeda(produto.preco_venda * quantidade),
  };

  if (sabores) {
    item.qtd_intenso = sabores.qtd_intenso;
    item.qtd_castanhas = sabores.qtd_castanhas;
  }

  return item;
}

function arredondarMoeda(valor) {
  return Math.round((Number(valor) + Number.EPSILON) * 100) / 100;
}

// ===== interpretacao.js =====
// Interpretação por Gemini com validação determinística.
//
// O Gemini é acessado somente pelo backend, com a chave guardada como Secret
// na Cloudflare (env.GEMINI_API_KEY). Ele sugere uma saída estruturada, mas
// esta camada continua validando produto, sabores, quantidade, preço, total,
// alergia e status antes de qualquer pedido ser aceito. Se a IA falhar ou
// devolver algo inválido, as regras locais assumem como reserva.

const NUMEROS_POR_EXTENSO = new Map([
  ["um", 1],
  ["uma", 1],
  ["dois", 2],
  ["duas", 2],
  ["tres", 3],
  ["quatro", 4],
  ["cinco", 5],
  ["seis", 6],
  ["sete", 7],
  ["oito", 8],
  ["nove", 9],
  ["dez", 10],
]);

const PADRAO_NUMERO = String.raw`(?:\d+|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez)`;

const TERMOS_ESCALAR_DONA = [
  "alergia",
  "alergico",
  "alergica",
  "restricao alimentar",
  "intolerancia",
  "intolerante",
  "sem gluten",
  "sem lactose",
  "celiaco",
  "celiaca",
  "diabetes",
  "diabetico",
  "diabetica",
];

function normalizarTexto(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function numero(valor, padrao = 1) {
  if (valor === undefined || valor === null || valor === "") return padrao;
  const texto = normalizarTexto(valor);
  if (/^\d+$/.test(texto)) return Number(texto);
  return NUMEROS_POR_EXTENSO.get(texto) ?? padrao;
}

function quantidadeAntesDe(texto, padraoProduto) {
  const regex = new RegExp(
    String.raw`(?:^|\b)(${PADRAO_NUMERO})\s*(?:x\s*)?(?:${padraoProduto})\b`,
    "i",
  );
  const encontrado = texto.match(regex);
  return encontrado ? numero(encontrado[1], 1) : 1;
}

function contemKit4(texto) {
  return /\bkit\s*(?:4|quatro|com\s+quatro)\b/.test(texto);
}

function contemKitCafe(texto) {
  return /\bkit\s+cafe\b/.test(texto);
}

function extrairDivisaoKit4(texto, quantidadeKits) {
  if (/\b(?:2|dois|duas)\s+de\s+cada\b/.test(texto) || /\bmetade\s+de\s+cada\b/.test(texto)) {
    return { qtd_intenso: 2 * quantidadeKits, qtd_castanhas: 2 * quantidadeKits };
  }

  if (/\b(?:todos|tudo|4|quatro)\s+(?:de\s+)?intenso\b/.test(texto)) {
    return { qtd_intenso: 4 * quantidadeKits, qtd_castanhas: 0 };
  }

  if (/\b(?:todos|tudo|4|quatro)\s+(?:de\s+)?castanhas?\b/.test(texto)) {
    return { qtd_intenso: 0, qtd_castanhas: 4 * quantidadeKits };
  }

  const intensoECastanhas = texto.match(
    new RegExp(
      String.raw`\b(${PADRAO_NUMERO})\s+(?:de\s+)?intenso\s+e\s+(${PADRAO_NUMERO})\s+(?:de\s+)?castanhas?\b`,
      "i",
    ),
  );
  if (intensoECastanhas) {
    const intenso = numero(intensoECastanhas[1]);
    const castanhas = numero(intensoECastanhas[2]);
    if (intenso + castanhas === 4) {
      return {
        qtd_intenso: intenso * quantidadeKits,
        qtd_castanhas: castanhas * quantidadeKits,
      };
    }
    return null;
  }

  const castanhasEIntenso = texto.match(
    new RegExp(
      String.raw`\b(${PADRAO_NUMERO})\s+(?:de\s+)?castanhas?\s+e\s+(${PADRAO_NUMERO})\s+(?:de\s+)?intenso\b`,
      "i",
    ),
  );
  if (castanhasEIntenso) {
    const castanhas = numero(castanhasEIntenso[1]);
    const intenso = numero(castanhasEIntenso[2]);
    if (intenso + castanhas === 4) {
      return {
        qtd_intenso: intenso * quantidadeKits,
        qtd_castanhas: castanhas * quantidadeKits,
      };
    }
    return null;
  }

  const soCastanhas = texto.match(
    new RegExp(
      String.raw`\b(?:so|apenas)\s+(${PADRAO_NUMERO})\s+(?:com\s+|de\s+)?castanhas?\b`,
      "i",
    ),
  );
  if (soCastanhas) {
    const castanhas = numero(soCastanhas[1]);
    if (castanhas >= 0 && castanhas <= 4) {
      return {
        qtd_intenso: (4 - castanhas) * quantidadeKits,
        qtd_castanhas: castanhas * quantidadeKits,
      };
    }
  }

  const soIntenso = texto.match(
    new RegExp(
      String.raw`\b(?:so|apenas)\s+(${PADRAO_NUMERO})\s+(?:com\s+|de\s+)?intenso\b`,
      "i",
    ),
  );
  if (soIntenso) {
    const intenso = numero(soIntenso[1]);
    if (intenso >= 0 && intenso <= 4) {
      return {
        qtd_intenso: intenso * quantidadeKits,
        qtd_castanhas: (4 - intenso) * quantidadeKits,
      };
    }
  }

  return null;
}

function extrairSaborKitCafe(texto) {
  const trecho = texto.match(/\bkit\s+cafe\b(.{0,80})/)?.[1] ?? texto;
  const temIntenso = /\bintenso\b/.test(trecho);
  const temCastanhas = /\bcastanhas?\b/.test(trecho);

  if (temIntenso && !temCastanhas) return { qtd_intenso: 1, qtd_castanhas: 0 };
  if (temCastanhas && !temIntenso) return { qtd_intenso: 0, qtd_castanhas: 1 };
  return null;
}

function removerTrechosDeKits(texto) {
  return texto
    .replace(/\bkit\s*(?:4|quatro|com\s+quatro)\b/g, " ")
    .replace(/\bkit\s+cafe\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extrairItensDiretos(textoOriginal) {
  const texto = removerTrechosDeKits(textoOriginal);
  const itens = [];

  const regras = [
    {
      produto_id: "DEGUSTACAO_1_1",
      padrao: String.raw`degustacao(?:\s*1\s*\+\s*1)?`,
      deteccao: /\bdegustacao\b/,
    },
    {
      produto_id: "GELEIA_150ML",
      padrao: String.raw`geleias?(?:\s+caseira)?(?:\s+sem\s+acucar)?(?:\s+150\s*ml)?`,
      deteccao: /\bgeleias?\b/,
    },
    {
      produto_id: "BROWNIE_CASTANHAS",
      padrao: String.raw`(?:brownies?\s+(?:com\s+)?castanhas?|castanhas?)`,
      deteccao: /\bcastanhas?\b/,
    },
    {
      produto_id: "BROWNIE_INTENSO",
      padrao: String.raw`(?:brownies?\s+intenso|intenso)`,
      deteccao: /\bintenso\b/,
    },
  ];

  for (const regra of regras) {
    if (!regra.deteccao.test(texto)) continue;

    // Evita transformar a divisão de sabores do Kit 4 ou o sabor do Kit café
    // em brownies avulsos quando a mensagem só fala do kit.
    const soKit = contemKit4(textoOriginal) || contemKitCafe(textoOriginal);
    if (
      soKit &&
      (regra.produto_id === "BROWNIE_INTENSO" ||
        regra.produto_id === "BROWNIE_CASTANHAS") &&
      !/\b(?:brownie|brownies)\b/.test(texto)
    ) {
      continue;
    }

    const quantidade = quantidadeAntesDe(texto, regra.padrao);
    if (quantidade > 0) {
      itens.push(montarItemPrecificado(regra.produto_id, quantidade));
    }
  }

  return itens.filter(Boolean);
}

function respostaPergunta(pergunta, itensParciais = []) {
  return {
    acao: "perguntar",
    status: "aguardando_informacao",
    pergunta,
    mensagem: pergunta,
    itens_parciais: itensParciais,
  };
}

function interpretarMensagemRegras(mensagem) {
  const texto = normalizarTexto(mensagem);

  if (!texto) {
    return respostaPergunta(
      "Me conta o que você quer pedir? Posso montar pelo cardápio da fornada.",
    );
  }

  if (TERMOS_ESCALAR_DONA.some((termo) => texto.includes(termo))) {
    return {
      acao: "escalar_dona",
      status: "aguardando_dona",
      mensagem:
        "Para alergia ou restrição alimentar, eu chamo a dona para responder com segurança. Não vou confirmar ingredientes nem montar o pedido sozinha.",
    };
  }

  const itens = [];

  if (contemKit4(texto)) {
    const quantidade = quantidadeAntesDe(
      texto,
      String.raw`kit\s*(?:4|quatro|com\s+quatro)`,
    );
    const divisao = extrairDivisaoKit4(texto, quantidade);

    if (!divisao) {
      return respostaPergunta(
        "No Kit 4 você escolhe os sabores. Quer 2 Intenso + 2 Castanhas, 3 Intenso + 1 Castanhas, 1 Intenso + 3 Castanhas, 4 Intenso ou 4 Castanhas?",
        [
          {
            produto_id: "KIT_4_BROWNIES",
            nome: "Kit 4 brownies",
            quantidade,
          },
        ],
      );
    }

    itens.push(montarItemPrecificado("KIT_4_BROWNIES", quantidade, divisao));
  }

  if (contemKitCafe(texto)) {
    const quantidade = quantidadeAntesDe(texto, String.raw`kit\s+cafe`);
    const saborUnitario = extrairSaborKitCafe(texto);

    if (!saborUnitario) {
      return respostaPergunta(
        "No Kit café você também escolhe o sabor do brownie. Prefere Intenso ou com Castanhas?",
        [
          {
            produto_id: "KIT_CAFE",
            nome: "Kit café",
            quantidade,
          },
        ],
      );
    }

    itens.push(
      montarItemPrecificado("KIT_CAFE", quantidade, {
        qtd_intenso: saborUnitario.qtd_intenso * quantidade,
        qtd_castanhas: saborUnitario.qtd_castanhas * quantidade,
      }),
    );
  }

  itens.push(...extrairItensDiretos(texto));

  if (itens.length === 0) {
    return respostaPergunta(
      "Não consegui identificar um produto do cardápio nessa mensagem. Você quer Brownie Intenso, Brownie com Castanhas, Geleia 150 ml, Degustação 1+1, Kit café ou Kit 4 brownies?",
    );
  }

  const total = arredondarMoeda(
    itens.reduce((soma, item) => soma + item.subtotal, 0),
  );

  return {
    acao: "pedido_montado",
    status: "aguardando_aprovacao",
    itens,
    total,
    mensagem:
      "Montei o pedido pelo cardápio. Ele fica aguardando a aprovação da dona antes de qualquer confirmação.",
  };
}

const MODELO_GEMINI_PADRAO = "gemini-3.5-flash-lite";

function inteiroEntre(valor, minimo, maximo) {
  return Number.isInteger(valor) && valor >= minimo && valor <= maximo;
}

function validarSugestaoGemini(sugestao) {
  if (!sugestao || typeof sugestao !== "object" || Array.isArray(sugestao)) return null;

  if (sugestao.acao === "escalar_dona") {
    return {
      acao: "escalar_dona",
      status: "aguardando_dona",
      mensagem:
        "Para alergia ou restrição alimentar, eu chamo a dona para responder com segurança. Não vou confirmar ingredientes nem montar o pedido sozinha.",
    };
  }

  if (sugestao.acao === "perguntar" || sugestao.acao === "conversa") {
    const pergunta = typeof sugestao.pergunta === "string" ? sugestao.pergunta.trim() : "";
    const mensagem = typeof sugestao.mensagem === "string" ? sugestao.mensagem.trim() : "";
    const texto = pergunta || mensagem;
    if (!texto || texto.length > 500) return null;
    return respostaPergunta(texto);
  }

  if (sugestao.acao !== "pedido" || !Array.isArray(sugestao.itens) || sugestao.itens.length === 0 || sugestao.itens.length > 20) {
    return null;
  }

  const itens = [];
  for (const item of sugestao.itens) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const produto = buscarProdutoAtivo(item.produto_id);
    if (!produto || !inteiroEntre(item.quantidade, 1, 100)) return null;

    const qtdIntenso = item.qtd_intenso ?? 0;
    const qtdCastanhas = item.qtd_castanhas ?? 0;
    if (!inteiroEntre(qtdIntenso, 0, 400) || !inteiroEntre(qtdCastanhas, 0, 400)) return null;

    let sabores = null;
    if (produto.produto_id === "KIT_4_BROWNIES") {
      if (qtdIntenso + qtdCastanhas !== 4 * item.quantidade) {
        return respostaPergunta(
          "No Kit 4 você escolhe os sabores. Quer 2 Intenso + 2 Castanhas, 3 Intenso + 1 Castanhas, 1 Intenso + 3 Castanhas, 4 Intenso ou 4 Castanhas?",
          [{ produto_id: "KIT_4_BROWNIES", nome: "Kit 4 brownies", quantidade: item.quantidade }],
        );
      }
      sabores = { qtd_intenso: qtdIntenso, qtd_castanhas: qtdCastanhas };
    } else if (produto.produto_id === "KIT_CAFE") {
      if (qtdIntenso + qtdCastanhas !== item.quantidade) {
        return respostaPergunta(
          "No Kit café você também escolhe o sabor do brownie. Prefere Intenso ou com Castanhas?",
          [{ produto_id: "KIT_CAFE", nome: "Kit café", quantidade: item.quantidade }],
        );
      }
      sabores = { qtd_intenso: qtdIntenso, qtd_castanhas: qtdCastanhas };
    } else if (qtdIntenso !== 0 || qtdCastanhas !== 0) {
      return null;
    }

    itens.push(montarItemPrecificado(produto.produto_id, item.quantidade, sabores));
  }

  const total = arredondarMoeda(itens.reduce((soma, item) => soma + item.subtotal, 0));
  return {
    acao: "pedido_montado",
    status: "aguardando_aprovacao",
    itens,
    total,
    mensagem:
      "Montei o pedido pelo cardápio. Ele fica aguardando a aprovação da dona antes de qualquer confirmação.",
  };
}

async function interpretarComGemini(mensagem, env) {
  const catalogo = listarCatalogoPublico().map(({ produto_id, nome, descricao }) => ({ produto_id, nome, descricao }));
  const modelos = [...new Set([env.GEMINI_MODEL || MODELO_GEMINI_PADRAO, "gemini-3.8-flash"])];
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), 12000);

  const diagnosticos = [];
  try {
    for (const modelo of modelos) {
    const resposta = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`,
      {
        method: "POST",
        signal: controlador.signal,
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: [
                "Você interpreta mensagens de clientes de uma doceria artesanal por encomenda.",
                "Responda somente JSON válido, sem markdown.",
                "Use somente produtos do catálogo fornecido.",
                "Nunca invente preço, total, estoque, prazo, taxa de entrega, forma de pagamento ou confirmação de pedido.",
                "Todo pedido fica aguardando aprovação da dona.",
                "Kit 4 exige divisão de sabores somando 4 por kit. Kit café exige o sabor do brownie.",
                "Se faltar sabor, quantidade ou produto, use acao perguntar.",
                "Alergia, restrição alimentar, intolerância, glúten, lactose ou diabetes: use acao escalar_dona.",
                "Entenda linguagem informal. Exemplo: 'aquele kit com quatro, só um com castanha' significa Kit 4 com 3 Intenso e 1 Castanhas.",
                "Formato: {\"acao\":\"pedido|perguntar|escalar_dona|conversa\",\"itens\":[{\"produto_id\":\"...\",\"quantidade\":1,\"qtd_intenso\":0,\"qtd_castanhas\":0}],\"pergunta\":\"...\",\"mensagem\":\"...\"}",
                `Catálogo público: ${JSON.stringify(catalogo)}`,
              ].join("\n"),
            }],
          },
          contents: [{ role: "user", parts: [{ text: mensagem }] }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 2000,
            responseMimeType: "application/json",
          },
        }),
      },
    );

    if (!resposta.ok) { diagnosticos.push(`${modelo}:http_${resposta.status}`); continue; }
    const dados = await resposta.json();
    const textoBruto = dados?.candidates?.[0]?.content?.parts?.map((parte) => parte.text || "").join("").trim();
    if (!textoBruto) { diagnosticos.push(`${modelo}:sem_texto`); continue; }
    const texto = textoBruto.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    let sugestao = null;
    try { sugestao = validarSugestaoGemini(JSON.parse(texto)); } catch { diagnosticos.push(`${modelo}:json_invalido`); }
    if (sugestao) return { sugestao, diagnosticos };
    if (!diagnosticos.some((item) => item.startsWith(`${modelo}:`))) diagnosticos.push(`${modelo}:sugestao_invalida`);
    }
    return { sugestao: null, diagnosticos };
  } catch (erro) {
    diagnosticos.push(erro?.name === "AbortError" ? "timeout" : "erro_rede");
    return { sugestao: null, diagnosticos };
  } finally {
    clearTimeout(temporizador);
  }
}

// Ponto único de entrada da interpretação. Alergia é barrada pelas regras
// antes da IA. Com GEMINI_API_KEY configurada, o Gemini interpreta a
// linguagem e a validação determinística decide. Sem chave ou em falha,
// as regras locais continuam funcionando.
async function interpretarMensagem(mensagem, env = {}) {
  const texto = normalizarTexto(mensagem);
  if (TERMOS_ESCALAR_DONA.some((termo) => texto.includes(termo))) {
    return { ...interpretarMensagemRegras(mensagem), ia_utilizada: false, origem_interpretacao: "regras" };
  }

  const resultadoRegras = interpretarMensagemRegras(mensagem);
  if (resultadoRegras.acao === "pedido_montado") {
    return { ...resultadoRegras, ia_utilizada: false, origem_interpretacao: "regras" };
  }

  if (env.GEMINI_API_KEY) {
    const { sugestao } = await interpretarComGemini(mensagem, env);
    if (sugestao) {
      return { ...sugestao, ia_utilizada: true, origem_interpretacao: "gemini" };
    }
  }

  return { ...interpretarMensagemRegras(mensagem), ia_utilizada: false, origem_interpretacao: "regras" };
}

// ===== pedidos.js =====
// Validação de pedido estruturado no servidor.
//
// O navegador pode sugerir itens e total, mas quem decide é o backend:
// produto precisa existir e estar ativo, quantidade precisa ser válida,
// sabores precisam fechar e o total é recalculado pelo catálogo.
//
// A gravação no D1 acontece na camada HTTP quando o banco está vinculado.

class ErroPedido extends Error {
  constructor(status, codigo, mensagem) {
    super(mensagem);
    this.status = status;
    this.codigo = codigo;
  }
}

function inteiroValido(valor, minimo, maximo) {
  return Number.isInteger(valor) && valor >= minimo && valor <= maximo;
}

function validarSabores(produtoId, quantidade, item) {
  const qtdIntenso = item.qtd_intenso ?? 0;
  const qtdCastanhas = item.qtd_castanhas ?? 0;

  if (!inteiroValido(qtdIntenso, 0, 400) || !inteiroValido(qtdCastanhas, 0, 400)) {
    throw new ErroPedido(
      422,
      "sabores_invalidos",
      "As quantidades de sabores precisam ser números inteiros não negativos.",
    );
  }

  if (produtoId === "KIT_4_BROWNIES") {
    if (qtdIntenso + qtdCastanhas !== 4 * quantidade) {
      throw new ErroPedido(
        422,
        "divisao_kit_4_invalida",
        "A divisão do Kit 4 precisa somar 4 brownies por kit.",
      );
    }
    return { qtd_intenso: qtdIntenso, qtd_castanhas: qtdCastanhas };
  }

  if (produtoId === "KIT_CAFE") {
    if (qtdIntenso + qtdCastanhas !== quantidade) {
      throw new ErroPedido(
        422,
        "sabor_kit_cafe_invalido",
        "Cada Kit café precisa ter um brownie no sabor escolhido.",
      );
    }
    return { qtd_intenso: qtdIntenso, qtd_castanhas: qtdCastanhas };
  }

  if (qtdIntenso !== 0 || qtdCastanhas !== 0) {
    throw new ErroPedido(
      422,
      "sabores_nao_aplicaveis",
      "Este produto não aceita divisão de sabores.",
    );
  }

  return null;
}

function textoLimitado(valor, maximo) {
  if (typeof valor !== "string") return null;
  const texto = valor.trim();
  return texto ? texto.slice(0, maximo) : null;
}

function contemAlergiaOuRestricao(texto) {
  const normalizado = normalizarTexto(texto);
  return [
    "alergia",
    "alergico",
    "alergica",
    "restricao alimentar",
    "intolerancia",
    "intolerante",
    "sem gluten",
    "sem lactose",
    "celiaco",
    "celiaca",
  ].some((termo) => normalizado.includes(termo));
}

function validarPedidoEstruturado(corpo) {
  if (!corpo || typeof corpo !== "object" || Array.isArray(corpo)) {
    throw new ErroPedido(400, "corpo_invalido", "Envie um objeto JSON válido.");
  }

  const cliente = corpo.cliente;
  if (
    !cliente ||
    typeof cliente !== "object" ||
    typeof cliente.nome !== "string" ||
    cliente.nome.trim().length < 2 ||
    typeof cliente.contato !== "string" ||
    cliente.contato.trim().length < 3
  ) {
    throw new ErroPedido(
      422,
      "cliente_invalido",
      "Informe nome e contato da cliente para montar o pedido.",
    );
  }

  if (!Array.isArray(corpo.itens) || corpo.itens.length === 0 || corpo.itens.length > 50) {
    throw new ErroPedido(
      422,
      "itens_invalidos",
      "Informe pelo menos um item válido do cardápio.",
    );
  }

  if (contemAlergiaOuRestricao(corpo.observacoes ?? "")) {
    return {
      acao: "escalar_dona",
      status: "aguardando_dona",
      mensagem:
        "Pedido com alergia ou restrição alimentar precisa passar pela dona antes de qualquer confirmação.",
    };
  }

  const itens = corpo.itens.map((item, indice) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new ErroPedido(422, "item_invalido", `Item ${indice + 1} inválido.`);
    }

    const produto = buscarProdutoAtivo(item.produto_id);
    if (!produto) {
      throw new ErroPedido(
        422,
        "produto_invalido",
        `Produto não encontrado ou inativo: ${String(item.produto_id ?? "")}`,
      );
    }

    if (!inteiroValido(item.quantidade, 1, 100)) {
      throw new ErroPedido(
        422,
        "quantidade_invalida",
        "A quantidade de cada item precisa ser um inteiro entre 1 e 100.",
      );
    }

    const sabores = validarSabores(produto.produto_id, item.quantidade, item);
    return montarItemPrecificado(produto.produto_id, item.quantidade, sabores);
  });

  const total = arredondarMoeda(
    itens.reduce((soma, item) => soma + item.subtotal, 0),
  );

  if (
    corpo.total !== undefined &&
    corpo.total !== null &&
    Math.abs(Number(corpo.total) - total) > 0.005
  ) {
    throw new ErroPedido(
      422,
      "total_divergente",
      "O total enviado não confere com o total calculado pelo catálogo.",
    );
  }

  const agora = new Date();
  const id = `PED-${agora.toISOString().replace(/[-:.TZ]/g, "").slice(0, 14)}-${Math.random()
    .toString(36)
    .slice(2, 8)
    .toUpperCase()}`;

  return {
    pedido_id: id,
    status: "aguardando_aprovacao",
    cliente: {
      nome: cliente.nome.trim().slice(0, 120),
      contato: cliente.contato.trim().slice(0, 120),
    },
    itens,
    total,
    data_fornada: textoLimitado(corpo.data_fornada, 20),
    tipo_entrega: ["retirada", "entrega"].includes(corpo.tipo_entrega) ? corpo.tipo_entrega : "retirada",
    endereco_entrega: textoLimitado(corpo.endereco_entrega, 240),
    observacoes: textoLimitado(corpo.observacoes, 500),
    criado_em: agora.toISOString(),
    atualizado_em: agora.toISOString(),
    persistencia: "aguardando_gravacao",
    aviso: "Pedido aguardando aprovação da dona.",
  };
}

// ===== producao.js =====
// Planejamento de produção e compras a partir dos pedidos aprovados.
//
// Os pedidos vêm do D1. Formas, tempos, ficha técnica e estoque desta etapa
// continuam simulados e identificados assim para a dona. A decisão é
// determinística: demanda aprovada, menor sobra, menor tempo e compras por
// pacote inteiro depois de descontar o estoque.

const FORMAS_PRODUCAO = [
  { forma_id: "FORMA_20X20", nome: "20×20", rendimento: 16, fator_receita: 1 },
  { forma_id: "FORMA_30X20", nome: "30×20", rendimento: 24, fator_receita: 1.5 },
  { forma_id: "FORMA_35X25", nome: "35×25", rendimento: 35, fator_receita: 2.1875 },
  { forma_id: "FORMA_30X40", nome: "30×40", rendimento: 48, fator_receita: 3 },
  { forma_id: "FORMA_35X35", nome: "35×35", rendimento: 49, fator_receita: 3.0625 },
  { forma_id: "FORMA_40X40", nome: "40×40", rendimento: 64, fator_receita: 4 },
];

const TEMPOS_SIMULADOS = {
  preparo_min_forma: 20,
  forno_min_forma: 35,
  resfriamento_min: 60,
  corte_embalagem_min_unidade: 2,
  geleia_min_unidade: 10,
  horas_disponiveis: 6,
};

const INSUMOS_SIMULADOS = [
  { insumo_id: "SIM_CHOCOLATE", nome: "Chocolate 70% sem adição de açúcar", unidade: "g", tamanho_pacote: 500, preco_pacote: 32, estoque_atual: 50, estoque_minimo: 500 },
  { insumo_id: "SIM_MANTEIGA", nome: "Manteiga sem sal", unidade: "g", tamanho_pacote: 200, preco_pacote: 9, estoque_atual: 150, estoque_minimo: 200 },
  { insumo_id: "SIM_OVOS", nome: "Ovos", unidade: "un", tamanho_pacote: 30, preco_pacote: 22, estoque_atual: 1.5, estoque_minimo: 12 },
  { insumo_id: "SIM_ERITRITOL", nome: "Eritritol", unidade: "g", tamanho_pacote: 500, preco_pacote: 28, estoque_atual: 415, estoque_minimo: 500 },
  { insumo_id: "SIM_FARINHA", nome: "Farinha de trigo", unidade: "g", tamanho_pacote: 1000, preco_pacote: 7, estoque_atual: 220, estoque_minimo: 500 },
  { insumo_id: "SIM_CACAU", nome: "Cacau 100%", unidade: "g", tamanho_pacote: 200, preco_pacote: 18, estoque_atual: 175, estoque_minimo: 100 },
  { insumo_id: "SIM_CASTANHAS", nome: "Castanhas picadas", unidade: "g", tamanho_pacote: 200, preco_pacote: 24, estoque_atual: 140, estoque_minimo: 100 },
  { insumo_id: "SIM_MORANGO", nome: "Morango", unidade: "g", tamanho_pacote: 1000, preco_pacote: 18, estoque_atual: 500, estoque_minimo: 500 },
  { insumo_id: "SIM_EMBALAGEM", nome: "Embalagem individual para brownie", unidade: "un", tamanho_pacote: 100, preco_pacote: 35, estoque_atual: 84, estoque_minimo: 32 },
  { insumo_id: "SIM_ETIQUETA", nome: "Etiqueta", unidade: "un", tamanho_pacote: 100, preco_pacote: 12, estoque_atual: 88, estoque_minimo: 32 },
  { insumo_id: "SIM_POTE", nome: "Pote de vidro 150 ml", unidade: "un", tamanho_pacote: 12, preco_pacote: 18, estoque_atual: 0, estoque_minimo: 6 },
];

const FICHA_TECNICA_SIMULADA = {
  INTENSO: { SIM_CHOCOLATE: 200, SIM_MANTEIGA: 100, SIM_OVOS: 3, SIM_ERITRITOL: 150, SIM_FARINHA: 80, SIM_CACAU: 30, SIM_EMBALAGEM: 16, SIM_ETIQUETA: 16 },
  CASTANHAS: { SIM_CHOCOLATE: 200, SIM_MANTEIGA: 100, SIM_OVOS: 3, SIM_ERITRITOL: 150, SIM_FARINHA: 80, SIM_CACAU: 30, SIM_CASTANHAS: 60, SIM_EMBALAGEM: 16, SIM_ETIQUETA: 16 },
  GELEIA: { SIM_MORANGO: 250, SIM_ERITRITOL: 60, SIM_POTE: 1, SIM_ETIQUETA: 1 },
};

function arredondar(valor, casas = 2) {
  const fator = 10 ** casas;
  return Math.round((Number(valor) + Number.EPSILON) * fator) / fator;
}

function expandirDemanda(pedidos) {
  const demanda = { intenso: 0, castanhas: 0, geleia: 0, receita_aprovada: 0, pedidos: pedidos.length };
  for (const pedido of pedidos) {
    demanda.receita_aprovada += Number(pedido.total || 0);
    for (const item of pedido.itens ?? []) {
      const qtd = Number(item.quantidade || 0);
      if (item.produto_id === "BROWNIE_INTENSO") demanda.intenso += qtd;
      else if (item.produto_id === "BROWNIE_CASTANHAS") demanda.castanhas += qtd;
      else if (item.produto_id === "GELEIA_150ML") demanda.geleia += qtd;
      else if (item.produto_id === "DEGUSTACAO_1_1") {
        demanda.intenso += qtd;
        demanda.castanhas += qtd;
      } else if (item.produto_id === "KIT_4_BROWNIES" || item.produto_id === "KIT_CAFE") {
        demanda.intenso += Number(item.qtd_intenso || 0);
        demanda.castanhas += Number(item.qtd_castanhas || 0);
        if (item.produto_id === "KIT_CAFE") demanda.geleia += qtd;
      }
    }
  }
  demanda.receita_aprovada = arredondar(demanda.receita_aprovada);
  return demanda;
}

function combinacoesFormas(demanda) {
  if (demanda <= 0) return [{ formas: [], produzido: 0, sobra: 0, fator_receita: 0, minutos_trabalho: 0 }];
  const opcoes = [];
  const maxFormas = Math.max(1, Math.ceil(demanda / 16));
  function buscar(indice, restantes, escolhidas) {
    if (restantes === 0) {
      const produzido = escolhidas.reduce((soma, forma) => soma + forma.rendimento, 0);
      if (produzido < demanda) return;
      opcoes.push({
        formas: escolhidas,
        produzido,
        sobra: produzido - demanda,
        fator_receita: arredondar(escolhidas.reduce((soma, forma) => soma + forma.fator_receita, 0), 4),
        minutos_trabalho: escolhidas.length * TEMPOS_SIMULADOS.preparo_min_forma + produzido * TEMPOS_SIMULADOS.corte_embalagem_min_unidade,
      });
      return;
    }
    if (indice >= FORMAS_PRODUCAO.length) return;
    for (let qtd = 0; qtd <= restantes; qtd += 1) {
      buscar(indice + 1, restantes - qtd, [...escolhidas, ...Array(qtd).fill(FORMAS_PRODUCAO[indice])]);
    }
  }
  for (let total = 1; total <= maxFormas; total += 1) buscar(0, total, []);
  return opcoes.sort((a, b) =>
    a.sobra - b.sobra || a.minutos_trabalho - b.minutos_trabalho || a.formas.length - b.formas.length,
  );
}

function resumirFormas(combinacao) {
  const contagem = new Map();
  for (const forma of combinacao.formas) contagem.set(forma.nome, (contagem.get(forma.nome) ?? 0) + 1);
  return [...contagem.entries()].map(([nome, quantidade]) => ({ nome, quantidade }));
}

function planejarFornada(pedidos, dataFornada = null) {
  const demanda = expandirDemanda(pedidos);
  const intenso = combinacoesFormas(demanda.intenso)[0];
  const castanhas = combinacoesFormas(demanda.castanhas)[0];
  const produzido = intenso.produzido + castanhas.produzido;
  const sobra = intenso.sobra + castanhas.sobra;
  const totalFormas = intenso.formas.length + castanhas.formas.length;
  const minutosTrabalho = intenso.minutos_trabalho + castanhas.minutos_trabalho + demanda.geleia * TEMPOS_SIMULADOS.geleia_min_unidade;
  const horasTrabalho = arredondar(minutosTrabalho / 60);
  const sobraPercentual = produzido ? arredondar((sobra / produzido) * 100) : 0;

  const necessidades = new Map();
  const adicionar = (ficha, multiplicador) => {
    for (const [insumoId, quantidade] of Object.entries(ficha)) {
      necessidades.set(insumoId, (necessidades.get(insumoId) ?? 0) + quantidade * multiplicador);
    }
  };
  adicionar(FICHA_TECNICA_SIMULADA.INTENSO, intenso.fator_receita);
  adicionar(FICHA_TECNICA_SIMULADA.CASTANHAS, castanhas.fator_receita);
  adicionar(FICHA_TECNICA_SIMULADA.GELEIA, demanda.geleia);

  const compras = INSUMOS_SIMULADOS.map((insumo) => {
    const necessario = arredondar(necessidades.get(insumo.insumo_id) ?? 0);
    const falta = Math.max(0, necessario - insumo.estoque_atual);
    const pacotes = falta > 0 ? Math.ceil(falta / insumo.tamanho_pacote) : 0;
    const estoqueDepois = arredondar(insumo.estoque_atual + pacotes * insumo.tamanho_pacote - necessario);
    return {
      ...insumo,
      necessario,
      pacotes_comprar: pacotes,
      custo_compra: arredondar(pacotes * insumo.preco_pacote),
      estoque_depois: estoqueDepois,
      alerta_estoque: estoqueDepois < insumo.estoque_minimo,
    };
  }).filter((item) => item.necessario > 0);

  const decisoes = [];
  if (sobraPercentual >= 20) decisoes.push({ tipo: "sobra", titulo: "Vender a sobra antes de produzir", detalhe: `${sobra} brownies de sobra planejada (${String(sobraPercentual).replace(".", ",")}%). Ofereça reserva do excedente ou reduza a fornada antes de assar.` });
  else if (sobra > 0) decisoes.push({ tipo: "sobra", titulo: "Sobra sob controle", detalhe: `${sobra} brownies de sobra planejada. Vale oferecer como pronta entrega depois da aprovação.` });
  if (horasTrabalho > TEMPOS_SIMULADOS.horas_disponiveis) decisoes.push({ tipo: "capacidade", titulo: "Capacidade estourada", detalhe: `${String(horasTrabalho).replace(".", ",")}h estimadas para ${TEMPOS_SIMULADOS.horas_disponiveis}h disponíveis. Feche pedidos ou divida a produção.` });
  else decisoes.push({ tipo: "capacidade", titulo: "Cabe na sua capacidade simulada", detalhe: `${String(horasTrabalho).replace(".", ",")}h de trabalho estimadas, dentro das ${TEMPOS_SIMULADOS.horas_disponiveis}h disponíveis.` });
  const criticos = compras.filter((item) => item.alerta_estoque);
  if (criticos.length) decisoes.push({ tipo: "estoque", titulo: "Repor antes da próxima fornada", detalhe: criticos.map((item) => item.nome).join(", ") + " ficará abaixo do mínimo depois desta produção." });

  return {
    data_fornada: dataFornada,
    pedidos_aprovados: demanda.pedidos,
    receita_aprovada: demanda.receita_aprovada,
    demanda: { intenso: demanda.intenso, castanhas: demanda.castanhas, geleia: demanda.geleia },
    producao: {
      intenso: { formas: resumirFormas(intenso), produzido: intenso.produzido, sobra: intenso.sobra, fator_receita: intenso.fator_receita },
      castanhas: { formas: resumirFormas(castanhas), produzido: castanhas.produzido, sobra: castanhas.sobra, fator_receita: castanhas.fator_receita },
      total_formas: totalFormas,
      brownies_produzidos: produzido,
      sobra_brownies: sobra,
      sobra_percentual: sobraPercentual,
      geleias: demanda.geleia,
      minutos_trabalho: minutosTrabalho,
      horas_trabalho: horasTrabalho,
      minutos_forno_sequencial: totalFormas * TEMPOS_SIMULADOS.forno_min_forma,
      resfriamento_min: totalFormas ? TEMPOS_SIMULADOS.resfriamento_min : 0,
    },
    compras,
    custo_total_compras: arredondar(compras.reduce((soma, item) => soma + item.custo_compra, 0)),
    decisoes,
    parametros_simulados: true,
    aviso: "Pedidos aprovados são reais no banco. Formas, tempos, ficha técnica e estoque ainda são simulados nesta etapa.",
  };
}

function planejarProducao(pedidosAprovados) {
  const grupos = new Map();
  for (const pedido of pedidosAprovados) {
    const chave = pedido.data_fornada || "sem_data";
    const lista = grupos.get(chave) ?? [];
    lista.push(pedido);
    grupos.set(chave, lista);
  }
  const fornadas = [...grupos.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([data, pedidos]) => planejarFornada(pedidos, data === "sem_data" ? null : data));
  return {
    persistencia_real: true,
    pedidos_aprovados: pedidosAprovados.length,
    fornadas,
    aviso: "Produção calculada dos pedidos aprovados salvos no D1. Parâmetros operacionais ainda simulados.",
  };
}

// ===== index.js =====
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

async function handleRequest(request, env = {}) {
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
