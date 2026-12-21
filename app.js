(() => {
"use strict";
const D = window.DADOS_SIMULADOS;
const app = document.getElementById("app");
const modalRoot = document.getElementById("modal-root");
const money = (v) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/R\$\s*/, "R$ ");
const pct = (v, d = 1) => `${Number(v).toFixed(d).replace(".", ",")}%`;
const API_BASE = "https://agente-doceria-api.hijanojulia701.workers.dev";
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const products = [
  { id: "BROWNIE_INTENSO", name: "Brownie Intenso", desc: "Chocolate intenso, sem adição de açúcar.", price: 15, cost: 3.45, margin: 77.0, category: "Brownies", meta: "mín. 1 · antecedência 2 dias · limite 40/fornada", weight: "65 g", validity: "5 dias", status: "Ativo" },
  { id: "BROWNIE_CASTANHAS", name: "Brownie com Castanhas", desc: "Brownie sem adição de açúcar com castanhas crocantes.", price: 18, cost: 4.09, margin: 77.3, category: "Brownies", meta: "mín. 1 · antecedência 2 dias · limite 40/fornada", weight: "70 g", validity: "5 dias", status: "Ativo" },
  { id: "GELEIA_150ML", name: "Geleia caseira sem açúcar 150 ml", desc: "Geleia artesanal para acompanhar o brownie ou o café.", price: 28, cost: 7.20, margin: 74.3, category: "Acompanhamentos", meta: "mín. 1 · antecedência 2 dias · limite 12/fornada", weight: "150 ml", validity: "30 dias", status: "Ativo" },
  { id: "DEGUSTACAO_1_1", name: "Degustação 1+1", desc: "Um Intenso e um Castanhas para conhecer os dois sabores.", price: 29, cost: 6.90, margin: 76.2, category: "Degustação", meta: "mín. 1 · antecedência 2 dias · limite 20/fornada", weight: "135 g", validity: "5 dias", status: "Ativo" },
  { id: "KIT_CAFE", name: "Kit café", desc: "Brownie no sabor escolhido com geleia caseira.", price: 39, cost: 11.86, margin: 69.6, category: "Kits", meta: "mín. 1 · antecedência 2 dias · limite 18/fornada", weight: "215 g", validity: "5 dias", status: "Ativo" },
  { id: "KIT_4_BROWNIES", name: "Kit 4 brownies", desc: "Quatro brownies, você escolhe a divisão dos sabores.", price: 59, cost: 13.81, margin: 76.6, category: "Kits", meta: "mín. 1 · antecedência 2 dias · limite 24/fornada", weight: "270 g", validity: "5 dias", status: "Ativo" }
];

const state = {
  cadastroTab: "produtos",
  chat: [],
  chatSending: false,
  backendOnline: null,
  ownerSummary: null,
  ownerError: "",
  ownerLoading: false,
  pendingOrder: null,
  checkoutError: "",
  checkoutSending: false,
  savedOrder: null,
  realOrders: null,
  realOrdersLoading: false,
  realOrdersError: "",
  productionPlan: null,
  productionLoading: false,
  productionError: "",
  demoMode: sessionStorage.getItem("agente-doceria-demo") === "1",
  orders: [
    { id: "#1042", customer: "Ana Paula Souza", items: "1× Kit 4 brownies (3 Intenso + 1 Castanhas) · 1× Geleia caseira 150 ml", batch: "Sexta, 29/01/2027", delivery: "Entrega · Jardim das Flores", date: "20/01 às 09:14", total: 87, cost: 21.01, margin: 75.9, status: "aguardando", note: "Pedido montado pelo agente e aguardando a dona." },
    { id: "#1041", customer: "Elisa Martins", items: "1× Kit 4 brownies (2 Intenso + 2 Castanhas)", batch: "Sexta, 29/01/2027", delivery: "Retirada · Ateliê", date: "20/01 às 08:02", total: 59, cost: 13.81, margin: 76.6, status: "aguardando", note: "Cliente fiel; aguardando aprovação." },
    { id: "#1040", customer: "Camila Ferreira", items: "1× Kit café (Castanhas)", batch: "Sexta, 29/01/2027", delivery: "Entrega · Centro", date: "19/01 às 18:40", total: 44, cost: 14.86, margin: 66.2, status: "aguardando", note: "Taxa de entrega simulada incluída." },
    { id: "#1039", customer: "Gabriela Nunes", items: "2× Brownie Intenso", batch: "Sexta, 29/01/2027", delivery: "Retirada · Ateliê", date: "19/01 às 16:12", total: 30, cost: 6.90, margin: 77.0, status: "aprovado", note: "Aprovado pela dona." },
    { id: "#1038", customer: "Mariana Lopes", items: "1× Degustação 1+1", batch: "Sexta, 29/01/2027", delivery: "Entrega · Boa Vista", date: "19/01 às 11:05", total: 37, cost: 12.90, margin: 65.1, status: "aprovado", note: "Rota Boa Vista." },
    { id: "#1037", customer: "Beatriz Almeida", items: "1× Kit 4 brownies (4 Intenso)", batch: "Terça, 26/01/2027", delivery: "Retirada · Ateliê", date: "18/01 às 20:31", total: 59, cost: 13.81, margin: 76.6, status: "producao", note: "Em produção." },
    { id: "#1036", customer: "Fernanda Costa", items: "1× Geleia caseira 150 ml", batch: "Terça, 26/01/2027", delivery: "Entrega · Centro", date: "18/01 às 15:44", total: 33, cost: 10.20, margin: 69.1, status: "producao", note: "Separar pote e etiqueta." },
    { id: "#1035", customer: "Juliana Ribeiro", items: "1× Brownie com Castanhas", batch: "Terça, 26/01/2027", delivery: "Retirada · Ateliê", date: "18/01 às 10:18", total: 18, cost: 4.09, margin: 77.3, status: "pronto", note: "Pronto para retirada." },
    { id: "#1034", customer: "Patrícia Gomes", items: "1× Kit café (Intenso)", batch: "Sexta, 22/01/2027", delivery: "Entrega · Vila Nova", date: "17/01 às 19:02", total: 47, cost: 16.86, margin: 64.1, status: "entregue", note: "Entregue na rota agrupada." },
    { id: "#1033", customer: "Renata Silva", items: "1× Degustação 1+1", batch: "Sexta, 22/01/2027", delivery: "Retirada · Ateliê", date: "17/01 às 12:26", total: 29, cost: 6.90, margin: 76.2, status: "entregue", note: "Entregue e avaliado na simulação." },
    { id: "#1032", customer: "Larissa Mendes", items: "1× Kit café (Intenso)", batch: "Terça, 26/01/2027", delivery: "Fora da área", date: "16/01 às 09:37", total: 39, cost: 11.86, margin: 69.6, status: "recusado", note: "Fora da área atendida; agente chamou a dona." }
  ]
};

const sideItems = [
  ["visao-geral", "Visão geral", "▦"], ["pedidos", "Pedidos", "▤"], ["cadastros", "Cadastros", "▥"],
  ["producao", "Produção e compras", "♨"], ["clientes", "Clientes", "♡"], ["entregas", "Entregas e região", "◎"],
  ["financeiro", "Financeiro", "↗"], ["oportunidades", "Oportunidades", "✦"], ["inteligencia", "Inteligência", "◉"]
];

const eyebrow = (text, dot = true) => `<span class="eyebrow ${dot ? "" : "no-dot"}">${text}</span>`;
const metric = (label, value, detail, tone = "") => `<article class="card metric ${tone}"><span class="metric-label">${label}</span><strong>${value}</strong><p>${detail}</p></article>`;
const status = (text, tone = "gray") => `<span class="status ${tone}">${text}</span>`;
const checkList = (items) => `<ul class="check-list">${items.map((i) => `<li><span class="check">✓</span><span>${i}</span></li>`).join("")}</ul>`;
function sectionHead(eye, title, text = "") {
  return `<div class="section-head"><div>${eyebrow(eye)}<h2 style="margin-top:16px">${title}</h2>${text ? `<p>${text}</p>` : ""}</div><span class="simulated-pill"><i></i>Dados simulados</span></div>`;
}
function table(headers, rows) {
  return `<div class="table-wrap"><table><thead><tr>${headers.map((h) => `<th class="${h.num ? "num" : ""}">${h.label}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell, i) => `<td data-label="${headers[i].label}" class="${headers[i].num ? "num" : ""}">${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function comboChart(history) {
  const max = Math.max(...history.map((m) => m.faturamento));
  const marginY = (margin) => Math.max(8, Math.min(92, 100 - ((margin - 50) / 18) * 100));
  const points = history.map((m, i) => `${((i + 0.5) / history.length) * 600},${(marginY(m.margem) / 100) * 190}`).join(" ");
  return `<figure class="combo-chart" aria-label="Gráfico de faturamento e margem dos últimos seis meses simulados">
    <div class="chart-plot">
      <span class="chart-gridline" style="top:25%"></span><span class="chart-gridline" style="top:50%"></span><span class="chart-gridline" style="top:75%"></span>
      ${history.map((m, i) => `<div class="chart-column"><span class="chart-value"><span>R$</span> <span>${money(m.faturamento).replace(/^R\$\s*/, "")}</span></span><span class="chart-bar ${i === history.length - 1 ? "current" : ""}" style="height:${Math.max(24, (m.faturamento / max) * 82)}%"></span></div>`).join("")}
      <svg class="chart-line" viewBox="0 0 600 190" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points}" fill="none" vector-effect="non-scaling-stroke"></polyline></svg>
      ${history.map((m, i) => `<span class="chart-dot" style="left:${((i + 0.5) / history.length) * 100}%;top:${marginY(m.margem)}%"></span>`).join("")}
    </div>
    <div class="chart-axis">${history.map((m) => `<span><strong>${m.mes}</strong><small><span>${pct(m.margem)}</span> <span>margem</span></small></span>`).join("")}</div>
    <figcaption class="chart-legend"><span><i class="legend-bar"></i>Faturamento</span><span><i class="legend-line"></i>Margem</span></figcaption>
  </figure>`;
}
function toast(message) {
  document.querySelector(".toast")?.remove();
  const el = document.createElement("div"); el.className = "toast"; el.textContent = message; document.body.appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

function homePage() {
  const r = D.resultado_mensal;
  return `
  <section class="hero">
    <div class="hero-copy">
      ${eyebrow("Protótipo · Dados simulados")}
      <h1 style="margin-top:22px">Da conversa à fornada,<br><em class="accent">sem perder o controle.</em></h1>
      <p>O agente atende as clientes no WhatsApp, entende o pedido em linguagem natural e aplica as regras da doceria. Para a dona, ele organiza as fornadas, calcula custo, sobra e margem — e mostra o que merece atenção antes de virar prejuízo.</p>
      <div class="hero-actions"><a class="btn btn-primary" href="#/demo">Ver demonstração</a><a class="btn btn-secondary" href="#/cliente">Testar atendimento</a><a class="btn btn-secondary" href="#/copiloto">Entrar como dona ↗</a></div>
      <blockquote class="quote">Não é só um atendente de WhatsApp. É o agente que ajuda a doceria a vender, produzir e lucrar sem desperdiçar.</blockquote>
    </div>
    <article class="card chat-card" aria-label="Demonstração de conversa">
      <div class="chat-head"><span class="avatar"><span></span></span><div><strong>Doceria · atendimento</strong><small>conversa de demonstração</small></div><span class="simulated-pill"><i></i>Simulado</span></div>
      <div class="chat-body">
        <div class="bubble client">Oi! Quero 1 kit 4 com 3 intenso e 1 castanhas para sexta<time>09:12</time></div>
        <div class="bubble agent">Anotei: Kit 4 com 3 Intenso + 1 Castanhas para a fornada de sexta, 29/01. Retirada no ateliê ou entrega?<time>09:12 ✓✓</time></div>
        <div class="bubble client">Retirada<time>09:13</time></div>
        <div class="order-summary"><div><span class="label">Resumo do pedido</span><div class="row"><strong>Kit 4 · 3 Intenso + 1 Castanhas</strong><strong>${money(59)}</strong></div><p class="muted small" style="margin-top:7px">Fornada de sexta, 29/01 · Retirada no ateliê</p><div class="row"><span>Total</span><strong>${money(59)}</strong></div></div><div class="approval-band">♢ Aguardando aprovação da dona — o agente não confirma sozinho.</div></div>
      </div>
      <div class="chat-foot"><i></i>A dona recebe só o que importa: 1 pedido para aprovar</div>
    </article>
  </section>
  <section class="section">
    ${sectionHead("Janeiro de 2027", "Um mês inteiro da doceria, em números")}
    <div class="home-metrics">
      ${metric("Pedidos aprovados", r.pedidos_aprovados, "9 fornadas")}
      ${metric("Faturamento", "R$ 4.390", "terça e sexta")}
      ${metric("Resultado operacional", money(r.resultado_operacional), "após todos os custos")}
      ${metric("Margem", pct(r.margem_operacional * 100), "líquida no mês")}
    </div>
    <p class="note">Valores simulados para estudo do produto. Nenhuma venda real foi realizada.</p>
  </section>
  <section class="section">
    ${sectionHead("Duas frentes, uma base", "O mesmo dado atende a cliente e orienta a dona")}
    <div class="two-col">
      <article class="card front-card"><span class="front-icon">◯</span><h3>Agente de atendimento</h3><p class="front-desc">Conversa com as clientes e conduz o pedido do jeito que a dona faria.</p><ul class="dot-list"><li>Entende o pedido em linguagem natural</li><li>Aplica regras de negócio e pergunta o que falta</li><li>Calcula o total pelo cardápio cadastrado</li><li>Escala para a dona: alergia, reclamação, entrega fora da área</li></ul><a class="text-link" href="#/cliente">Testar atendimento <span>→</span></a></article>
      <article class="card front-card"><span class="front-icon">♨</span><h3>Copiloto da dona</h3><p class="front-desc">Transforma a operação em decisão: o que produzir, comprar e cobrar.</p><ul class="dot-list"><li>Faturamento, margem e lucro por fornada</li><li>Produção, sobra e lista de compras calculada</li><li>Clientes, regiões e capacidade real</li><li>Oportunidades com evidência e impacto estimado</li></ul><a class="text-link" href="#/copiloto">Ver copiloto <span>→</span></a></article>
    </div>
  </section>
  <section class="section">
    ${sectionHead("Como funciona", "Seis passos, do “oi” ao aprendizado")}
    <div class="steps">${[["01", "◯", "Conversa", "A cliente escreve como fala."], ["02", "▥", "Regras", "Cardápio, capacidade e área decidem."], ["03", "▤", "Aprovação", "A dona confirma antes de fechar."], ["04", "♨", "Produção", "Demanda vira forma, compra e tempo."], ["05", "▰", "Entrega", "Rotas agrupadas por região."], ["06", "▣", "Aprendizado", "Sobra e margem voltam para a decisão."]].map(([n, icon, t, d]) => `<article class="card step"><div class="step-top"><span class="step-icon">${icon}</span><span class="step-num">${n}</span></div><h3>${t}</h3><p>${d}</p></article>`).join("")}</div>
  </section>
  <section class="section feature-band">
    ${eyebrow("Dados simulados")}
    <h2 style="margin-top:18px">Feito para doceria artesanal por encomenda</h2>
    <p class="muted" style="max-width:760px;margin-top:15px">Não é um sistema genérico de restaurante. O centro aqui é a fornada: quanto produzir, com qual receita, para qual região e com qual margem.</p>
    <blockquote class="quote">A inteligência artificial interpreta a linguagem. As regras e os cálculos decidem preço, estoque, capacidade, custo e margem.</blockquote>
    <div class="feature-grid">
      ${checkList(["Produção por fornada e encomenda.", "Receita privada ligada a custo e margem.", "Forma ou lote para reduzir sobra.", "Capacidade real antes de aceitar mais pedidos.", "Lista de compras pela produção aprovada."])}
      ${checkList(["Margem depois de tempo e entrega.", "Oportunidades de lucro com evidência.", "Fotos reais, nunca fotos falsas.", "Aprovação e chamada humana em alergia.", "Campanhas sazonais e janelas de encomenda."])}
    </div>
  </section>
  <section class="section closing">
    ${eyebrow("Dados simulados")}
    <h2 style="margin-top:18px">Uma dona, duas frentes, <em class="accent">nenhuma decisão no escuro.</em></h2>
    <p>Atendimento para a cliente, inteligência para a dona e a mesma base de dados ligando conversa, fornada, entrega e lucro.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="#/demo">Ver demonstração</a><a class="btn btn-secondary" href="#/cliente">Testar atendimento</a><a class="btn btn-secondary" href="#/copiloto">Entrar como dona ↗</a></div>
  </section>`;
}

function demoPage() {
  return `
  <section class="page-head">
    ${eyebrow("Demonstração pública · Sem login")}
    <h1>Veja como o agente <em class="accent">funciona</em></h1>
    <p>Esta demonstração usa somente dados simulados. Você pode navegar, testar a conversa e conhecer o Copiloto sem acessar a operação privada da dona.</p>
  </section>
  <section class="two-col demo-choices">
    <article class="card front-card"><span class="front-icon">◯</span><h3>Atendimento à cliente</h3><p class="front-desc">Converse como cliente, monte um pedido pelo cardápio e veja o agente perguntar o que falta antes de deixar tudo aguardando aprovação.</p><ul class="dot-list"><li>Kit 4 e Kit café com escolha de sabores</li><li>Total calculado pelo backend</li><li>Alergia chama a dona</li></ul><a class="btn btn-primary" href="#/cliente" data-demo-enter>Testar atendimento</a></article>
    <article class="card front-card"><span class="front-icon">♨</span><h3>Copiloto demonstrativo</h3><p class="front-desc">Navegue por pedidos, produção, compras, clientes, entregas, financeiro, oportunidades e inteligência com um mês simulado.</p><ul class="dot-list"><li>Nenhum dado real da doceria</li><li>Nenhuma senha compartilhada</li><li>Área privada continua separada</li></ul><a class="btn btn-primary" href="#/copiloto" data-demo-enter>Entrar na demonstração</a></article>
  </section>
  <section class="section feature-band demo-note">
    ${eyebrow("Separação de acesso")}
    <h2 style="margin-top:18px">Demonstração para conhecer. Token só para a dona.</h2>
    <p class="muted" style="max-width:760px;margin-top:15px">Quem visita vê o produto funcionando com dados simulados. A dona entra separadamente com o token dela para consultar informações privadas no backend.</p>
    <div class="hero-actions"><a class="btn btn-secondary" href="#/copiloto">Entrar como dona</a></div>
  </section>`;
}
function bindDemoMode() {
  document.querySelectorAll("[data-demo-enter]").forEach((link) => link.addEventListener("click", () => {
    state.demoMode = true;
    sessionStorage.setItem("agente-doceria-demo", "1");
  }));
  const exit = document.getElementById("exit-demo");
  if (exit) exit.addEventListener("click", () => {
    state.demoMode = false;
    sessionStorage.removeItem("agente-doceria-demo");
    render();
  });
}

const initialChat = () => [{ from: "agent", text: "Oi! Eu ajudo com as encomendas das fornadas de terça e sexta. Me conta o que você quer pedir. Eu monto o pedido pelo cardápio e deixo aguardando a aprovação da dona. Se tiver alergia ou restrição, chamo a dona na hora.", time: "09:10" }];
function chatBubble(m) {
  return `<div class="bubble ${m.from}">${esc(m.text).replace(/\n/g, "<br>")}${m.summary ? `<div class="order-summary"><div><span class="label">Resumo do pedido</span><div class="row"><strong>${esc(m.summary.item)}</strong><strong>${money(m.summary.total)}</strong></div><p class="muted small" style="margin-top:7px">${esc(m.summary.detail)}</p><div class="row"><span>Total</span><strong>${money(m.summary.total)}</strong></div></div><div class="approval-band">♢ Aguardando aprovação da dona — o agente não confirma sozinho.</div></div>` : ""}<time>${m.time}${m.from === "agent" ? " ✓✓" : ""}</time></div>`;
}
function clientPage() {
  if (!state.chat.length) state.chat = initialChat();
  return `
  <section class="page-head">
    ${eyebrow("Área da cliente · Conversa simulada")}
    <h1>Peça seu <em class="accent">brownie da fornada</em></h1>
    <p>Esta conversa é simulada. O agente usa somente o cardápio cadastrado, pergunta o que falta e deixa todo pedido aguardando a aprovação da dona antes de confirmar.</p>
  </section>
  <section class="client-layout">
    <div>
      <article class="card menu-card">
        <div class="card-title-row"><h3>Cardápio da fornada</h3><span class="simulated-pill"><i></i>Dados simulados</span></div>
        ${products.map((p) => `<div class="menu-item"><div><strong>${p.name}</strong><p>${p.desc}</p></div><span class="price">${money(p.price)}</span></div>`).join("")}
      </article>
      <article class="card how-card">
        <h3>Como funciona</h3>
        <ol class="how-list"><li>Escolha a fornada de terça ou sexta.</li><li>Monte o pedido conversando com o agente.</li><li>A dona aprova antes da confirmação.</li><li>Retire no ateliê ou receba com taxa por bairro.</li></ol>
        <div class="privacy-note">Custo, margem e receita não aparecem para a cliente. Aqui só entram cardápio, preço de venda e regras de encomenda.</div>
      </article>
    </div>
    <article class="card chat-card live-chat" aria-label="Conversa simulada de atendimento">
      <div class="chat-head"><span class="avatar"><span></span></span><div><strong>Doceria · atendimento</strong><small>conversa simulada</small></div><span class="simulated-pill"><i></i>Simulado</span></div>
      <div class="chat-messages" id="chat-messages">${state.chat.map(chatBubble).join("")}</div>
      <div class="suggestions">${["Quero um kit 4", "Tem para sexta?", "Vocês entregam no meu bairro?", "Tenho alergia a nozes", "Quero 1 kit café"].map((s) => `<button class="suggestion" type="button" data-suggestion="${s}">${s}</button>`).join("")}</div>
      <form class="chat-form" id="chat-form"><input id="chat-input" autocomplete="off" placeholder="Escreva sua mensagem…" aria-label="Escreva sua mensagem"><button class="send-btn" type="submit" aria-label="Enviar mensagem">➤</button></form>
      <div class="chat-tools"><span class="muted small">${state.backendOnline === false ? "Backend indisponível · resposta local de reserva" : "Conectado ao backend seguro · dados simulados"}</span><button class="link-btn" type="button" id="reset-chat">Reiniciar conversa</button></div>
    </article>
  </section>
      ${state.savedOrder ? `<article class="card checkout-card"><div class="panel-head"><div><h3>Pedido enviado para a dona</h3><p>Código ${esc(state.savedOrder.pedido_id)}. Ele está salvo e aguardando aprovação, ainda não é confirmação.</p></div>${status("Salvo", "green")}</div></article>` : state.pendingOrder ? `<article class="card checkout-card">
        <div class="panel-head"><div><h3>Enviar para aprovação</h3><p>Confira os itens e deixe nome e contato. A dona aprova antes de qualquer confirmação.</p></div>${status(money(state.pendingOrder.total), "terra")}</div>
        <form id="checkout-form" class="checkout-form">
          <label>Nome<input name="nome" required minlength="2" autocomplete="name" placeholder="Seu nome"></label>
          <label>Contato<input name="contato" required minlength="3" autocomplete="tel" placeholder="WhatsApp ou e-mail"></label>
          <label>Data da fornada<input name="data_fornada" type="date"></label>
          <label>Recebimento<select name="tipo_entrega"><option value="retirada">Retirada</option><option value="entrega">Entrega</option></select></label>
          <label class="checkout-wide">Endereço, se for entrega<input name="endereco_entrega" autocomplete="street-address" placeholder="Rua, número e bairro"></label>
          <label class="checkout-wide">Observações<textarea name="observacoes" rows="2" placeholder="Algum detalhe do pedido?"></textarea></label>
          ${state.checkoutError ? `<p class="owner-access-error checkout-wide" role="alert">${esc(state.checkoutError)}</p>` : ""}
          <button class="btn btn-primary checkout-wide" type="submit" ${state.checkoutSending ? "disabled" : ""}>${state.checkoutSending ? "Salvando…" : "Salvar e enviar para a dona"}</button>
        </form>
      </article>` : ""}
`;
}
const nowTime = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
const normalize = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function answerChat(raw) {
  const text = normalize(raw);
  const batch = text.includes("terca") ? "terça, 26/01" : "sexta, 29/01";
  if (/(alerg|restri|diabet|gluten|lactose)/.test(text) || (text.includes("nozes") && text.includes("posso"))) {
    return { from: "agent", text: "Obrigada por avisar. Como é alergia ou restrição alimentar, eu não respondo sozinho: chamei a dona para olhar com você antes de montar qualquer pedido.", time: nowTime() };
  }
  if (text.includes("kit 4") || text.includes("kit4")) {
    const match = text.match(/(\d)\s*(?:intenso)?\s*(?:e|\+)\s*(\d)\s*(?:castanhas)?/);
    let intenso = null, castanhas = null;
    if (match) { intenso = Number(match[1]); castanhas = Number(match[2]); }
    else if (/4\s*intenso|so intenso/.test(text)) { intenso = 4; castanhas = 0; }
    else if (/4\s*castanhas|so castanhas/.test(text)) { intenso = 0; castanhas = 4; }
    if (intenso === null || intenso + castanhas !== 4) {
      return { from: "agent", text: "Claro. No Kit 4 você escolhe a divisão dos sabores. Pode ser 2 Intenso + 2 Castanhas, 3 Intenso + 1 Castanhas, 1 Intenso + 3 Castanhas, 4 Intenso ou 4 Castanhas. Qual você prefere?", time: nowTime() };
    }
    const division = `${intenso} Intenso + ${castanhas} Castanhas`;
    return { from: "agent", text: `Anotei seu Kit 4 com ${division} para a fornada de ${batch}. Deixei o pedido montado para a dona aprovar.`, summary: { item: `Kit 4 · ${division}`, total: 59, detail: `Fornada de ${batch} · retirada ou entrega a confirmar` }, time: nowTime() };
  }
  if (text.includes("kit cafe")) {
    if (!text.includes("intenso") && !text.includes("castanhas")) return { from: "agent", text: "O Kit café leva um brownie no sabor que você escolher, acompanhado da geleia. Você prefere Intenso ou Castanhas?", time: nowTime() };
    const flavor = text.includes("castanhas") ? "Castanhas" : "Intenso";
    return { from: "agent", text: `Anotei 1 Kit café ${flavor} para a fornada de ${batch}. O pedido ficou aguardando a aprovação da dona.`, summary: { item: `Kit café · ${flavor}`, total: 39, detail: `Fornada de ${batch} · retirada ou entrega a confirmar` }, time: nowTime() };
  }
  if (text.includes("entreg") || text.includes("bairro")) return { from: "agent", text: "Entregamos nos bairros cadastrados, com taxa por região. Me fala seu bairro que eu confiro sem prometer fora da área. Se estiver fora, chamo a dona para avaliar.", time: nowTime() };
  if (text.includes("sexta") || text.includes("terca") || text.includes("tem para")) return { from: "agent", text: "Temos fornadas de terça e sexta. A de sexta costuma lotar antes, então vale deixar o pedido montado para a dona aprovar. O que você quer encomendar?", time: nowTime() };
  const direct = [["degustacao", "Degustação 1+1", 29], ["geleia", "Geleia caseira sem açúcar 150 ml", 28], ["castanhas", "Brownie com Castanhas", 18], ["intenso", "Brownie Intenso", 15]].find(([key]) => text.includes(key));
  if (direct) {
    const qtyMatch = text.match(/(\d+)\s*(?:x|unidades?|brownies?|geleias?)?/);
    const qty = Math.min(20, Math.max(1, qtyMatch ? Number(qtyMatch[1]) : 1));
    return { from: "agent", text: `Anotei ${qty} × ${direct[1]} para a fornada de ${batch}. Deixei aguardando a aprovação da dona.`, summary: { item: `${qty} × ${direct[1]}`, total: qty * direct[2], detail: `Fornada de ${batch} · retirada ou entrega a confirmar` }, time: nowTime() };
  }
  return { from: "agent", text: "Consigo montar pelo cardápio da fornada: Brownie Intenso, Brownie com Castanhas, Geleia 150 ml, Degustação 1+1, Kit café e Kit 4. Me fala o produto, a quantidade e se é para terça ou sexta.", time: nowTime() };
}
async function fetchBackend(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(`${API_BASE}${path}`, { ...options, signal: controller.signal });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.mensagem || "Backend indisponível");
    state.backendOnline = true;
    return data;
  } catch (error) {
    state.backendOnline = false;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
async function loadBackendCatalog() {
  try {
    const data = await fetchBackend("/catalogo");
    const byId = new Map((data.produtos || []).map((produto) => [produto.produto_id, produto]));
    products.forEach((produto) => {
      const remoto = byId.get(produto.id);
      if (remoto && Number.isFinite(Number(remoto.preco_venda))) produto.price = Number(remoto.preco_venda);
    });
    if (location.hash.startsWith("#/cliente") || location.hash.startsWith("#/atendimento")) render();
  } catch {
    // Mantém o catálogo local simulado como reserva.
  }
}
function backendChatAnswer(data) {
  const text = data.mensagem || data.pergunta || "Recebi sua mensagem e deixei para a dona olhar.";
  if (data.acao !== "pedido_montado" || !Array.isArray(data.itens)) {
    return { from: "agent", text, time: nowTime() };
  }
  const item = data.itens.map((entry) => {
    const sabores = entry.qtd_intenso !== undefined || entry.qtd_castanhas !== undefined
      ? ` (${entry.qtd_intenso || 0} Intenso + ${entry.qtd_castanhas || 0} Castanhas)` : "";
    return `${entry.quantidade} × ${entry.nome}${sabores}`;
  }).join(" · ");
  state.pendingOrder = { itens: data.itens, total: Number(data.total || 0) };
  state.savedOrder = null;
  state.checkoutError = "";
  return {
    from: "agent",
    text: `${text} Para salvar de verdade, preencha nome e contato logo abaixo.`,
    summary: { item, total: Number(data.total || 0), detail: "Preencha nome e contato para enviar à dona" },
    time: nowTime()
  };
}
function bindClient() {
  const form = document.getElementById("chat-form"); if (!form) return;
  const input = document.getElementById("chat-input");
  const messages = document.getElementById("chat-messages");
  const paint = () => {
    messages.innerHTML = state.chat.map(chatBubble).join("");
    messages.scrollTop = messages.scrollHeight;
  };
  const send = async (value) => {
    const text = value.trim(); if (!text || state.chatSending) return;
    state.chatSending = true;
    state.chat.push({ from: "client", text, time: nowTime() });
    const typing = { from: "agent", text: "Montando pelo cardápio…", time: nowTime() };
    state.chat.push(typing);
    paint(); input.value = ""; input.focus();
    try {
      const data = await fetchBackend("/mensagem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensagem: text })
      });
      state.chat[state.chat.indexOf(typing)] = backendChatAnswer(data);
    } catch {
      state.chat[state.chat.indexOf(typing)] = answerChat(text);
    } finally {
      state.chatSending = false;
      if (state.pendingOrder) render(); else { paint(); input.focus(); }
    }
  };
  form.addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });
  document.querySelectorAll("[data-suggestion]").forEach((b) => b.addEventListener("click", () => send(b.dataset.suggestion)));
  document.getElementById("reset-chat").addEventListener("click", () => {
    if (state.chatSending) return;
    state.chat = initialChat(); state.pendingOrder = null; state.savedOrder = null; render(); return; paint(); input.value = ""; input.focus();
  });

  const checkoutForm = document.getElementById("checkout-form");
  if (checkoutForm) checkoutForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!state.pendingOrder || state.checkoutSending) return;
    const dados = new FormData(checkoutForm);
    state.checkoutSending = true; state.checkoutError = ""; render();
    try {
      const pedido = await fetchBackend("/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cliente: { nome: dados.get("nome"), contato: dados.get("contato") },
          itens: state.pendingOrder.itens.map((item) => ({
            produto_id: item.produto_id, quantidade: item.quantidade,
            qtd_intenso: item.qtd_intenso || 0, qtd_castanhas: item.qtd_castanhas || 0
          })),
          total: state.pendingOrder.total,
          data_fornada: dados.get("data_fornada") || null,
          tipo_entrega: dados.get("tipo_entrega"),
          endereco_entrega: dados.get("endereco_entrega") || null,
          observacoes: dados.get("observacoes") || null
        })
      });
      if (pedido.persistencia !== "gravado_d1") throw new Error("O banco ainda não está ligado. O pedido não foi salvo.");
      state.savedOrder = pedido;
      state.pendingOrder = null;
      state.chat.push({ from: "agent", text: `Salvei seu pedido ${pedido.pedido_id}. Ele está aguardando a aprovação da dona.`, time: nowTime() });
    } catch (error) {
      state.checkoutError = error.message || "Não consegui salvar agora.";
    } finally {
      state.checkoutSending = false; render();
    }
  });
  messages.scrollTop = messages.scrollHeight;
}

function copilotShell(active, eye, title, intro, content) {
  return `<section class="copilot-layout">
    <aside class="sidebar">
      <span class="sidebar-label">Copiloto</span>
      <nav class="side-nav" aria-label="Páginas do copiloto">
        ${sideItems.map(([slug, label, icon]) => `<a href="#/copiloto/${slug === "visao-geral" ? "" : slug}" class="${active === slug ? "active" : ""}"><span>${icon}</span>${label}</a>`).join("")}
      </nav>
      <div class="sidebar-note">${state.ownerSummary ? "Acesso da dona conectado ao resumo protegido. Os demais números desta versão continuam simulados." : "Modo demonstração público: todos os números são simulados e nenhum dado privado é acessado sem o token da dona."}</div>
    </aside>
    <div class="copilot-main">
      <header class="copilot-head"><h1>${title}</h1><p>${intro}</p><span class="simulated-pill"><i></i>${state.ownerSummary ? "Dona conectada · dados simulados" : "Demonstração pública · dados simulados"}</span></header>
      ${state.ownerSummary ? "" : `<div class="demo-banner"><div><strong>Você está na demonstração pública.</strong><span>Explore à vontade: nenhum dado real é mostrado ou alterado. A área privada só abre com o token da dona.</span></div><a class="btn btn-secondary btn-small" href="#/copiloto">Entrar como dona</a></div>`}
      ${content}
    </div>
  </section>`;
}

function ownerAccessCard() {
  const summary = state.ownerSummary;
  if (summary) {
    return `<article class="card panel owner-access">
      <div class="panel-head"><div><h3>Acesso da dona conectado</h3><p>Resumo privado recebido do backend seguro. Os números continuam simulados nesta etapa.</p></div>${status("Token aceito", "green")}</div>
      <div class="owner-summary-grid">
        <div><span>Período</span><strong>${esc(summary.periodo)}</strong></div>
        <div><span>Pedidos aprovados</span><strong>${esc(summary.pedidos_aprovados)}</strong></div>
        <div><span>Faturamento</span><strong>${money(summary.faturamento)}</strong></div>
        <div><span>Resultado</span><strong>${money(summary.resultado_operacional)}</strong></div>
        <div><span>Margem</span><strong>${pct(summary.margem_percentual)}</strong></div>
        <div><span>Ticket médio</span><strong>${money(summary.ticket_medio)}</strong></div>
      </div>
      <p class="muted small">${esc(summary.aviso || "Resumo simulado.")}</p>
      <div class="card-actions"><button class="btn btn-secondary btn-small" type="button" id="owner-logout">Desconectar token desta aba</button></div>
    </article>`;
  }
  return `<article class="card panel owner-access">
    <div class="panel-head"><div><h3>Acesso privado da dona</h3><p>Cole seu token para consultar o resumo protegido no backend. Ele fica só nesta aba do navegador e nunca entra no código do site.</p></div>${status("Protegido", "amber")}</div>
    <form class="owner-access-form" id="owner-access-form">
      <label for="owner-token">Token da dona</label>
      <div class="owner-access-row">
        <input id="owner-token" type="password" autocomplete="current-password" placeholder="Cole seu token" aria-describedby="owner-access-help">
        <button class="btn btn-primary btn-small" type="submit" ${state.ownerLoading ? "disabled" : ""}>${state.ownerLoading ? "Conferindo…" : "Conectar"}</button>
      </div>
      <p class="muted small" id="owner-access-help">Não compartilhe este token. Ao fechar a aba, ele sai da sessão.</p>
      ${state.ownerError ? `<p class="owner-access-error" role="alert">${esc(state.ownerError)}</p>` : ""}
    </form>
  </article>`;
}
async function loadOwnerSummary(token) {
  state.ownerLoading = true; state.ownerError = "";
  try {
    const response = await fetch(`${API_BASE}/copiloto/resumo`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.mensagem || "Token não aceito pelo backend.");
    state.ownerSummary = data;
    sessionStorage.setItem("agente-doceria-owner-token", token);
    loadRealOrders();
  } catch (error) {
    state.ownerSummary = null;
    sessionStorage.removeItem("agente-doceria-owner-token");
    state.ownerError = error.message || "Não consegui conectar ao backend agora.";
  } finally {
    state.ownerLoading = false;
    if (location.hash.startsWith("#/copiloto")) render();
  }
}
async function loadRealOrders() {
  const token = sessionStorage.getItem("agente-doceria-owner-token");
  if (!token || state.realOrdersLoading) return;
  state.realOrdersLoading = true; state.realOrdersError = "";
  try {
    const response = await fetch(`${API_BASE}/copiloto/pedidos`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.mensagem || "Não consegui carregar os pedidos salvos.");
    state.realOrders = data.pedidos || [];
  } catch (error) {
    state.realOrdersError = error.message || "Não consegui carregar os pedidos salvos.";
  } finally {
    state.realOrdersLoading = false;
    if (location.hash.startsWith("#/copiloto/pedidos")) render();
  }
}
async function decideRealOrder(id, statusPedido) {
  const token = sessionStorage.getItem("agente-doceria-owner-token");
  if (!token) return;
  const response = await fetch(`${API_BASE}/copiloto/pedidos/${encodeURIComponent(id)}/status`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ status: statusPedido })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) { toast(data.mensagem || "Não consegui atualizar o pedido."); return; }
  toast(statusPedido === "aprovado" ? "Pedido aprovado e salvo." : "Pedido recusado e salvo.");
  state.realOrders = null; state.productionPlan = null;
  loadRealOrders();
}

function bindOwnerAccess() {
  const form = document.getElementById("owner-access-form");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const token = document.getElementById("owner-token").value.trim();
      if (!token) { state.ownerError = "Cole o token para conectar."; render(); return; }
      loadOwnerSummary(token);
      render();
    });
  }
  const logout = document.getElementById("owner-logout");
  if (logout) logout.addEventListener("click", () => {
    sessionStorage.removeItem("agente-doceria-owner-token");
    state.ownerSummary = null; state.realOrders = null; state.ownerError = ""; render();
  });
  const saved = sessionStorage.getItem("agente-doceria-owner-token");
  if (saved && !state.ownerSummary && !state.ownerLoading && location.hash.startsWith("#/copiloto")) {
    loadOwnerSummary(saved);
  }
}

function overviewPage() {
  const r = D.resultado_mensal;
  const waiting = state.orders.filter((o) => o.status === "aguardando");
  return copilotShell("visao-geral", "", "Visão geral", "Janeiro de 2027 fechado. Tudo o que aconteceu nas fornadas de terça e sexta, com o que merece sua decisão agora.", `
    ${ownerAccessCard()}
    <div class="metrics metrics-copilot">
      ${metric("Faturamento", "R$ 4.390", "9 fornadas no mês")}
      ${metric("Pedidos aprovados", "108", "ticket médio de R$ 40,65")}
      ${metric("Resultado operacional", money(r.resultado_operacional), "depois de todos os custos", "terra-value")}
      ${metric("Margem", pct(r.margem_operacional * 100), "líquida em janeiro", "terra-value")}
      ${metric("Custos totais", "R$ 1.555,71", "ingredientes, embalagem, tempo e entrega")}
      ${metric("Lucro por fornada", "R$ 314,92", "média das 9 fornadas")}
    </div>
    <div class="grid-2" style="margin-top:18px">
      <article class="card panel">
        <div class="panel-head"><div><h3>Fornada de sexta, 29/01</h3><p>Capacidade simulada da fornada</p></div>${status("63,9% na sexta", "terra")}</div>
        <div class="progress-row"><span>49 aprovados</span><strong>faltam 11 de 60</strong></div>
        <div class="progress"><i style="width:81.7%"></i></div>
        <ul class="check-list" style="margin:22px 0 0"><li><span class="check">✓</span><span>Demanda: 19 Intenso, 30 Castanhas e 6 geleias.</span></li><li><span class="check">✓</span><span>Plano: 1 forma 30×20 de Intenso e 2 formas 20×20 de Castanhas.</span></li><li><span class="check">✓</span><span>Sobra planejada de 7 brownies em 2,86 horas estimadas.</span></li></ul>
        <div class="card-actions"><a class="btn btn-secondary btn-small" href="#/copiloto/producao">Ver produção</a></div>
      </article>
      <article class="card panel">
        <div class="panel-head"><div><h3>Precisa da sua decisão</h3><p>Só o que merece atenção agora</p></div>${status(`${waiting.length} pendentes`, "amber")}</div>
        <div class="stack">${waiting.length ? waiting.map((o) => `<div class="alert-box"><span>◉</span><div><strong>${o.customer}</strong><p>${o.items} · ${money(o.total)}</p></div></div>`).join("") : `<div class="alert-box green"><span>✓</span><div><strong>Nenhum pedido pendente</strong><p>A fila de aprovação está limpa nesta simulação.</p></div></div>`}
        <div class="alert-box red"><span>!</span><div><strong>Chocolate 70% abaixo do mínimo</strong><p>Estoque simulado de 50 g para mínimo de 500 g depois da produção.</p></div></div></div>
        <div class="card-actions"><a class="btn btn-primary btn-small" href="#/copiloto/pedidos">Abrir pedidos</a></div>
      </article>
    </div>
    <div class="grid-2" style="margin-top:18px">
      <article class="card panel"><div class="panel-head"><div><h3>Resultado do mês</h3><p>Resumo financeiro simulado</p></div></div>
        <div class="money-list"><li><span>Faturamento</span><strong>${money(r.faturamento)}</strong></li><li><span>Insumos consumidos</span><strong>${money(r.custo_insumos)}</strong></li><li><span>Tempo valorizado</span><strong>${money(r.custo_trabalho)}</strong></li><li><span>Sobra de 90 brownies</span><strong class="negative">− ${money(r.custo_sobra)}</strong></li><li><span>Resultado operacional</span><strong class="positive">${money(r.resultado_operacional)}</strong></li></div>
        <div class="card-actions"><a class="btn btn-secondary btn-small" href="#/copiloto/financeiro">Ver financeiro</a></div>
      </article>
      <article class="card panel"><div class="panel-head"><div><h3>Oportunidade em destaque</h3><p>Impacto estimado com evidência</p></div>${status("Prioridade alta", "green")}</div>
        <h3 style="font-size:1.65rem">Vender a sobra antes de produzir</h3>
        <p class="muted" style="margin-top:10px">A sobra simulada custou ${money(r.custo_sobra)} no mês. Reserva antecipada do excedente pode recuperar até R$ 180,00 por mês sem aumentar a fornada.</p>
        <div class="card-actions"><a class="btn btn-primary btn-small" href="#/copiloto/oportunidades">Ver oportunidades</a></div>
      </article>
    </div>`);
}

const orderStatus = {
  aguardando: ["Aguardando", "amber"], aprovado: ["Aprovado", "green"], producao: ["Em produção", "terra"],
  pronto: ["Pronto", "green"], entregue: ["Entregue", "gray"], recusado: ["Recusado", "red"]
};
function orderCard(o) {
  const [label, tone] = orderStatus[o.status];
  return `<article class="card order-card">
    <div class="order-top"><span class="order-code">${o.id}</span>${status(label, tone)}</div>
    <h3>${o.customer}</h3>
    <p class="order-when">${o.batch} · ${o.delivery}</p>
    <p class="order-total">${money(o.total)}</p>
    <p class="order-date">${o.date}</p>
    <p class="order-items">${o.items}</p>
    <div class="card-actions">
      <button class="btn btn-secondary btn-small" type="button" data-order-detail="${o.id}">Ver detalhes</button>
      ${o.status === "aguardando" ? `<button class="btn btn-primary btn-small" type="button" data-order-approve="${o.id}">Aprovar</button><button class="btn btn-secondary btn-small" type="button" data-demo-action="Pedido de ajuste registrado na simulação. A conversa volta para a cliente sem confirmar o pedido.">Pedir ajuste</button><button class="text-danger" type="button" data-order-reject="${o.id}">Recusar</button>` : ""}
    </div>
  </article>`;
}
function realOrderCard(o) {
  const statusMap = { aguardando_aprovacao: "aguardando", aprovado: "aprovado", recusado: "recusado" };
  const mapped = statusMap[o.status] || "aguardando";
  const [label, tone] = orderStatus[mapped];
  const items = (o.itens || []).map((item) => {
    const sabores = item.qtd_intenso !== null && item.qtd_intenso !== undefined ? ` (${item.qtd_intenso || 0} Intenso + ${item.qtd_castanhas || 0} Castanhas)` : "";
    return `${item.quantidade}× ${item.nome}${sabores}`;
  }).join(" · ");
  return `<article class="card order-card">
    <div class="order-top"><span class="order-code">${esc(o.pedido_id)}</span>${status(label, tone)}</div>
    <h3>${esc(o.cliente?.nome || o.cliente_nome || "Cliente")}</h3>
    <p class="order-when">${esc(o.data_fornada || "Fornada a confirmar")} · ${esc(o.tipo_entrega || "retirada")}${o.endereco_entrega ? ` · ${esc(o.endereco_entrega)}` : ""}</p>
    <p class="order-total">${money(o.total)}</p>
    <p class="order-date">${esc(o.cliente?.contato || o.cliente_contato || "")}</p>
    <p class="order-items">${esc(items)}</p>
    ${o.observacoes ? `<p class="muted small">${esc(o.observacoes)}</p>` : ""}
    <div class="card-actions">${o.status === "aguardando_aprovacao" ? `<button class="btn btn-primary btn-small" type="button" data-real-approve="${esc(o.pedido_id)}">Aprovar</button><button class="text-danger" type="button" data-real-reject="${esc(o.pedido_id)}">Recusar</button>` : ""}</div>
  </article>`;
}
function ordersPage() {
  const groups = [["aguardando", "Aguardando"], ["aprovado", "Aprovados"], ["producao", "Em produção"], ["pronto", "Prontos"], ["entregue", "Entregues"], ["recusado", "Recusados"]];
  const count = (s) => state.orders.filter((o) => o.status === s).length;
  const filter = state.orderFilter || "todos";
  const visible = filter === "todos" ? state.orders : state.orders.filter((o) => o.status === filter);
  const realSection = state.ownerSummary ? `<article class="card panel" style="margin-bottom:18px"><div class="panel-head"><div><h3>Pedidos salvos de verdade</h3><p>Estes vieram do atendimento e estão gravados no banco. Aprovar ou recusar atualiza o registro.</p></div>${status(state.realOrders ? `${state.realOrders.length} salvos` : "Carregando", "green")}</div>${state.realOrdersError ? `<p class="owner-access-error">${esc(state.realOrdersError)}</p>` : state.realOrders === null ? `<p class="muted">Carregando pedidos salvos…</p>` : state.realOrders.length ? `<div class="grid-2 orders-grid">${state.realOrders.map(realOrderCard).join("")}</div>` : `<p class="muted">Nenhum pedido salvo ainda. Faça um pedido na Área da cliente para testar.</p>`}</article>` : `${ownerAccessCard()}<article class="card panel" style="margin-bottom:18px"><div class="panel-head"><div><h3>Pedidos salvos de verdade</h3><p>Conecte seu token da dona acima para ver e aprovar os pedidos gravados no banco.</p></div>${status("Token necessário", "amber")}</div></article>`;
  return copilotShell("pedidos", "", "Pedidos", "Cada pedido chega montado pelo agente e espera a sua decisão. Aprovar coloca na fornada; ajustar devolve a conversa para a cliente.", `
    ${realSection}
    <div class="filter-pills" role="tablist" aria-label="Filtrar pedidos">
      <button type="button" class="${filter === "todos" ? "active" : ""}" data-order-filter="todos">Todos <span>${state.orders.length}</span></button>
      ${groups.map(([key, label]) => `<button type="button" class="${filter === key ? "active" : ""}" data-order-filter="${key}">${label} <span>${count(key)}</span></button>`).join("")}
    </div>
    <div class="grid-2 orders-grid">${visible.map(orderCard).join("")}</div>`);
}
function openOrderModal(id) {
  const o = state.orders.find((item) => item.id === id); if (!o) return;
  const [label, tone] = orderStatus[o.status];
  modalRoot.innerHTML = `<div class="modal-backdrop" data-close-modal><section class="modal" role="dialog" aria-modal="true" aria-label="Detalhes do pedido ${o.id}">
    <div class="modal-head"><div>${eyebrow("Detalhes do pedido")}<h3 style="font-size:1.9rem;margin-top:12px">${o.customer}</h3><p class="muted">${o.id} · ${o.batch}</p></div><button class="icon-btn" type="button" data-close-modal aria-label="Fechar">×</button></div>
    <div class="detail-row"><span>Itens</span><strong>${o.items}</strong></div>
    <div class="detail-row"><span>Entrega</span><strong>${o.delivery}</strong></div>
    <div class="detail-row"><span>Status</span>${status(label, tone)}</div>
    <div class="detail-row"><span>Custo estimado simulado</span><strong>${money(o.cost)}</strong></div>
    <div class="detail-row"><span>Margem simulada</span><strong>${pct(o.margin)}</strong></div>
    <div class="detail-row"><span>Observações</span><strong>${o.note}</strong></div>
    <div class="detail-row total"><span>Total</span><span>${money(o.total)}</span></div>
    <div class="card-actions">${o.status === "aguardando" ? `<button class="btn btn-primary" type="button" data-order-approve="${o.id}">Aprovar pedido</button><button class="btn btn-danger" type="button" data-order-reject="${o.id}">Recusar</button>` : ""}<button class="btn btn-secondary" type="button" data-close-modal>Fechar</button></div>
  </section></div>`;
}
function bindOrders() {
  if (state.ownerSummary && state.realOrders === null && !state.realOrdersLoading && location.hash.startsWith("#/copiloto/pedidos")) loadRealOrders();
  document.querySelectorAll("[data-real-approve]").forEach((b) => b.addEventListener("click", () => decideRealOrder(b.dataset.realApprove, "aprovado")));
  document.querySelectorAll("[data-real-reject]").forEach((b) => b.addEventListener("click", () => decideRealOrder(b.dataset.realReject, "recusado")));
  document.querySelectorAll("[data-order-filter]").forEach((b) => b.addEventListener("click", () => { state.orderFilter = b.dataset.orderFilter; render(); }));
  document.querySelectorAll("[data-order-detail]").forEach((b) => b.addEventListener("click", () => openOrderModal(b.dataset.orderDetail)));
  document.querySelectorAll("[data-order-approve]").forEach((b) => b.addEventListener("click", () => changeOrder(b.dataset.orderApprove, "aprovado")));
  document.querySelectorAll("[data-order-reject]").forEach((b) => b.addEventListener("click", () => changeOrder(b.dataset.orderReject, "recusado")));
  modalRoot.querySelectorAll("[data-close-modal]").forEach((el) => el.addEventListener("click", (e) => { if (e.target === el || el.tagName === "BUTTON") modalRoot.innerHTML = ""; }));
}
function changeOrder(id, next) {
  const order = state.orders.find((o) => o.id === id); if (!order) return;
  order.status = next; modalRoot.innerHTML = "";
  toast(next === "aprovado" ? `Pedido ${id} aprovado na simulação.` : `Pedido ${id} recusado na simulação.`);
  render();
}

function cadastrosPage() {
  const ingredients = [
    ["Chocolate 70% sem adição de açúcar", "50 g", "500 g", money(64) + "/kg", "Loja de confeitaria monitorada", "0,1 fornada", status("Crítico", "red")],
    ["Eritritol", "415 g", "500 g", money(56) + "/kg", "Atacadista monitorado", "0,8 fornada", status("Baixo", "amber")],
    ["Manteiga sem sal", "150 g", "200 g", money(45) + "/kg", "Mercado local simulado", "0,7 fornada", status("Baixo", "amber")],
    ["Ovos", "1,5 un", "12 un", money(0.73) + "/un", "Fornecedor simulado", "0,1 fornada", status("Crítico", "red")],
    ["Farinha de trigo", "220 g", "500 g", money(7) + "/kg", "Atacadista monitorado", "0,4 fornada", status("Baixo", "amber")],
    ["Castanhas picadas", "140 g", "100 g", money(120) + "/kg", "Loja de confeitaria monitorada", "1,4 fornada", status("Ok", "green")],
    ["Embalagem individual", "84 un", "32 un", money(0.35) + "/un", "Loja de embalagens monitorada", "2,6 fornadas", status("Ok", "green")],
    ["Pote de vidro 150 ml", "0 un", "6 un", money(1.50) + "/un", "Atacadista monitorado", "0 fornada", status("Crítico", "red")]
  ];
  const recipes = [
    ["Brownie Intenso · forma 20×20", "16 unidades", money(2.42), "20 min preparo · 35 min forno", "3,0%", "Chocolate, manteiga, ovos, eritritol, farinha e cacau"],
    ["Brownie com Castanhas · forma 20×20", "16 unidades", money(2.87), "22 min preparo · 35 min forno", "3,0%", "Base do Intenso com castanhas picadas"],
    ["Geleia caseira 150 ml", "1 pote", money(9.48), "35 min de panela", "5,0%", "Morango, eritritol, pote e etiqueta"],
    ["Kit 4 brownies", "4 unidades", money(5.35), "8 min de montagem", "1,0%", "Sabores escolhidos pela cliente e caixa personalizada"]
  ];
  let content = "";
  if (state.cadastroTab === "produtos") {
    content = `<div class="cadastro-toolbar"><span>${products.length} produtos cadastrados</span><button class="btn btn-primary btn-small" type="button" data-demo-action="Cadastro de produto demonstrativo: na versão real, a dona cadastra sem mexer em código.">+ Novo produto</button></div>
    <div class="product-rows">${products.map((p) => `<article class="card product-row"><div class="photo-placeholder"><span>▧</span><small>Foto<br>real</small></div><div class="product-main"><div class="product-name-row"><h3>${p.name}</h3>${status("Disponível", "green")}${status(p.category, "gray")}</div><p>${p.meta}</p></div><div class="product-numbers"><div><small>Preço</small><strong>${money(p.price)}</strong></div><div><small>Custo</small><strong>${money(p.cost)}</strong></div><div><small>Margem</small><strong class="margin-value">${pct(p.margin)}</strong></div></div></article>`).join("")}</div>`;
  } else if (state.cadastroTab === "ingredientes") {
    content = table(
      [{ label: "Ingrediente" }, { label: "Estoque atual", num: true }, { label: "Mínimo", num: true }, { label: "Custo por unidade", num: true }, { label: "Fornecedor" }, { label: "Cobertura" }, { label: "Nível" }],
      ingredients
    ) + `<p class="note">Estoque, custo e fornecedores simulados. Na versão real, cada preço guarda fonte e data da coleta.</p>`;
  } else {
    content = `<div class="alert-box green" style="margin-bottom:18px"><span>♢</span><div><strong>Receita privada — só a dona vê</strong><p>Nunca aparece para a cliente nem no chat. Quantidades detalhadas ficam fora desta demonstração pública.</p></div></div>
    <div class="grid-2">${recipes.map(([name, yieldText, cost, time, loss, ingredientsText]) => `<article class="card product-card"><h3>${name}</h3><p>${ingredientsText}</p><div class="spec-grid"><div><small>Rendimento</small><strong>${yieldText}</strong></div><div><small>Custo por unidade</small><strong>${cost}</strong></div><div><small>Tempo</small><strong>${time}</strong></div><div><small>Perda esperada</small><strong>${loss}</strong></div></div></article>`).join("")}</div>`;
  }
  return copilotShell("cadastros", "", "Cadastros", "É aqui que a doceria vira regra: produto, preço, rendimento, custo e estoque. O agente só promete o que está cadastrado.", `
    <div class="tabs" role="tablist" aria-label="Tipos de cadastro">
      ${[["produtos", "Produtos"], ["ingredientes", "Ingredientes"], ["receitas", "Receitas privadas"]].map(([key, label]) => `<button type="button" role="tab" aria-selected="${state.cadastroTab === key}" class="${state.cadastroTab === key ? "active" : ""}" data-cadastro-tab="${key}">${label}</button>`).join("")}
    </div>${content}`);
}
function bindCadastros() {
  document.querySelectorAll("[data-cadastro-tab]").forEach((b) => b.addEventListener("click", () => { state.cadastroTab = b.dataset.cadastroTab; render(); }));
  bindDemoActions();
}
function bindDemoActions() {
  document.querySelectorAll("[data-demo-action]").forEach((b) => b.addEventListener("click", () => toast(b.dataset.demoAction)));
}

async function loadProductionPlan() {
  const token = sessionStorage.getItem("agente-doceria-owner-token");
  if (!token || state.productionLoading) return;
  state.productionLoading = true; state.productionError = "";
  try {
    const response = await fetch(`${API_BASE}/copiloto/producao`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.mensagem || "Não consegui calcular a produção.");
    state.productionPlan = data;
  } catch (error) {
    state.productionError = error.message || "Não consegui calcular a produção.";
  } finally {
    state.productionLoading = false;
    if (location.hash.startsWith("#/copiloto/producao")) render();
  }
}
function bindProduction() {
  if (state.ownerSummary && state.productionPlan === null && !state.productionLoading && location.hash.startsWith("#/copiloto/producao")) loadProductionPlan();
}
function realProductionSection() {
  if (!state.ownerSummary) return `${ownerAccessCard()}<article class="card panel" style="margin-bottom:18px"><div class="panel-head"><div><h3>Produção dos pedidos aprovados</h3><p>Conecte seu token para calcular formas, sobra, horas e compras a partir do banco.</p></div>${status("Token necessário", "amber")}</div></article>`;
  if (state.productionError) return `<article class="card panel" style="margin-bottom:18px"><h3>Produção dos pedidos aprovados</h3><p class="owner-access-error">${esc(state.productionError)}</p></article>`;
  if (!state.productionPlan) return `<article class="card panel" style="margin-bottom:18px"><h3>Produção dos pedidos aprovados</h3><p class="muted">Calculando a partir dos pedidos salvos…</p></article>`;
  const fornadas = state.productionPlan.fornadas || [];
  if (!fornadas.length) return `<article class="card panel" style="margin-bottom:18px"><div class="panel-head"><div><h3>Produção dos pedidos aprovados</h3><p>Nenhum pedido aprovado no banco ainda.</p></div>${status("0 aprovados", "amber")}</div></article>`;
  return fornadas.map((f) => {
    const formas = (lista) => lista.length ? lista.map((forma) => `${forma.quantidade} × ${forma.nome}`).join(" + ") : "sem forma";
    const compras = (f.compras || []).filter((item) => item.pacotes_comprar > 0);
    return `<article class="card panel" style="margin-bottom:18px">
      <div class="panel-head"><div><h3>Produção dos pedidos aprovados</h3><p>Fornada ${esc(f.data_fornada || "sem data")} · ${f.pedidos_aprovados} pedido(s) · receita aprovada ${money(f.receita_aprovada)}</p></div>${status("Banco real", "green")}</div>
      <div class="plan-metrics">
        <div><span>Demanda</span><strong>${f.demanda.intenso + f.demanda.castanhas}</strong><p>${f.demanda.intenso} Intenso · ${f.demanda.castanhas} Castanhas · ${f.demanda.geleia} geleia(s)</p></div>
        <div><span>Produção</span><strong>${f.producao.brownies_produzidos}</strong><p>brownies em ${f.producao.total_formas} forma(s)</p></div>
        <div><span>Sobra</span><strong>${f.producao.sobra_brownies}</strong><p>${String(f.producao.sobra_percentual).replace(".", ",")}% da produção</p></div>
        <div><span>Trabalho</span><strong>${String(f.producao.horas_trabalho).replace(".", ",")} h</strong><p>forno sequencial ${f.producao.minutos_forno_sequencial} min</p></div>
      </div>
      <div class="form-rows">
        <div><span class="form-icon">▭</span><div><strong>Intenso</strong><p>${esc(formas(f.producao.intenso.formas))}</p></div><strong>${f.producao.intenso.produzido} un</strong></div>
        <div><span class="form-icon">▭</span><div><strong>Castanhas</strong><p>${esc(formas(f.producao.castanhas.formas))}</p></div><strong>${f.producao.castanhas.produzido} un</strong></div>
      </div>
      <h3 style="margin-top:24px">Decisões para a dona</h3>
      <div class="stack">${(f.decisoes || []).map((d) => `<div class="alert-box ${d.tipo === "capacidade" ? "green" : ""}"><span>◉</span><div><strong>${esc(d.titulo)}</strong><p>${esc(d.detalhe)}</p></div></div>`).join("")}</div>
      <h3 style="margin-top:24px">Lista de compras calculada</h3>
      ${compras.length ? `<ul class="shopping-list">${compras.map((item) => `<li><div><strong>${esc(item.nome)}</strong><p>Comprar ${item.pacotes_comprar} pacote(s) · precisa ${item.necessario} ${esc(item.unidade)} · estoque simulado ${item.estoque_atual} ${esc(item.unidade)}</p></div><span>${money(item.custo_compra)}</span></li>`).join("")}</ul><div class="shopping-total"><div><span>Total estimado da compra</span><p>preços e estoque ainda simulados</p></div><strong>${money(f.custo_total_compras)}</strong></div>` : `<p class="muted">O estoque simulado cobre esta produção. Nada para comprar agora.</p>`}
      <p class="muted small" style="margin-top:14px">${esc(f.aviso)}</p>
    </article>`;
  }).join("");
}

function productionPage() {
  const shopping = [
    ["Castanhas-do-pará", "1 pacote 500 g · abaixo do mínimo", 46],
    ["Creme de leite", "1 caixa 12 un · abaixo do mínimo", 42],
    ["Frutas vermelhas", "1 kg · 6 geleias na fornada", 32],
    ["Potes de vidro 150 ml", "10 un · estoque 2 de 6", 32],
    ["Cacau em pó", "1 pacote 500 g · acabou no fim do mês", 29],
    ["Papel-manteiga", "1 rolo · consumo da fornada", 18],
    ["Lacres e etiquetas", "1 kit · reposição", 32]
  ];
  const alerts = [
    ["Pote de vidro 150 ml", "2 / mín 10 un", 20, "red"],
    ["Castanhas-do-pará", "0,3 / mín 0,5 kg", 60, "red"],
    ["Creme de leite", "4 / mín 6 un", 66, "red"],
    ["Frutas vermelhas", "1 / mín 1 kg", 72, "gold"]
  ];
  return copilotShell("producao", "", "Produção e compras", "A demanda aprovada vira forma, tempo e lista de compras. É aqui que a capacidade real da dona aparece antes de aceitar mais pedidos.", `
    ${realProductionSection()}
    <div class="metrics metrics-copilot">
      ${metric("Fornada", "29/01", "sexta-feira")}
      ${metric("Brownies a produzir", "56", "em 3 formas", "terra-value")}
      ${metric("Sobra prevista", "7", "unidades do plano")}
      ${metric("Compras", money(231), "7 itens calculados")}
    </div>
    <article class="card panel" style="margin-top:22px">
      <div class="panel-head"><div><h3>Demanda aprovada por sabor</h3><p>Fornada de 29/01/2027 · sexta</p></div></div>
      <div class="demand-row"><span>Intenso</span><strong>19</strong><div class="progress sage"><i style="width:63%"></i></div></div>
      <div class="demand-row"><span>Castanhas</span><strong>30</strong><div class="progress"><i style="width:100%"></i></div></div>
    </article>
    <article class="card panel" style="margin-top:22px">
      <div class="panel-head"><div><h3>Plano de produção</h3><p>Forma escolhida por rendimento da receita</p></div></div>
      <div class="plan-metrics">
        <div><span>Demanda</span><strong>49</strong><p>brownies aprovados</p></div>
        <div><span>Produção</span><strong>56</strong><p>brownies por forma</p></div>
        <div><span>Sobra</span><strong>7</strong><p>unidades excedentes</p></div>
        <div><span>Tempo</span><strong>2,86 h</strong><p>de trabalho</p></div>
      </div>
      <div class="form-rows">
        <div><span class="form-icon">▭</span><div><strong>Intenso</strong><p>1 × 30×20</p></div><strong>24 un</strong></div>
        <div><span class="form-icon">▭</span><div><strong>Castanhas</strong><p>2 × 20×20</p></div><strong>32 un</strong></div>
      </div>
      <p class="rule-line">${status("Regra", "green")} A escolha da forma vem do rendimento da receita e da demanda aprovada por sabor — não do que sobrou na fornada anterior.</p>
    </article>
    <article class="card panel" style="margin-top:22px">
      <div class="panel-head"><div><h3>Lista de compras</h3><p>Calculada pela produção aprovada e pelo estoque</p></div></div>
      <ul class="shopping-list">${shopping.map(([name, detail, value]) => `<li><div><strong>${name}</strong><p>${detail}</p></div><span>${money(value)}</span></li>`).join("")}</ul>
      <div class="shopping-total"><div><span>Total da compra</span><p>produção aprovada − estoque atual</p></div><strong>${money(231)}</strong></div>
    </article>
    <article class="card panel" style="margin-top:22px">
      <div class="panel-head"><div><h3>Alertas de estoque</h3><p>O que pode travar a fornada</p></div></div>
      ${alerts.map(([name, detail, width, tone]) => `<div class="stock-alert"><div><span>${name}</span><small>${detail}</small></div><div class="stock-bar ${tone}"><i style="width:${width}%"></i></div>${tone === "red" ? `<p>${status("Repor", "red")} abaixo do mínimo para a próxima fornada</p>` : ""}</div>`).join("")}
      <p class="note">Validade próxima: ovos caipiras (08/01) e creme de leite (22/01).</p>
    </article>
    <article class="sobra-card" style="margin-top:22px">
      <span>Sobra de janeiro</span><h3>90 brownies · ${money(237.15)}</h3>
      <p>27,4% da produção. Cada unidade produzida a mais custa cerca de R$ 2,63 em ingrediente, embalagem e tempo.</p>
    </article>`);
}

function customersPage() {
  const clients = [
    ["Ana Paula Souza", "Fiel", "green", "cliente desde mar/2026", 12, 46.20, "22/01/2027", "Centro", "Kit 4 brownies", "2× por mês"],
    ["Elisa Martins", "Fiel", "green", "cliente desde jun/2026", 9, 52.10, "26/01/2027", "Boa Vista", "Kit 4 brownies", "2× por mês"],
    ["Camila Ferreira", "Em risco", "amber", "cliente desde fev/2026", 7, 41.50, "08/12/2026", "Jardim das Flores", "Kit café", "1× por mês"],
    ["Gabriela Nunes", "Em risco", "amber", "cliente desde abr/2026", 6, 44.80, "20/11/2026", "Vila Nova", "Degustação 1+1", "1× por mês"],
    ["Mariana Lopes", "Nova", "terra", "cliente desde jan/2027", 2, 34, "12/01/2027", "Centro", "Degustação 1+1", "1ª compra"],
    ["Beatriz Almeida", "Nova", "terra", "cliente desde jan/2027", 1, 39, "19/01/2027", "Vila Nova", "Kit café", "1ª compra"],
    ["Fernanda Costa", "Fiel", "green", "cliente desde mai/2026", 8, 48.30, "24/01/2027", "Boa Vista", "Brownie com Castanhas", "2× por mês"],
    ["Juliana Ribeiro", "Fiel", "green", "cliente desde ago/2026", 5, 43.60, "25/01/2027", "Centro", "Kit 4 brownies", "1× por mês"]
  ];
  return copilotShell("clientes", "", "Clientes", "Clientes cadastradas a partir de conversas autorizadas no WhatsApp. O copiloto sugere relacionamento só para quem consentiu.", `
    <div class="filter-pills"><button type="button" class="active">Todas <span>8</span></button><button type="button">Fiéis <span>2</span></button><button type="button">Novas <span>2</span></button><button type="button">Em risco <span>2</span></button><button type="button">Para reativar <span>2</span></button></div>
    <div class="grid-2 client-cards">${clients.map(([name, tag, tone, since, orders, ticket, last, region, favorite, frequency]) => `<article class="card client-card">
      <div class="client-top"><div><h3>${name}</h3><p>${since}</p></div>${status(tag, tone)}</div>
      <div class="client-grid"><span>Pedidos <strong>${orders}</strong></span><span>Ticket <strong>${money(ticket)}</strong></span><span>Última <strong>${last}</strong></span><span>Região <strong>${region}</strong></span><span>Favorito <strong>${favorite}</strong></span><span>Frequência <strong>${frequency}</strong></span></div>
      <p class="authorized">◎ contato autorizado no WhatsApp</p>
    </article>`).join("")}</div>
    <article class="card panel" style="margin-top:24px">
      <div class="panel-head"><div><h3>Indicações do copiloto</h3><p>Relacionamento com evidência</p></div></div>
      <div class="stack">
        <div class="indication"><h4>✦ Reative 2 clientes que compravam todo mês</h4><p>Camila e Gabriela não compram desde dezembro e novembro. Ticket médio do grupo: R$ 43,15.</p>${status("+R$ 328 / mês se 2 voltarem 2×", "green")}</div>
        <div class="indication"><h4>✦ Peça avaliação de quem comprou 3 vezes ou mais</h4><p>4 clientes elegíveis, todas com contato autorizado no WhatsApp.</p>${status("Mais recompra sem custo de mídia", "green")}</div>
      </div>
    </article>
    <div class="consent-note">ⓘ Clientes entram na base apenas quando autorizam o contato. Sem consentimento, o copiloto mostra o histórico mas bloqueia qualquer mensagem.</div>`);
}

function deliveriesPage() {
  const neighborhoods = [
    ["Centro", "1,2 km", money(5), 46, money(230), status("Atendido", "green")],
    ["Boa Vista", "2,8 km", money(8), 24, money(192), status("Atendido", "green")],
    ["Jardim das Flores", "3,4 km", money(9), 22, money(198), status("Atendido", "green")],
    ["Vila Nova", "5,1 km", money(12), 10, money(120), status("Pedido mínimo", "amber")],
    ["Distrito Industrial", "8,6 km", "—", 3, money(0), status("Fora da área", "red")]
  ];
  return copilotShell("entregas", "", "Entregas e região", "Onde a doceria vende e quanto cada bairro custa. A margem aqui é sempre depois da entrega.", `
    <div class="metrics metrics-copilot">
      ${metric("Áreas atendidas", "4", "2 com taxa cadastrada")}
      ${metric("Pedidos com entrega", "62", "de 108 no mês")}
      ${metric("Custo de entrega", "R$ 315,21", "soma das rotas")}
      ${metric("Melhor margem", "67,4%", "Centro, após a entrega", "terra-value")}
    </div>
    <article class="card panel" style="margin-top:22px">
      <div class="panel-head"><div><h3>Áreas atendidas</h3><p>Rotas agrupadas por proximidade</p></div></div>
      <div class="area-map" aria-label="Mapa estilizado de áreas atendidas">
        <span class="area-ellipse centro"></span><span class="area-ellipse boa-vista"></span><span class="area-ellipse jardim"></span><span class="area-ellipse vila"></span>
        <span class="area-label" style="left:45%;top:48%">Centro<small>46 pedidos</small></span>
        <span class="area-label" style="left:68%;top:34%">Boa Vista<small>24 pedidos</small></span>
        <span class="area-label" style="left:66%;top:72%">Jardim das Flores<small>22 pedidos</small></span>
        <span class="area-label" style="left:88%;top:55%">Vila Nova<small>10 pedidos</small></span>
        <span class="atelier-dot"></span><span class="atelier-label">Ateliê</span>
      </div>
      <div class="route-list"><span>◎ Rota 1: Centro + Boa Vista</span><span>◎ Rota 2: Jardim das Flores</span><span>◎ Rota 3: Vila Nova</span><span class="muted">capacidade: 18 entregas por fornada</span></div>
    </article>
    <article class="card panel" style="margin-top:22px">
      <div class="panel-head"><div><h3>Bairros atendidos</h3><p>Taxa, distância e receita de entrega simuladas</p></div></div>
      ${table([{ label: "Bairro" }, { label: "Distância", num: true }, { label: "Taxa", num: true }, { label: "Pedidos", num: true }, { label: "Receita de entrega", num: true }, { label: "Status" }], neighborhoods)}
      <p class="note">Fora da área, o agente não promete entrega: ele chama a dona para avaliar.</p>
    </article>`);
}

function financePage() {
  const history = [
    ["AGO/2026", 2680, 56.3], ["SET/2026", 3120, 58.2], ["OUT/2026", 3545, 60.4],
    ["NOV/2026", 3980, 61.9], ["DEZ/2026", 4215, 61.4], ["JAN/2027", 4390, 64.6]
  ];
  const max = 4390;
  const costs = [
    ["Ingredientes", 742, "inclui a sobra de janeiro", 100],
    ["Embalagem", 186.50, "caixas, potes e etiquetas", 25],
    ["Tempo de produção", 312, "26 h de trabalho", 42],
    ["Entrega", 315.21, "rotas e combustível", 42]
  ];
  const productRows = [
    ["Kit 4 brownies", 42, money(2478), status("76,6%", "green"), money(1898)],
    ["Kit café", 18, money(702), status("69,6%", "amber"), money(489)],
    ["Degustação 1+1", 16, money(464), status("76,2%", "green"), money(354)],
    ["Brownie Intenso (avulso)", 14, money(210), status("77,0%", "green"), money(162)],
    ["Brownie com Castanhas (avulso)", 11, money(198), status("77,3%", "green"), money(153)],
    ["Geleia caseira 150 ml", 7, money(196), status("74,3%", "green"), money(146)],
    ["Taxas de entrega", "—", money(142), status("100,0%", "green"), money(142)]
  ];
  return copilotShell("financeiro", "", "Financeiro", "Faturamento, margem e lucro com o custo real da operação: ingrediente, embalagem, tempo, entrega e sobra.", `
    <div class="metrics metrics-copilot">
      ${metric("Faturamento", "R$ 4.390", "janeiro de 2027")}
      ${metric("Custos totais", "R$ 1.555,71", "35,4% do faturamento")}
      ${metric("Resultado / lucro", "R$ 2.834,29", "operacional do mês", "terra-value")}
      ${metric("Margem", "64,6%", "+1,5 p.p. sobre dezembro", "terra-value")}
    </div>
    <article class="card panel" style="margin-top:22px">
      <div class="panel-head"><div><h3>Histórico mensal</h3><p>Faturamento em cima, margem em cada coluna</p></div></div>
      <div class="finance-chart">${history.map(([month, value, margin], i) => `<div class="finance-col"><span class="finance-margin">${pct(margin)}</span><span class="finance-bar ${i === 5 ? "current" : ""}" style="height:${Math.round(value / max * 100)}%"></span><strong>${month}</strong><small>R$ ${value.toLocaleString("pt-BR")}</small></div>`).join("")}</div>
      <div class="chart-stats"><div><span>Dez → Jan</span><strong class="positive">↗ +4,2%</strong></div><div><span>Lucro</span><strong class="positive">↗ +R$ 246,28</strong></div><div><span>Ticket médio</span><strong class="negative">↘ −R$ 1,10</strong></div></div>
    </article>
    <article class="card panel" style="margin-top:22px">
      <div class="panel-head"><div><h3>Onde o dinheiro foi</h3><p>Custos de janeiro</p></div></div>
      ${costs.map(([label, value, detail, width]) => `<div class="money-bar-row"><div><span>${label}</span><strong>${money(value)}</strong></div><div class="progress"><i style="width:${width}%"></i></div><p>${detail}</p></div>`).join("")}
      <p class="note">A sobra de janeiro (R$ 237,15) já está dentro desses custos.</p>
    </article>
    <article class="card panel" style="margin-top:22px">
      <div class="panel-head"><div><h3>Canal de venda</h3><p>Origem dos pedidos</p></div></div>
      ${[["WhatsApp", 92], ["Indicação", 5], ["Instagram", 3]].map(([label, value]) => `<div class="channel-row"><span>${label}</span><div class="progress sage"><i style="width:${value}%"></i></div><strong>${value}%</strong></div>`).join("")}
    </article>
    <article class="card panel" style="margin-top:22px">
      <div class="panel-head"><div><h3>Resultado por produto</h3><p>Margem de contribuição antes de tempo e entrega</p></div></div>
      ${table([{ label: "Produto" }, { label: "Pedidos", num: true }, { label: "Faturamento", num: true }, { label: "Margem", num: true }, { label: "Contribuição", num: true }], productRows)}
      <p class="note">Meta de margem por produto: 72%. Abaixo disso, o copiloto sugere reajuste.</p>
    </article>
    <div class="stack" style="margin-top:22px">
      <article class="card insight-row"><span>Mais vendem</span><h3>Kit 4 brownies</h3><p>42 pedidos · 38,9% do volume</p></article>
      <article class="card insight-row"><span>Mais lucram</span><h3>Kit 4 e Kit café</h3><p>R$ 2.387 de contribuição somados</p></article>
      <article class="insight-row warning"><span>Ocupam capacidade sem retorno</span><h3>Brownie avulso e degustação</h3><p>25 pedidos que exigem forma dedicada e respondem por só 15,3% do faturamento.</p></article>
      <article class="forecast-card"><span>✦ Previsão simples da próxima fornada</span><p>Terça, 02/02/2027</p><h3>R$ 1.720 – R$ 1.980</h3><p>Base: média das últimas 4 terças + sazonalidade de fevereiro. É uma faixa de referência, não uma promessa de faturamento.</p></article>
    </div>`);
}

function opportunitiesPage() {
  const items = [
    ["Produção", "+R$ 180 / mês", "Reduzir a sobra ajustando formas por sabor", "A produção por forma gera mais brownies do que a demanda de alguns sabores.", "90 brownies sobraram em janeiro (27,4% da produção), custo de R$ 237,15. Em 29/01, 1 forma 30×20 de Intenso produz 24 para uma demanda de 19."],
    ["Vendas", "Evita recusar R$ 350–500 / mês", "Antecipar o corte de encomendas de sexta", "Sexta concentra quase dois terços do faturamento e a fornada enche antes do fim do dia.", "Sexta representa 63,9% do faturamento de janeiro. A fornada de 29/01 já está com 82% da capacidade aprovada."],
    ["Clientes", "+R$ 328 / mês", "Reativar clientes que esfriaram", "Duas clientes fiéis pararam de comprar sem reclamação registrada.", "Camila e Gabriela somavam ticket médio de R$ 43,15 e estão há mais de 21 dias sem compra, com contato autorizado."],
    ["Entrega", "Proteger R$ 148 / mês", "Pedido mínimo na região com entrega cara", "A entrega longa consome a margem de pedidos pequenos.", "Vila Nova e Jardim das Flores vazaram R$ 148,00 simulados em entrega subsidiada no mês."],
    ["Compras", "Economizar R$ 96 / mês", "Trocar a embalagem pelo fornecedor monitorado", "O custo entregue da caixa personalizada cai mesmo pagando frete.", "Custo entregue simulado de R$ 2,40 contra R$ 2,85 hoje, com estoque para só 2 fornadas."],
    ["Preço", "+R$ 44 / mês", "Testar ajuste no Kit café", "É a menor margem do cardápio, mas ainda está dentro da faixa de mercado.", "Margem de contribuição de 69,6%, abaixo da meta de 72% por produto. Teste sugerido: R$ 41,00 em uma fornada."],
    ["Produto", "+12 pedidos / mês", "Combo de terça com geleia", "Terça tem capacidade ociosa e a geleia aumenta o ticket sem exigir nova forma.", "A fornada de terça vende menos que a de sexta e o Kit café já mostra aceitação da combinação."],
  ];
  return copilotShell("oportunidades", "", "Oportunidades", "Recomendações do copiloto com problema, evidência, impacto estimado e esforço. Nada é aplicado sem você decidir.", `
    <div class="opportunity-summary"><span class="summary-icon">✦</span><div><strong>7 oportunidades abertas · impacto somado estimado de R$ 1.300 por mês</strong><p>Os valores são estimativas a partir dos dados simulados de janeiro de 2027. Aplicar uma sugestão apenas registra a decisão neste protótipo.</p></div></div>
    <div class="grid-2 opportunity-grid">${items.map(([cat, impact, title, desc, evidence]) => `<article class="card opportunity">
      <div class="opportunity-top">${status(cat, "terra")}${status(impact, "green")}</div>
      <h3>${title}</h3><p>${desc}</p>
      <div class="evidence"><span>Evidência</span><p>${evidence}</p></div>
      <button class="btn btn-secondary btn-small" type="button" data-demo-action="Oportunidade registrada na demonstração. Na versão real, ela vira tarefa com prazo e indicador.">Registrar ação</button>
    </article>`).join("")}</div>`);
}

function intelligencePage() {
  const goal = state.goal || { revenue: 6000, margin: 65, ticket: 41, batches: 8 };
  const missing = Math.max(0, goal.revenue - 4390);
  const extraOrders = Math.ceil(missing / goal.ticket);
  const totalOrders = Math.ceil(goal.revenue / goal.ticket);
  const perBatch = (totalOrders / goal.batches).toFixed(1).replace(".", ",");
  const resultAtGoal = goal.revenue * goal.margin / 100;
  const pricingProducts = [
    { id: "BROWNIE_INTENSO", name: "Brownie Intenso", price: 15, cost: 5.42, min: 13, max: 18 },
    { id: "BROWNIE_CASTANHAS", name: "Brownie com Castanhas", price: 18, cost: 6.18, min: 15, max: 21 },
    { id: "KIT_4_BROWNIES", name: "Kit 4 brownies", price: 59, cost: 21.40, min: 52, max: 68 },
    { id: "KIT_CAFE", name: "Kit café", price: 39, cost: 15.85, min: 34, max: 45 },
    { name: "Geleia 150 ml", price: 28, cost: 11.15, min: 24, max: 34 }
  ];
  const selected = pricingProducts[state.pricingProduct || 0];
  const desiredMargin = state.desiredMargin || 65;
  const suggested = selected.cost / (1 - desiredMargin / 100);
  const currentMargin = (1 - selected.cost / selected.price) * 100;
  const rangePos = Math.min(100, Math.max(0, (suggested - selected.min) / (selected.max - selected.min) * 100));
  const currentPos = Math.min(100, Math.max(0, (selected.price - selected.min) / (selected.max - selected.min) * 100));
  const history = D.analitica.historico.map((m) => ({ ...m, mes: m.mes.replace("/26", "/2026").replace("/27", "/2027").toUpperCase() }));
  const gainsLosses = [
    ["Recompra e ticket", "quem voltou comprou mais vezes e gastou mais", 412],
    ["Mix com Kit 4", "o kit puxou o ticket médio para cima", 286],
    ["Sobra de produção", "90 brownies produzidos e não vendidos", -237.15],
    ["Entrega cara em região distante", "Vila Nova e Jardim das Flores", -148],
    ["Descontos sem regra", "desconto combinado direto no WhatsApp", -96],
    ["Ingrediente parado", "estoque vencendo sem uso na produção", -74]
  ];
  const suppliers = [
    ["Caixa personalizada para brownie", "Comprar agora", "green", 2.40, 2.85, "mínimo 100 unidades", "estoque 2 fornadas", 96, "Mesmo com frete, o custo entregue cai e o estoque atual não cobre o próximo ciclo."],
    ["Chocolate 70% sem adição de açúcar", "Comprar com cautela", "amber", 61.30, 64, "mínimo 2 unidades", "estoque 1 fornada", 58, "A economia existe, mas a validade precisa cobrir o consumo previsto."],
    ["Pote de vidro 150 ml", "Esperar", "gray", 1.59, 1.50, "mínimo 120 unidades", "estoque 5 fornadas", 9, "O frete quase apaga a vantagem e o estoque ainda cobre a demanda."]
  ];
  const topClients = [
    ["Cliente simulada 014", "Fiel", "green", "Centro", 486, 9, 54, "fiel, recompra a cada 9 dias"],
    ["Cliente simulada 027", "Família", "terra", "Jardim Europa", 431, 8, 53.88, "compra Kit 4 para a família"],
    ["Cliente simulada 003", "Alta margem", "amber", "Cidade Jardim", 389, 7, 55.57, "alta margem e retirada no local"],
    ["Cliente simulada 041", "Esfriando", "red", "Parque Novo Mundo", 318, 6, 53, "esfriando, sem compra há 24 dias"]
  ];
  const actionPlan = D.analitica.plano_acao;
  const section = (num, title, intro, content) => `<section class="intel-section"><header><span class="intel-num">${num}</span><div><h2>${title}</h2><p>${intro}</p></div></header>${content}</section>`;
  return copilotShell("inteligencia", "", "Inteligência", "Meta, precificação, compras, histórico e plano do próximo mês. O agente não atende só pedidos: ele ajuda a decidir onde está o lucro.", `
  <div class="intel-stack">
    ${section(1, "Meta, margem e caminho para bater", "Ajuste as metas e veja o que precisa acontecer em pedidos, fornadas e capacidade. Os cálculos usam as regras da doceria, não estimativa de linguagem.", `
      <article class="card panel">
        <div class="panel-head"><div><h3>Suas metas do mês</h3><p>Edite os campos e o caminho se recalcula</p></div></div>
        <div class="goal-form">
          <label><span>Meta de faturamento</span><span class="input-wrap"><input type="number" min="0" step="100" value="${goal.revenue}" data-goal="revenue"><small>R$</small></span></label>
          <label><span>Meta de margem</span><span class="input-wrap"><input type="number" min="1" max="95" step="1" value="${goal.margin}" data-goal="margin"><small>%</small></span></label>
          <label><span>Ticket médio esperado</span><span class="input-wrap"><input type="number" min="1" step="1" value="${goal.ticket}" data-goal="ticket"><small>R$</small></span></label>
          <label><span>Fornadas no mês</span><span class="input-wrap"><input type="number" min="1" step="1" value="${goal.batches}" data-goal="batches"><small>un</small></span></label>
        </div>
        <div class="progress-row"><span>Janeiro fechou em R$ 4.390</span><strong>${pct(4390 / goal.revenue * 100)} da meta</strong></div>
        <div class="progress"><i style="width:${Math.min(100, 4390 / goal.revenue * 100)}%"></i></div>
        <p class="note">Base simulada: R$ 4.390 de faturamento, 108 pedidos aprovados, R$ 2.834,29 de resultado e margem de 64,6%.</p>
      </article>
      <div class="metrics metrics-copilot" style="margin-top:20px">
        ${metric("Falta vender", money(missing), `para chegar a ${money(goal.revenue)}`)}
        ${metric("Pedidos a mais", extraOrders, `ticket de ${money(goal.ticket)}`)}
        ${metric("Pedidos por fornada", perBatch, `${totalOrders} pedidos em ${goal.batches} fornadas`)}
        ${metric("Resultado na meta", money(resultAtGoal), `com margem de ${pct(goal.margin)}`)}
      </div>
      <article class="capacity-card">
        <h3>A meta não cabe na capacidade</h3><p>Capacidade simulada: 128 pedidos no mês</p>
        <p class="capacity-alert">⚠ A meta exige <strong>${totalOrders} pedidos</strong> e a capacidade é de 128. Com o ticket de ${money(goal.ticket)}, o teto da capacidade é R$ 5.248.</p>
        <span class="capacity-label">Três caminhos</span>
        <ul><li><strong>Fornada extra:</strong> acrescentar 2 fornada(s) ao mês para absorver ${Math.max(0, totalOrders - 128)} pedidos.</li><li><strong>Ticket maior:</strong> subir o ticket para R$ 46,88 mantendo 128 pedidos.</li><li><strong>Mix mais lucrativo:</strong> priorizar Kit 4 e Kit café, que sustentam margem maior por pedido.</li></ul>
      </article>`)}
    ${section(2, "Histórico e fechamento do mês", "Seis meses simulados de faturamento e margem, e o que realmente empurrou o resultado para cima ou para baixo.", `
      <article class="card panel">
        <div class="panel-head"><div><h3>Seis meses de operação</h3><p>Barras: faturamento · linha dourada: margem</p></div></div>
        ${comboChart(history)}
        <div class="chart-stats"><div><span>Receita</span><strong>+63,8%</strong></div><div><span>Margem</span><strong>+8,3 p.p.</strong></div><div><span>Lucro</span><strong>R$ 1.509 → R$ 2.834</strong></div></div>
      </article>
      <article class="card panel" style="margin-top:20px">
        <div class="panel-head"><div><h3>O que ganhou e o que perdeu</h3><p>Efeito de cada fator no resultado do mês</p></div></div>
        <ul class="gain-loss-list">${gainsLosses.map(([label, detail, value]) => `<li><div><strong>${label}</strong><p>${detail}</p></div><span class="${value >= 0 ? "positive" : "negative"}">${value >= 0 ? "+" : "−"}${money(Math.abs(value))}</span></li>`).join("")}</ul>
        <div class="factor-total"><span>Saldo dos fatores</span><strong>+R$ 142,85</strong></div>
        <p class="reading">Crescer receita não basta: <strong>margem, pedidos e resultado precisam crescer juntos.</strong> O mês só melhorou porque a margem subiu — parte do ganho foi consumida por sobra, entrega longa e desconto sem regra.</p>
      </article>`)}
    ${section(3, "Custo, margem, lucro e preço de mercado", "Escolha o produto e mova a margem desejada. O cálculo é sempre custo total e regra de margem — a IA só explica o resultado.", `
      <article class="card panel">
        <div class="panel-head"><div><h3>Produto e margem desejada</h3></div></div>
        <div class="pricing-pills">${pricingProducts.map((p, i) => `<button type="button" class="${i === (state.pricingProduct || 0) ? "active" : ""}" data-pricing-product="${i}">${p.name}</button>`).join("")}</div>
        <div class="margin-slider-head"><span>Margem desejada</span><strong>${desiredMargin}%</strong></div>
        <input class="margin-range" type="range" min="30" max="85" step="1" value="${desiredMargin}" data-desired-margin aria-label="Margem desejada">
        <div class="range-labels"><span>30%</span><span>65% padrão</span><span>85%</span></div>
        <div class="pricing-rows">
          <div><span>Custo total simulado</span><strong>${money(selected.cost)}</strong></div>
          <div><span>Preço atual</span><strong>${money(selected.price)} <small>· ${pct(currentMargin)}</small></strong></div>
          <div class="highlight"><span>Preço para ${desiredMargin}% de margem</span><strong>${money(suggested)}</strong></div>
          <div><span>Lucro por unidade nesse preço</span><strong>${money(suggested - selected.cost)}</strong></div>
          <div><span>Diferença para o preço de hoje</span><strong class="${suggested >= selected.price ? "negative" : "positive"}">${suggested >= selected.price ? "+" : "−"}${money(Math.abs(suggested - selected.price))}</strong></div>
        </div>
      </article>
      <article class="card panel" style="margin-top:20px">
        <div class="panel-head"><div><h3>Faixa de mercado simulada</h3><p>${money(selected.min)} a ${money(selected.max)}</p></div></div>
        <div class="market-range"><span class="range-track"></span><span class="range-dot suggested" style="left:${rangePos}%"></span><span class="range-dot current" style="left:${currentPos}%"></span></div>
        <div class="range-labels"><span>${money(selected.min)}</span><span>${money(selected.max)}</span></div>
        <div class="market-tags">${status("Dentro da faixa de mercado", "green")}${status("Preço atual", "gray")}${status(`Preço para ${desiredMargin}%`, "terra")}</div>
        <p class="reading">O ajuste de margem tende a vir do custo, não só do preço de venda.</p>
        <div class="market-note">O preço necessário para ${desiredMargin}% fica dentro da faixa simulada — o reajuste é viável sem sair do mercado.</div>
      </article>
      <div class="consent-note">ⓘ Preços de mercado aqui são simulação. Na versão real, cada faixa precisa de <strong>fonte e data da coleta</strong> antes de aparecer para a dona.</div>`)}
    ${section(4, "Comprar melhor sem prender caixa", "Na versão real, o agente monitora lojas de confeitaria, embalagens, atacadistas e marketplaces, cruzando preço, frete, quantidade mínima, prazo, validade, estoque atual e consumo previsto.", `
      <div class="supplier-rules"><p>◎ Cada indicação real precisa mostrar loja, link, fonte e data da coleta.</p><p>♢ A dona aprova antes de comprar. O agente nunca compra sozinho.</p></div>
      <div class="grid-2 supplier-grid">${suppliers.map(([name, decision, tone, delivered, today, minimum, stock, saving, reason]) => `<article class="card supplier-card">
        <div class="supplier-top"><h3>${name}</h3>${status(decision, tone)}</div>
        <div class="delivered-cost"><span>Custo entregue</span><strong>${money(delivered)}</strong><small>hoje ${money(today)}</small></div>
        <div class="supplier-meta"><span>${minimum}</span><span>${stock}</span></div>
        <p class="saving">● economia estimada: R$ ${saving} por mês</p>
        <p class="muted">${reason}</p>
        <button class="btn btn-secondary" type="button" data-demo-action="Compra registrada para revisão. O agente nunca compra sozinho.">Revisar e aprovar</button>
      </article>`).join("")}</div>`)}
    ${section(5, "Quem mais comprou e quem esfriou", "Identificadores simulados. Na versão real, só entram clientes com conversa autorizada no WhatsApp.", `
      <div class="grid-2">${topClients.map(([name, tag, tone, region, spend, orders, ticket, signal]) => `<article class="card top-client"><div class="client-top"><div><h3>${name}</h3><p>${region}</p></div>${status(tag, tone)}</div><p class="top-spend">${money(spend)}</p><p class="muted">em ${orders} pedidos · ticket ${money(ticket)}</p><p class="client-signal">${signal}</p></article>`).join("")}</div>`)}
    ${section(6, "Plano de ação do próximo mês", "Priorizado por impacto. Toque em uma ação para colocá-la no seu plano.", `
      <div class="action-list">${actionPlan.map((a, i) => `<button type="button" class="card action-row" data-demo-action="Ação colocada no plano simulado."><span class="action-num">${i + 1}</span><span><strong>${a.acao}</strong><span class="action-tags">${status(a.impacto, "green")}${status(`Esforço ${a.esforco.toLowerCase()}`, "gray")}${status(a.prazo, "gray")}</span></span></button>`).join("")}</div>
      <p class="note">Nenhuma ação no plano ainda.</p>
      <div class="idea-grid" style="margin-top:24px">${[["Clube de assinatura", "Kit mensal com sabor escolhido e janela de encomenda."], ["Brownie de colher", "Edição limitada para aproveitar sobra planejada."], ["Kit de aniversário", "Caixa presenteável com cartão e reserva antecipada."], ["Parceria com cafés", "Degustação guiada para clientes novas da região."], ["Degustação guiada", "1+1 com história dos sabores e foto real."], ["Edição limitada mensal", "Um sabor por mês, produção curta e urgência real."]].map(([t, d]) => `<article class="card idea-card"><h4>${t}</h4><p>${d}</p></article>`).join("")}</div>`)}
  </div>`);
}
function bindIntelligence() {
  document.querySelectorAll("[data-goal]").forEach((input) => input.addEventListener("change", () => {
    state.goal = state.goal || { revenue: 6000, margin: 65, ticket: 41, batches: 8 };
    state.goal[input.dataset.goal] = Math.max(1, Number(input.value) || 1);
    render();
  }));
  document.querySelectorAll("[data-pricing-product]").forEach((b) => b.addEventListener("click", () => { state.pricingProduct = Number(b.dataset.pricingProduct); render(); }));
  document.querySelectorAll("[data-desired-margin]").forEach((input) => input.addEventListener("change", () => { state.desiredMargin = Number(input.value); render(); }));
}

function render() { route(); }
function route() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const parts = hash.split("/").filter(Boolean);
  let html = "";
  let nav = "";
  if (parts.length === 0) { html = homePage(); }
  else if (parts[0] === "demo") { html = demoPage(); nav = "demo"; }
  else if (parts[0] === "cliente" || parts[0] === "atendimento") { html = clientPage(); nav = "cliente"; }
  else if (parts[0] === "copiloto") {
    nav = "copiloto";
    const page = parts[1] || "visao-geral";
    const pages = {
      "visao-geral": overviewPage, pedidos: ordersPage, cadastros: cadastrosPage, producao: productionPage,
      clientes: customersPage, entregas: deliveriesPage, financeiro: financePage,
      oportunidades: opportunitiesPage, inteligencia: intelligencePage
    };
    html = (pages[page] || overviewPage)();
  } else { html = homePage(); }
  app.innerHTML = html;
  document.body.classList.toggle("is-copilot", nav === "copiloto");
  const copilotPill = document.getElementById("copilot-top-pill");
  const clientLink = document.querySelector(".client-top-link");
  if (copilotPill) copilotPill.hidden = nav !== "copiloto";
  if (clientLink) clientLink.hidden = nav !== "copiloto";
  document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === nav));
  bindClient(); bindDemoMode(); bindOwnerAccess(); bindOrders(); bindProduction(); bindCadastros(); bindIntelligence(); bindDemoActions();
  window.scrollTo({ top: 0, behavior: "instant" });
}
window.addEventListener("hashchange", route);
route();
loadBackendCatalog();
})();
