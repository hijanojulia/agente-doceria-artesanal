window.DADOS_SIMULADOS = {
  aviso: "Dados simulados para estudo. Não são vendas reais.",
  cardapio: [
    { produto_id: "BROWNIE_INTENSO", nome: "Brownie Intenso", descricao: "Brownie sem adição de açúcar", tag: "clássico", icone: "I", preco_venda: 15 },
    { produto_id: "BROWNIE_CASTANHAS", nome: "Brownie com Castanhas", descricao: "Brownie sem adição de açúcar com castanhas", tag: "crocante", icone: "C", preco_venda: 18 },
    { produto_id: "GELEIA_150ML", nome: "Geleia caseira sem açúcar 150ml", descricao: "Geleia artesanal sem adição de açúcar", tag: "artesanal", icone: "G", preco_venda: 28 },
    { produto_id: "DEGUSTACAO_1_1", nome: "Degustação 1+1", descricao: "Um brownie de cada sabor para conhecer", tag: "para conhecer", icone: "1+1", preco_venda: 29 },
    { produto_id: "KIT_CAFE", nome: "Kit café", descricao: "Brownie no sabor escolhido com geleia", tag: "pausa doce", icone: "K", preco_venda: 39 },
    { produto_id: "KIT_4_BROWNIES", nome: "Kit 4 brownies", descricao: "Quatro brownies nos sabores escolhidos pela cliente", tag: "mais pedido", icone: "4", preco_venda: 59 }
  ],
  pedidos_pendentes: [
    { pedido_id: "SIM-PENDENTE-001", cliente: "Cliente simulada 014", data_fornada: "2027-01-29", descricao: "1 Brownie Intenso + 1 Brownie com Castanhas", valor_total: 33, status: "aguardando_aprovacao" },
    { pedido_id: "SIM-PENDENTE-002", cliente: "Cliente simulada 032", data_fornada: "2027-01-29", descricao: "1 Brownie com Castanhas", valor_total: 18, status: "aguardando_aprovacao" }
  ],
  estoque: [
    { nome: "Chocolate 70% sem adição de açúcar (simulado)", unidade: "g", estoque_atual: 50, estoque_minimo: 500, alerta: true },
    { nome: "Eritritol (simulado)", unidade: "g", estoque_atual: 415, estoque_minimo: 500, alerta: true },
    { nome: "Farinha de trigo (simulado)", unidade: "g", estoque_atual: 220, estoque_minimo: 500, alerta: true },
    { nome: "Manteiga sem sal (simulado)", unidade: "g", estoque_atual: 150, estoque_minimo: 200, alerta: true },
    { nome: "Ovos (simulado)", unidade: "un", estoque_atual: 1.5, estoque_minimo: 12, alerta: true },
    { nome: "Pote de vidro 150ml (simulado)", unidade: "un", estoque_atual: 0, estoque_minimo: 6, alerta: true }
  ],
  resultado_mensal: {
    periodo: "01/2027",
    pedidos_aprovados: 108,
    faturamento: 4390,
    ticket_medio: 40.65,
    custo_insumos: 1130.38,
    horas_trabalho: 21.27,
    custo_trabalho: 425.33,
    resultado_operacional: 2834.29,
    margem_operacional: 0.6456,
    produzido: 328,
    sobra: 90,
    percentual_sobra: 0.2744,
    custo_sobra: 237.15
  },
  fornadas: [
    { data: "05/01", dia: "terça", faturamento: 270 },
    { data: "08/01", dia: "sexta", faturamento: 579 },
    { data: "12/01", dia: "terça", faturamento: 436 },
    { data: "15/01", dia: "sexta", faturamento: 529 },
    { data: "19/01", dia: "terça", faturamento: 507 },
    { data: "22/01", dia: "sexta", faturamento: 784 },
    { data: "26/01", dia: "terça", faturamento: 374 },
    { data: "29/01", dia: "sexta", faturamento: 911 }
  ],
  producao_compras: {
    data_fornada: "2027-01-29",
    demanda: { intenso: 19, castanhas: 30, geleia: 6 },
    formas: ["1 forma 30x20 de Intenso", "2 formas 20x20 de Castanhas"],
    produzido: 56,
    sobra: 7,
    horas_trabalho: 2.86,
    custo_total_compra: 231,
    compras: [
      { insumo: "Cacau 100% (simulado)", pacotes: 1, custo: 18 },
      { insumo: "Castanhas picadas (simulado)", pacotes: 1, custo: 24 },
      { insumo: "Chocolate 70% sem adição de açúcar (simulado)", pacotes: 1, custo: 32 },
      { insumo: "Embalagem individual para brownie (simulado)", pacotes: 1, custo: 35 },
      { insumo: "Eritritol (simulado)", pacotes: 2, custo: 56 },
      { insumo: "Etiqueta (simulado)", pacotes: 1, custo: 12 },
      { insumo: "Manteiga sem sal (simulado)", pacotes: 2, custo: 18 },
      { insumo: "Morango (simulado)", pacotes: 2, custo: 36 }
    ]
  }
};
