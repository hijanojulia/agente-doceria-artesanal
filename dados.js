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
  analitica: {
    historico: [
      { mes: "ago/26", faturamento: 2680, resultado: 1510, margem: 56.3, pedidos: 71 },
      { mes: "set/26", faturamento: 3120, resultado: 1815, margem: 58.2, pedidos: 80 },
      { mes: "out/26", faturamento: 3545, resultado: 2140, margem: 60.4, pedidos: 89 },
      { mes: "nov/26", faturamento: 3980, resultado: 2465, margem: 61.9, pedidos: 99 },
      { mes: "dez/26", faturamento: 4215, resultado: 2588, margem: 61.4, pedidos: 104 },
      { mes: "jan/27", faturamento: 4390, resultado: 2834.29, margem: 64.6, pedidos: 108 }
    ],
    ganhos_perdas: [
      { rotulo: "Recompra e ticket", valor: 412, tipo: "ganho" },
      { rotulo: "Mix com Kit 4", valor: 286, tipo: "ganho" },
      { rotulo: "Sobra de produção", valor: -237.15, tipo: "perda" },
      { rotulo: "Entrega cara em região distante", valor: -148, tipo: "perda" },
      { rotulo: "Descontos sem regra", valor: -96, tipo: "perda" },
      { rotulo: "Ingrediente parado", valor: -74, tipo: "perda" }
    ],
    precificacao: [
      { produto: "Brownie Intenso", preco_atual: 15, custo_total: 5.42, mercado_min: 13, mercado_max: 18 },
      { produto: "Brownie com Castanhas", preco_atual: 18, custo_total: 6.18, mercado_min: 15, mercado_max: 21 },
      { produto: "Kit 4 brownies", preco_atual: 59, custo_total: 21.40, mercado_min: 52, mercado_max: 68 },
      { produto: "Kit café", preco_atual: 39, custo_total: 15.85, mercado_min: 34, mercado_max: 45 },
      { produto: "Geleia 150 ml", preco_atual: 28, custo_total: 11.15, mercado_min: 24, mercado_max: 34 }
    ],
    fornecedores: [
      { item: "Caixa personalizada para brownie", fornecedor: "Loja de embalagens monitorada", preco_atual_unidade: 2.85, preco_encontrado_unidade: 2.18, frete_por_unidade: 0.22, minimo: 100, estoque_dura: "2 fornadas", economia_mes: 96, decisao: "Comprar agora", motivo: "Mesmo com frete, o custo entregue cai e o estoque atual não cobre o próximo ciclo." },
      { item: "Chocolate 70% sem adição de açúcar", fornecedor: "Loja de confeitaria monitorada", preco_atual_unidade: 64, preco_encontrado_unidade: 57.90, frete_por_unidade: 3.40, minimo: 2, estoque_dura: "1 fornada", economia_mes: 58, decisao: "Comprar com cautela", motivo: "A economia existe, mas a validade precisa cobrir o consumo previsto antes de fechar." },
      { item: "Pote de vidro 150 ml", fornecedor: "Atacadista monitorado", preco_atual_unidade: 1.50, preco_encontrado_unidade: 1.18, frete_por_unidade: 0.41, minimo: 120, estoque_dura: "5 fornadas", economia_mes: 9, decisao: "Esperar", motivo: "O frete quase apaga a vantagem e o estoque ainda cobre a demanda." }
    ],
    clientes: [
      { nome: "Cliente simulada 014", pedidos: 9, gasto: 486, ticket: 54, regiao: "Centro", sinal: "Fiel, recompra a cada 9 dias" },
      { nome: "Cliente simulada 027", pedidos: 8, gasto: 431, ticket: 53.88, regiao: "Jardim Europa", sinal: "Compra Kit 4 para a família" },
      { nome: "Cliente simulada 003", pedidos: 7, gasto: 389, ticket: 55.57, regiao: "Cidade Jardim", sinal: "Alta margem, retirada no local" },
      { nome: "Cliente simulada 041", pedidos: 6, gasto: 318, ticket: 53, regiao: "Parque Novo Mundo", sinal: "Esfriando, sem compra há 24 dias" }
    ],
    plano_acao: [
      { acao: "Vender a sobra prevista com reserva antes da fornada de sexta", impacto: "Recuperar até R$ 180/mês", esforco: "Baixo", prazo: "Semana 1" },
      { acao: "Criar combo de terça com geleia para aquecer o dia fraco", impacto: "+12 pedidos/mês", esforco: "Médio", prazo: "Semana 2" },
      { acao: "Pedido mínimo para região com entrega cara", impacto: "Proteger R$ 148/mês", esforco: "Baixo", prazo: "Semana 2" },
      { acao: "Reativar clientes fiéis sem compra há mais de 21 dias", impacto: "+8 pedidos/mês", esforco: "Baixo", prazo: "Semana 3" },
      { acao: "Trocar embalagem pelo fornecedor monitorado", impacto: "Economizar R$ 96/mês", esforco: "Médio", prazo: "Semana 4" }
    ]
  },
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
