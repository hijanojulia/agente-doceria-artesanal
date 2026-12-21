import { arredondarMoeda, montarItemPrecificado } from "./catalogo.js";

// Interpretação determinística por regras.
//
// Nesta etapa não há chamada para IA externa. Quando o Gemini entrar, ele
// será acessado somente pelo backend, com a chave guardada como Secret na
// Cloudflare (env.GEMINI_API_KEY). A IA deverá devolver uma saída estruturada
// e esta camada de regras continuará validando produto, sabores, quantidade,
// preço, total, alergia e status antes de qualquer pedido ser aceito.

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

export function normalizarTexto(texto) {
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

export function interpretarMensagemRegras(mensagem) {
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

// Ponto único de entrada da interpretação. Hoje ele usa só regras.
// Na próxima etapa, o Gemini poderá sugerir a interpretação estruturada,
// mas a validação determinística acima continuará sendo a autoridade final.
export async function interpretarMensagem(mensagem, _env = {}) {
  return interpretarMensagemRegras(mensagem);
}
