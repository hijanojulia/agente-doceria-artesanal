// Catálogo público da doceria.
//
// Este módulo contém somente informações que podem aparecer para a cliente:
// nome, descrição pública, preço de venda e se o produto está ativo.
// Custo, margem, receita, estoque e ficha técnica nunca entram aqui.

export const CATALOGO = Object.freeze([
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

export function listarCatalogoPublico() {
  return CATALOGO
    .filter((produto) => produto.ativo)
    .map((produto) => ({ ...produto }));
}

export function buscarProdutoAtivo(produtoId) {
  return CATALOGO.find(
    (produto) => produto.ativo && produto.produto_id === produtoId,
  );
}

export function montarItemPrecificado(produtoId, quantidade, sabores = null) {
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

export function arredondarMoeda(valor) {
  return Math.round((Number(valor) + Number.EPSILON) * 100) / 100;
}
