// Planejamento de produção e compras a partir dos pedidos aprovados.
//
// Os pedidos vêm do D1. Formas, tempos, ficha técnica e estoque desta etapa
// continuam simulados e identificados assim para a dona. A decisão é
// determinística: demanda aprovada, menor sobra, menor tempo e compras por
// pacote inteiro depois de descontar o estoque.

export const FORMAS_PRODUCAO = [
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

export const INSUMOS_SIMULADOS = [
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

export function expandirDemanda(pedidos) {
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

export function planejarFornada(pedidos, dataFornada = null) {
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

export function planejarProducao(pedidosAprovados) {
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
