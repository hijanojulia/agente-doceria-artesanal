const dados = window.DADOS_SIMULADOS;
const precos = Object.fromEntries(dados.cardapio.map((produto) => [produto.produto_id, produto.preco_venda]));
const moeda = (valor) => valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

let pedidosPendentes = JSON.parse(localStorage.getItem("pedidosPendentesSimulados") || "null") || [...dados.pedidos_pendentes];

function salvarPedidos() {
  localStorage.setItem("pedidosPendentesSimulados", JSON.stringify(pedidosPendentes));
}

function mostrarArea(area) {
  document.querySelectorAll(".area").forEach((elemento) => elemento.classList.remove("ativa"));
  document.querySelectorAll(".aba").forEach((elemento) => elemento.classList.remove("ativa"));
  document.getElementById(`area-${area}`).classList.add("ativa");
  document.getElementById(`aba-${area}`).classList.add("ativa");
}

document.getElementById("aba-cliente").addEventListener("click", () => mostrarArea("cliente"));
document.getElementById("aba-dona").addEventListener("click", () => mostrarArea("dona"));
document.querySelector("[data-abrir-dona]").addEventListener("click", () => {
  mostrarArea("dona");
  document.getElementById("area-dona").scrollIntoView({ behavior: "smooth" });
});

function renderizarCardapio() {
  document.getElementById("cardapio").innerHTML = dados.cardapio.map((produto) => `
    <article class="produto">
      <div class="produto-icone">${produto.icone}</div>
      <span class="status-pill tag">${produto.tag}</span>
      <h3>${produto.nome}</h3>
      <p>${produto.descricao}</p>
      <p class="preco">${moeda(produto.preco_venda)}</p>
    </article>
  `).join("");
}

function normalizar(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function numeroAntes(texto, termo) {
  const encontrado = texto.match(new RegExp(`(\\d+)\\s*(?:x\\s*)?${termo}`));
  return encontrado ? Number(encontrado[1]) : null;
}

function interpretarMensagem(mensagemOriginal) {
  const mensagem = normalizar(mensagemOriginal);

  if (/alerg|diabet|restricao|posso comer/.test(mensagem)) {
    return {
      acao: "chamar_dona",
      resposta: "Essa é uma dúvida sensível. Vou chamar a dona para responder com segurança, sem prometer nada por aqui."
    };
  }

  const itens = [];

  if (mensagem.includes("kit 4") || mensagem.includes("kit4")) {
    const quantidade = numeroAntes(mensagem, "kit\\s*4") || 1;
    const intenso = numeroAntes(mensagem, "intenso");
    const castanhas = numeroAntes(mensagem, "castanhas");

    if (intenso === null || castanhas === null) {
      return {
        acao: "perguntar_sabores",
        resposta: "Consigo montar o Kit 4. Quantos você quer do Intenso e quantos com Castanhas? Precisa somar 4 por kit."
      };
    }

    if (intenso + castanhas !== 4 * quantidade) {
      return {
        acao: "corrigir_sabores",
        resposta: `Para ${quantidade} Kit 4, os sabores precisam somar ${4 * quantidade}. Você informou ${intenso + castanhas}. Pode corrigir?`
      };
    }

    itens.push({
      produto_id: "KIT_4_BROWNIES",
      quantidade,
      descricao: `${quantidade} Kit 4 (${intenso} Intenso + ${castanhas} Castanhas)`
    });
  } else if (mensagem.includes("kit cafe")) {
    const quantidade = numeroAntes(mensagem, "kit cafe") || 1;
    const sabor = mensagem.includes("castanhas") ? "Castanhas" : mensagem.includes("intenso") ? "Intenso" : null;

    if (!sabor) {
      return {
        acao: "perguntar_sabor",
        resposta: "No Kit café, você prefere o brownie Intenso ou com Castanhas?"
      };
    }

    itens.push({
      produto_id: "KIT_CAFE",
      quantidade,
      descricao: `${quantidade} Kit café com brownie ${sabor}`
    });
  } else {
    const intenso = numeroAntes(mensagem, "(?:brownie\\s*)?intenso");
    const castanhas = numeroAntes(mensagem, "(?:brownie\\s*(?:com\\s*)?)?castanhas");
    const geleia = numeroAntes(mensagem, "geleia");
    const degustacao = numeroAntes(mensagem, "degustacao");

    if (intenso) itens.push({ produto_id: "BROWNIE_INTENSO", quantidade: intenso, descricao: `${intenso} Brownie Intenso` });
    if (castanhas) itens.push({ produto_id: "BROWNIE_CASTANHAS", quantidade: castanhas, descricao: `${castanhas} Brownie com Castanhas` });
    if (geleia) itens.push({ produto_id: "GELEIA_150ML", quantidade: geleia, descricao: `${geleia} Geleia 150ml` });
    if (degustacao) itens.push({ produto_id: "DEGUSTACAO_1_1", quantidade: degustacao, descricao: `${degustacao} Degustação 1+1` });
  }

  if (!itens.length) {
    return {
      acao: "perguntar_produto",
      resposta: "Não consegui identificar o produto com segurança. Você quer brownie, Kit 4, Kit café, geleia ou degustação?"
    };
  }

  const total = itens.reduce((soma, item) => soma + precos[item.produto_id] * item.quantidade, 0);
  const descricao = itens.map((item) => item.descricao).join(" + ");

  return {
    acao: "aguardando_aprovacao",
    descricao,
    total,
    resposta: `Montei seu pedido simulado: ${descricao}. Total: ${moeda(total)}. Ele ficou aguardando a aprovação da dona, ainda não está confirmado.`
  };
}

function adicionarMensagem(texto, tipo) {
  const historico = document.getElementById("historico-chat");
  const bolha = document.createElement("div");
  bolha.className = `mensagem ${tipo}-msg`;
  bolha.textContent = texto;
  historico.appendChild(bolha);
  historico.scrollTop = historico.scrollHeight;
}

function enviarPedido() {
  const campo = document.getElementById("mensagem-cliente");
  const mensagem = campo.value.trim();
  if (!mensagem) return;
  adicionarMensagem(mensagem, "cliente");
  const resultado = interpretarMensagem(mensagem);
  adicionarMensagem(resultado.resposta, "agente");
  campo.value = "";

  if (resultado.acao === "aguardando_aprovacao") {
    pedidosPendentes.unshift({
      pedido_id: `SIM-CONVERSA-${Date.now()}`,
      cliente: "Cliente simulada da conversa",
      data_fornada: "próxima fornada",
      descricao: resultado.descricao,
      valor_total: resultado.total,
      status: "aguardando_aprovacao"
    });
    salvarPedidos();
    renderizarPedidos();
  }
}

document.getElementById("enviar-pedido").addEventListener("click", enviarPedido);
document.getElementById("reiniciar-conversa").addEventListener("click", () => {
  document.getElementById("historico-chat").innerHTML = '<div class="mensagem agente-msg">Oi. Me conta o que você quer encomendar para terça ou sexta.</div>';
  document.getElementById("mensagem-cliente").value = "";
});
document.querySelectorAll("[data-exemplo]").forEach((botao) => {
  botao.addEventListener("click", () => {
    document.getElementById("mensagem-cliente").value = botao.dataset.exemplo;
    enviarPedido();
  });
});

function renderizarResumo() {
  const r = dados.resultado_mensal;
  const cards = [
    ["Faturamento simulado", moeda(r.faturamento), `${r.pedidos_aprovados} pedidos aprovados em ${r.periodo}`],
    ["Resultado operacional simulado", moeda(r.resultado_operacional), `Margem simulada de ${(r.margem_operacional * 100).toFixed(1).replace(".", ",")}%`],
    ["Ticket médio simulado", moeda(r.ticket_medio), "Faturamento dividido pelos pedidos aprovados"],
    ["Tempo de produção simulado", `${r.horas_trabalho.toFixed(2).replace(".", ",")} h`, `Tempo valorizado em ${moeda(r.custo_trabalho)}`],
    ["Sobra simulada", `${r.sobra} brownies`, `${(r.percentual_sobra * 100).toFixed(1).replace(".", ",")}% da produção, custando ${moeda(r.custo_sobra)}`]
  ];

  document.getElementById("resumo-mes").innerHTML = cards.map(([titulo, valor, detalhe]) => `
    <article class="resumo"><span>${titulo}</span><strong>${valor}</strong><small>${detalhe}</small></article>
  `).join("");
}

function alterarStatus(pedidoId, status) {
  pedidosPendentes = pedidosPendentes.filter((pedido) => pedido.pedido_id !== pedidoId);
  salvarPedidos();
  renderizarPedidos(status);
}

function renderizarPedidos(ultimaAcao = "") {
  const destino = document.getElementById("pedidos-pendentes");

  if (!pedidosPendentes.length) {
    destino.innerHTML = `<p class="vazio">Nenhum pedido aguardando aprovação.${ultimaAcao ? ` Último pedido ${ultimaAcao}.` : ""}</p>`;
    return;
  }

  destino.innerHTML = pedidosPendentes.map((pedido) => `
    <article class="pedido">
      <div>
        <strong>${pedido.cliente}</strong>
        <p>${pedido.descricao}</p>
        <p>Fornada: ${pedido.data_fornada} · <span class="status">aguardando aprovação</span></p>
      </div>
      <div>
        <strong>${moeda(pedido.valor_total)}</strong>
        <div class="acoes">
          <button class="acao aprovar" type="button" data-aprovar="${pedido.pedido_id}">Aprovar</button>
          <button class="acao recusar" type="button" data-recusar="${pedido.pedido_id}">Recusar</button>
        </div>
      </div>
    </article>
  `).join("");

  destino.querySelectorAll("[data-aprovar]").forEach((botao) => {
    botao.addEventListener("click", () => alterarStatus(botao.dataset.aprovar, "aprovado"));
  });
  destino.querySelectorAll("[data-recusar]").forEach((botao) => {
    botao.addEventListener("click", () => alterarStatus(botao.dataset.recusar, "recusado"));
  });
}

function renderizarGrafico() {
  const maior = Math.max(...dados.fornadas.map((fornada) => fornada.faturamento));
  document.getElementById("grafico-fornadas").innerHTML = dados.fornadas.map((fornada) => `
    <div class="barra-wrap" title="${fornada.data}, ${fornada.dia}: ${moeda(fornada.faturamento)}">
      <strong>${moeda(fornada.faturamento)}</strong>
      <div class="barra ${fornada.dia === "sexta" ? "sexta" : ""}" style="height:${Math.max(18, fornada.faturamento / maior * 170)}px"></div>
      <span>${fornada.data}<br>${fornada.dia}</span>
    </div>
  `).join("");
}

function renderizarEstoque() {
  document.getElementById("alertas-estoque").innerHTML = dados.estoque.map((item) => {
    const percentual = Math.min(100, item.estoque_atual / item.estoque_minimo * 100);
    return `
    <article class="alerta">
      <div class="alerta-linha">
        <div><strong>${item.nome}</strong><p>Depois da produção simulada</p></div>
        <div>${item.estoque_atual} ${item.unidade}<br><small>mínimo ${item.estoque_minimo} ${item.unidade}</small></div>
      </div>
      <div class="medidor"><i style="width:${percentual}%"></i></div>
    </article>`;
  }).join("");
}

function renderizarProducaoCompras() {
  const p = dados.producao_compras;
  document.getElementById("producao-compras").innerHTML = `
    <p><strong>Fornada simulada de ${p.data_fornada}</strong></p>
    <p>Demanda: ${p.demanda.intenso} Intenso, ${p.demanda.castanhas} Castanhas e ${p.demanda.geleia} geleias.</p>
    <p>Plano: ${p.formas.join(" + ")}.</p>
    <div class="producao-destaque">
      <div><small>Produção</small><strong>${p.produzido}</strong><small>brownies</small></div>
      <div><small>Sobra planejada</small><strong>${p.sobra}</strong><small>brownies</small></div>
      <div><small>Tempo estimado</small><strong>${p.horas_trabalho.toFixed(2).replace(".", ",")} h</strong><small>de trabalho</small></div>
    </div>
    <h4>Lista de compras simulada: ${moeda(p.custo_total_compra)}</h4>
    ${p.compras.map((item) => `
      <article class="compra">
        <div><strong>${item.insumo}</strong><p>${item.pacotes} pacote(s)</p></div>
        <div>${moeda(item.custo)}</div>
      </article>
    `).join("")}
  `;
}

renderizarCardapio();
renderizarResumo();
renderizarGrafico();
renderizarPedidos();
renderizarEstoque();
renderizarProducaoCompras();

function renderizarMeta() {
  const meta = Number(document.getElementById("meta-faturamento").value || 0);
  const margemMeta = Number(document.getElementById("meta-margem").value || 0);
  const ticket = Math.max(1, Number(document.getElementById("ticket-esperado").value || 1));
  const fornadas = Math.max(1, Number(document.getElementById("fornadas-mes").value || 1));
  const atual = dados.resultado_mensal;
  const falta = Math.max(0, meta - atual.faturamento);
  const pedidosFaltam = Math.ceil(falta / ticket);
  const pedidosMeta = Math.ceil(meta / ticket);
  const resultadoMeta = meta * margemMeta / 100;
  const capacidadePedidos = 128;
  const viavel = pedidosMeta <= capacidadePedidos;
  document.getElementById("resultado-meta").innerHTML = `
    <article class="meta-card"><small>Falta vender</small><strong>${moeda(falta)}</strong><p>${pedidosFaltam} pedidos a mais no ticket esperado.</p></article>
    <article class="meta-card"><small>Pedidos para a meta</small><strong>${pedidosMeta}</strong><p>${Math.ceil(pedidosMeta / fornadas)} por fornada, em média.</p></article>
    <article class="meta-card"><small>Resultado na margem-meta</small><strong>${moeda(resultadoMeta)}</strong><p>Margem desejada de ${margemMeta}% sobre a meta.</p></article>
    <article class="meta-card"><small>Viabilidade simulada</small><strong>${viavel ? "Cabe" : "Não cabe"}</strong><p>${viavel ? "A capacidade simulada comporta a meta, protegendo a sexta com corte mais cedo." : "A meta passa da capacidade simulada. Precisa de fornada extra, ticket maior ou mix mais lucrativo."}</p></article>`;
}

function renderizarHistorico() {
  const maior = Math.max(...dados.analitica.historico.map((m) => m.faturamento));
  document.getElementById("grafico-historico").innerHTML = dados.analitica.historico.map((m) => `
    <div class="barra-wrap" title="${m.mes}: ${moeda(m.faturamento)}, margem ${m.margem}%">
      <strong>${moeda(m.faturamento)}</strong>
      <div class="barra" style="height:${Math.max(24, m.faturamento / maior * 170)}px"></div>
      <span>${m.mes}<br>${m.margem.toFixed(1).replace(".", ",")}% margem</span>
    </div>`).join("");
  document.getElementById("ganhos-perdas").innerHTML = dados.analitica.ganhos_perdas.map((item) => `
    <div class="linha-analise"><span>${item.rotulo}</span><strong class="${item.tipo === "ganho" ? "valor-ganho" : "valor-perda"}">${item.valor > 0 ? "+" : ""}${moeda(item.valor)}</strong></div>`).join("");
}

function renderizarPrecificacao() {
  const select = document.getElementById("produto-precificacao");
  if (!select.options.length) {
    select.innerHTML = dados.analitica.precificacao.map((p, i) => `<option value="${i}">${p.produto}</option>`).join("");
  }
  const produto = dados.analitica.precificacao[Number(select.value || 0)];
  const margem = Number(document.getElementById("margem-desejada").value || 65);
  const sugerido = produto.custo_total / (1 - margem / 100);
  const margemAtual = (1 - produto.custo_total / produto.preco_atual) * 100;
  const posicao = Math.min(100, Math.max(0, (produto.preco_atual - produto.mercado_min) / (produto.mercado_max - produto.mercado_min) * 100));
  const leitura = produto.preco_atual < produto.mercado_min ? "abaixo da faixa simulada de mercado" : produto.preco_atual > produto.mercado_max ? "acima da faixa simulada de mercado" : "dentro da faixa simulada de mercado";
  document.getElementById("resultado-precificacao").innerHTML = `
    <div class="resultado-meta">
      <article class="meta-card"><small>Custo total simulado</small><strong>${moeda(produto.custo_total)}</strong><p>Ingredientes, embalagem, perda e tempo.</p></article>
      <article class="meta-card"><small>Preço atual</small><strong>${moeda(produto.preco_atual)}</strong><p>Margem atual de ${margemAtual.toFixed(1).replace(".", ",")}%.</p></article>
      <article class="meta-card"><small>Preço para ${margem}% de margem</small><strong>${moeda(sugerido)}</strong><p>Lucro simulado de ${moeda(sugerido - produto.custo_total)} por unidade.</p></article>
      <article class="meta-card"><small>Leitura de mercado</small><strong>${moeda(produto.mercado_min)} a ${moeda(produto.mercado_max)}</strong><p>O preço atual está ${leitura}.</p></article>
    </div>
    <div class="faixa-mercado"><i style="left:${posicao}%"></i></div>
    <p class="nota">Faixa de mercado simulada para demonstração. Na versão real, cada preço comparável precisa de fonte e data da coleta.</p>`;
}

function renderizarFornecedores() {
  document.getElementById("fornecedores").innerHTML = dados.analitica.fornecedores.map((f) => {
    const entregue = f.preco_encontrado_unidade + f.frete_por_unidade;
    return `<article class="fornecedor">
      <span class="decisao">${f.decisao}</span>
      <h4>${f.item}</h4>
      <small>${f.fornecedor}</small>
      <p><strong>${moeda(entregue)}</strong> por unidade entregue, contra ${moeda(f.preco_atual_unidade)} hoje.</p>
      <p>Mínimo de ${f.minimo}. Estoque atual dura ${f.estoque_dura}. Economia estimada de ${moeda(f.economia_mes)}/mês.</p>
      <p>${f.motivo}</p>
    </article>`;
  }).join("");
}

function renderizarClientesPlano() {
  document.getElementById("clientes-top").innerHTML = dados.analitica.clientes.map((c) => `
    <div class="linha-analise"><div><strong>${c.nome}</strong><p>${c.regiao} · ${c.sinal}</p></div><div><strong>${moeda(c.gasto)}</strong><p>${c.pedidos} pedidos · ticket ${moeda(c.ticket)}</p></div></div>`).join("");
  const feitos = JSON.parse(localStorage.getItem("plano-acao-doceria") || "[]");
  document.getElementById("plano-acao").innerHTML = dados.analitica.plano_acao.map((item, i) => `
    <label class="plano-item"><input type="checkbox" data-plano="${i}" ${feitos.includes(i) ? "checked" : ""}><span><strong>${item.acao}</strong><p>${item.impacto} · esforço ${item.esforco.toLowerCase()} · ${item.prazo}</p></span></label>`).join("");
  document.querySelectorAll("[data-plano]").forEach((input) => input.addEventListener("change", () => {
    const marcados = [...document.querySelectorAll("[data-plano]:checked")].map((el) => Number(el.dataset.plano));
    localStorage.setItem("plano-acao-doceria", JSON.stringify(marcados));
  }));
}

["meta-faturamento", "meta-margem", "ticket-esperado", "fornadas-mes"].forEach((id) => document.getElementById(id).addEventListener("input", renderizarMeta));
document.getElementById("produto-precificacao").addEventListener("change", renderizarPrecificacao);
document.getElementById("margem-desejada").addEventListener("input", renderizarPrecificacao);
renderizarMeta();
renderizarHistorico();
renderizarPrecificacao();
renderizarFornecedores();
renderizarClientesPlano();
