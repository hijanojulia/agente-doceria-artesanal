import {
  arredondarMoeda,
  buscarProdutoAtivo,
  montarItemPrecificado,
} from "./catalogo.js";
import { normalizarTexto } from "./interpretacao.js";

// Validação de pedido estruturado no servidor.
//
// O navegador pode sugerir itens e total, mas quem decide é o backend:
// produto precisa existir e estar ativo, quantidade precisa ser válida,
// sabores precisam fechar e o total é recalculado pelo catálogo.
//
// Nesta primeira versão local não há banco de dados. O retorno é um pedido
// simulado aguardando aprovação e nada é gravado de verdade.

export class ErroPedido extends Error {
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

export function validarPedidoEstruturado(corpo) {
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
  const id = `SIM-${agora.toISOString().replace(/[-:.TZ]/g, "").slice(0, 14)}-${Math.random()
    .toString(36)
    .slice(2, 8)
    .toUpperCase()}`;

  return {
    pedido_id: id,
    status: "aguardando_aprovacao",
    cliente: {
      nome: cliente.nome.trim(),
      contato: cliente.contato.trim(),
    },
    itens,
    total,
    data_fornada: typeof corpo.data_fornada === "string" ? corpo.data_fornada : null,
    tipo_entrega: typeof corpo.tipo_entrega === "string" ? corpo.tipo_entrega : null,
    observacoes: typeof corpo.observacoes === "string" ? corpo.observacoes : null,
    criado_em: agora.toISOString(),
    persistencia: "nao_gravado_versao_local_simulada",
    aviso:
      "Pedido simulado aguardando aprovação da dona. Nesta versão local ele ainda não é gravado em banco de dados.",
  };
}
