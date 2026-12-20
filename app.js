(() => {
"use strict";
const D = window.DADOS_SIMULADOS;
const app = document.getElementById("app");
const modalRoot = document.getElementById("modal-root");
const money = (v) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/R\$\s*/, "R$ ");
const pct = (v, d = 1) => `${Number(v).toFixed(d).replace(".", ",")}%`;
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const products = [
  { name: "Brownie Intenso", desc: "Chocolate intenso, sem adição de açúcar.", price: 15, cost: 5.42, margin: 63.9, weight: "65 g", validity: "5 dias", status: "Ativo" },
  { name: "Brownie com Castanhas", desc: "Brownie sem adição de açúcar com castanhas crocantes.", price: 18, cost: 6.18, margin: 65.7, weight: "70 g", validity: "5 dias", status: "Ativo" },
  { name: "Geleia caseira sem açúcar 150 ml", desc: "Geleia artesanal para acompanhar o brownie ou o café.", price: 28, cost: 11.15, margin: 60.2, weight: "150 ml", validity: "30 dias", status: "Ativo" },
  { name: "Degustação 1+1", desc: "Um Intenso e um Castanhas para conhecer os dois sabores.", price: 29, cost: 10.85, margin: 62.6, weight: "135 g", validity: "5 dias", status: "Ativo" },
  { name: "Kit café", desc: "Brownie no sabor escolhido com geleia caseira.", price: 39, cost: 15.85, margin: 59.4, weight: "215 g", validity: "5 dias", status: "Ativo" },
  { name: "Kit 4 brownies", desc: "Quatro brownies, você escolhe a divisão dos sabores.", price: 59, cost: 21.40, margin: 63.7, weight: "270 g", validity: "5 dias", status: "Ativo" }
];

const state = {
  cadastroTab: "produtos",
  chat: [],
  orders: [
    { id: "SIM-1042", customer: "Cliente simulada 014", items: "1 Kit 4 · 3 Intenso + 1 Castanhas", batch: "Sexta, 29/01", delivery: "Retirada no ateliê", total: 59, cost: 21.40, margin: 63.7, status: "aguardando", note: "Pedido montado pelo agente e aguardando a dona." },
    { id: "SIM-1043", customer: "Cliente simulada 032", items: "1 Brownie com Castanhas", batch: "Sexta, 29/01", delivery: "Entrega · Centro", total: 23, cost: 8.10, margin: 64.8, status: "aguardando", note: "Taxa de entrega simulada de R$ 5,00 incluída no total." },
    { id: "SIM-1038", customer: "Cliente simulada 027", items: "2 Kit 4 · 4 Intenso + 4 Castanhas", batch: "Sexta, 29/01", delivery: "Entrega · Jardim Europa", total: 126, cost: 49.80, margin: 60.5, status: "aprovado", note: "Cliente recorrente." },
    { id: "SIM-1035", customer: "Cliente simulada 003", items: "1 Kit café Castanhas + 1 Geleia 150 ml", batch: "Sexta, 29/01", delivery: "Retirada no ateliê", total: 67, cost: 27.00, margin: 59.7, status: "producao", note: "Separar pote e etiqueta." },
    { id: "SIM-1029", customer: "Cliente simulada 041", items: "1 Degustação 1+1", batch: "Terça, 26/01", delivery: "Entrega · Parque Novo Mundo", total: 37, cost: 16.85, margin: 54.5, status: "pronto", note: "Pronto para a rota agrupada." },
    { id: "SIM-1024", customer: "Cliente simulada 018", items: "1 Kit 4 · 2 Intenso + 2 Castanhas", batch: "Terça, 26/01", delivery: "Retirada no ateliê", total: 59, cost: 21.40, margin: 63.7, status: "entregue", note: "Entregue e avaliado na simulação." },
    { id: "SIM-1019", customer: "Cliente simulada 009", items: "1 Kit café Intenso", batch: "Terça, 26/01", delivery: "Fora da área", total: 39, cost: 15.85, margin: 59.4, status: "recusado", note: "Fora da área atendida; agente chamou a dona." }
  ]
};

const sideItems = [
  ["visao-geral", "Visão geral", "⌂"], ["pedidos", "Pedidos", "▤"], ["cadastros", "Cadastros", "▦"],
  ["producao", "Produção e compras", "◉"], ["clientes", "Clientes", "♡"], ["entregas", "Entregas e região", "◎"],
  ["financeiro", "Financeiro", "↗"], ["oportunidades", "Oportunidades", "✦"], ["inteligencia", "Inteligência", "◇"]
];

const eyebrow = (text, dot = true) => `<span class="eyebrow ${dot ? "" : "no-dot"}">${text}</span>`;
const metric = (label, value, detail) => `<article class="card metric"><span class="metric-label">${label}</span><strong>${value}</strong><p>${detail}</p></article>`;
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
      <div class="hero-actions"><a class="btn btn-primary" href="#/cliente">Testar atendimento</a><a class="btn btn-secondary" href="#/copiloto">Ver copiloto da dona ↗</a></div>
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
    <div class="metrics">
      ${metric("Pedidos aprovados", r.pedidos_aprovados, "9 fornadas simuladas")}
      ${metric("Faturamento", money(r.faturamento), "Terça e sexta")}
      ${metric("Resultado operacional", money(r.resultado_operacional), "Após todos os custos")}
      ${metric("Margem", pct(r.margem_operacional * 100), "Líquida no mês")}
    </div>
    <p class="note">Valores simulados para estudo do produto. Nenhuma venda real foi realizada.</p>
  </section>
  <section class="section">
    ${sectionHead("Duas frentes, uma base", "O mesmo dado atende a cliente e orienta a dona")}
    <div class="two-col">
      <article class="card front-card">${eyebrow("Atendimento")}<h3>Agente de atendimento</h3>${checkList(["Entende pedidos em linguagem natural, do jeito que a cliente escreve.", "Aplica as regras da doceria e pergunta só o que falta.", "Calcula o total pelo cardápio, sem inventar preço.", "Escala alergia, reclamação e entrega fora da área para a dona."])}<a class="btn btn-primary" href="#/cliente">Testar atendimento</a></article>
      <article class="card front-card">${eyebrow("Gestão")}<h3>Copiloto da dona</h3>${checkList(["Mostra faturamento, margem e lucro por fornada.", "Planeja produção, sobra, estoque e lista de compras.", "Analisa clientes, regiões e capacidade de entrega.", "Aponta oportunidades com evidência e impacto estimado."])}<a class="btn btn-secondary" href="#/copiloto">Ver copiloto</a></article>
    </div>
  </section>
  <section class="section">
    ${sectionHead("Como funciona", "Seis passos, do “oi” ao aprendizado")}
    <div class="steps">${[["01", "Conversa", "A cliente pede pelo WhatsApp em linguagem natural."], ["02", "Regras", "O agente valida sabores, fornada, área e informações que faltam."], ["03", "Aprovação", "A dona aprova antes de qualquer confirmação."], ["04", "Produção", "Demanda aprovada vira forma, lote, tempo e lista de compras."], ["05", "Entrega", "Retirada ou rota agrupada, sem prometer fora da área."], ["06", "Aprendizado", "O mês fecha com margem, sobra, clientes e plano de ação."]].map(([n, t, d]) => `<article class="card step"><span class="step-num">${n}</span><h3>${t}</h3><p>${d}</p></article>`).join("")}</div>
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
    <div class="hero-actions"><a class="btn btn-primary" href="#/cliente">Testar atendimento</a><a class="btn btn-secondary" href="#/copiloto">Ver copiloto da dona ↗</a></div>
  </section>`;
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
      <div class="chat-tools"><span class="muted small">Demonstração por regras · dados simulados</span><button class="link-btn" type="button" id="reset-chat">Reiniciar conversa</button></div>
    </article>
  </section>`;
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
function bindClient() {
  const form = document.getElementById("chat-form"); if (!form) return;
  const input = document.getElementById("chat-input");
  const messages = document.getElementById("chat-messages");
  const send = (value) => {
    const text = value.trim(); if (!text) return;
    state.chat.push({ from: "client", text, time: nowTime() });
    state.chat.push(answerChat(text));
    messages.innerHTML = state.chat.map(chatBubble).join("");
    messages.scrollTop = messages.scrollHeight; input.value = ""; input.focus();
  };
  form.addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });
  document.querySelectorAll("[data-suggestion]").forEach((b) => b.addEventListener("click", () => send(b.dataset.suggestion)));
  document.getElementById("reset-chat").addEventListener("click", () => {
    state.chat = initialChat(); messages.innerHTML = state.chat.map(chatBubble).join(""); input.value = ""; input.focus();
  });
  messages.scrollTop = messages.scrollHeight;
}

function copilotShell(active, eye, title, intro, content) {
  const waiting = state.orders.filter((o) => o.status === "aguardando").length;
  return `<section class="copilot-layout">
    <aside class="sidebar">
      <div class="card sidebar-card">
        ${eyebrow("Área privada da dona")}
        <h2>Copiloto da dona</h2>
        <p>Decisões da doceria com dados simulados. Custo, margem e receita só aparecem aqui. Nesta demonstração pública não há autenticação real; no produto, esta área terá login próprio.</p>
        <nav class="side-nav" aria-label="Páginas do copiloto">
          ${sideItems.map(([slug, label, icon]) => `<a href="#/copiloto/${slug === "visao-geral" ? "" : slug}" class="${active === slug ? "active" : ""}"><span>${icon}</span>${label}</a>`).join("")}
        </nav>
      </div>
      <div class="attention-card"><strong>Atenção hoje</strong><p>${waiting} pedido${waiting === 1 ? "" : "s"} aguardando aprovação e 1 ingrediente abaixo do mínimo.</p></div>
    </aside>
    <div class="copilot-main">
      <header class="copilot-head">${eyebrow(eye)}<h1>${title}</h1><p>${intro}</p></header>
      ${content}
      <p class="note" style="margin-top:22px">Dados simulados para estudo. Pedidos, valores, margens, clientes e ofertas exibidos não representam vendas reais.</p>
    </div>
  </section>`;
}

function overviewPage() {
  const r = D.resultado_mensal;
  const waiting = state.orders.filter((o) => o.status === "aguardando");
  return copilotShell("visao-geral", "Visão geral · Janeiro de 2027 fechado", "Hoje na doceria, <em class=\"accent\">sem ruído</em>", "O que precisa de decisão, o que já está aprovado e onde o mês fechou. Sem conversa solta, sem número sem contexto.", `
    <div class="metrics">
      ${metric("Faturamento do mês", money(r.faturamento), "108 pedidos aprovados")}
      ${metric("Resultado operacional", money(r.resultado_operacional), "Após todos os custos")}
      ${metric("Margem", pct(r.margem_operacional * 100), "Meta de 65,0%")}
      ${metric("Ticket médio", money(r.ticket_medio), "Faturamento ÷ pedidos")}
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
  aguardando: ["Aguardando aprovação", "amber"], aprovado: ["Aprovado", "green"], producao: ["Em produção", "terra"],
  pronto: ["Pronto", "green"], entregue: ["Entregue", "gray"], recusado: ["Recusado", "red"]
};
function orderCard(o) {
  const [label, tone] = orderStatus[o.status];
  return `<article class="card order-card">
    <div class="order-top"><div><span class="order-code">${o.id}</span><h3>${o.customer}</h3></div>${status(label, tone)}</div>
    <p style="margin-top:12px"><strong>${o.items}</strong></p>
    <div class="order-meta"><span>Fornada<br><strong>${o.batch}</strong></span><span>Entrega<br><strong>${o.delivery}</strong></span><span>Total<br><strong>${money(o.total)}</strong></span><span>Margem simulada<br><strong>${pct(o.margin)}</strong></span></div>
    <div class="card-actions">
      <button class="btn btn-secondary btn-small" type="button" data-order-detail="${o.id}">Ver detalhes</button>
      ${o.status === "aguardando" ? `<button class="btn btn-primary btn-small" type="button" data-order-approve="${o.id}">Aprovar</button><button class="btn btn-danger btn-small" type="button" data-order-reject="${o.id}">Recusar</button>` : ""}
    </div>
  </article>`;
}
function ordersPage() {
  const groups = [["aguardando", "Aguardando aprovação"], ["aprovado", "Aprovados"], ["producao", "Em produção"], ["pronto", "Prontos"], ["entregue", "Entregues"], ["recusado", "Recusados"]];
  const count = (s) => state.orders.filter((o) => o.status === s).length;
  return copilotShell("pedidos", "Pedidos · Dados simulados", "Fila de <em class=\"accent\">pedidos</em>", "Nenhum pedido é confirmado sem aprovação da dona. O agente monta, calcula e organiza; a decisão final continua humana.", `
    <div class="metrics">
      ${metric("Aguardando aprovação", count("aguardando"), "Precisam de decisão")}
      ${metric("Aprovados", count("aprovado"), "Entram na produção")}
      ${metric("Em produção", count("producao"), "Fornada atual")}
      ${metric("Prontos/entregues", count("pronto") + count("entregue"), "Retirada ou rota")}
    </div>
    <div class="stack" style="margin-top:28px">
      ${groups.map(([key, label]) => {
        const orders = state.orders.filter((o) => o.status === key);
        if (!orders.length) return "";
        return `<section><div class="card-title-row"><h3>${label}</h3>${status(`${orders.length} pedido${orders.length === 1 ? "" : "s"}`, key === "aguardando" ? "amber" : "gray")}</div><div class="grid-2">${orders.map(orderCard).join("")}</div></section>`;
      }).join("")}
    </div>`);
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
    content = `<div class="card-actions" style="margin:0 0 18px"><button class="btn btn-primary btn-small" type="button" data-demo-action="Cadastro de produto demonstrativo: na versão real, a dona cadastra sem mexer em código.">Novo produto</button></div>
    <div class="product-grid">${products.map((p) => `<article class="card product-card"><div class="card-title-row"><h3>${p.name}</h3>${status(p.status, "green")}</div><p>${p.desc}</p><div class="spec-grid"><div><small>Preço</small><strong>${money(p.price)}</strong></div><div><small>Custo total</small><strong>${money(p.cost)}</strong></div><div><small>Margem</small><strong>${pct(p.margin)}</strong></div><div><small>Peso</small><strong>${p.weight}</strong></div><div><small>Validade</small><strong>${p.validity}</strong></div><div><small>Status</small><strong>${p.status}</strong></div></div></article>`).join("")}</div>`;
  } else if (state.cadastroTab === "ingredientes") {
    content = table(
      [{ label: "Ingrediente" }, { label: "Estoque atual", num: true }, { label: "Mínimo", num: true }, { label: "Custo por unidade", num: true }, { label: "Fornecedor" }, { label: "Cobertura" }, { label: "Nível" }],
      ingredients
    ) + `<p class="note">Estoque, custo e fornecedores simulados. Na versão real, cada preço guarda fonte e data da coleta.</p>`;
  } else {
    content = `<div class="alert-box green" style="margin-bottom:18px"><span>♢</span><div><strong>Receita privada — só a dona vê</strong><p>Nunca aparece para a cliente nem no chat. Quantidades detalhadas ficam fora desta demonstração pública.</p></div></div>
    <div class="grid-2">${recipes.map(([name, yieldText, cost, time, loss, ingredientsText]) => `<article class="card product-card"><h3>${name}</h3><p>${ingredientsText}</p><div class="spec-grid"><div><small>Rendimento</small><strong>${yieldText}</strong></div><div><small>Custo por unidade</small><strong>${cost}</strong></div><div><small>Tempo</small><strong>${time}</strong></div><div><small>Perda esperada</small><strong>${loss}</strong></div></div></article>`).join("")}</div>`;
  }
  return copilotShell("cadastros", "Cadastros · Dados simulados", "Base da <em class=\"accent\">doceria</em>", "Produtos, ingredientes e receitas privadas que alimentam preço, custo, produção e margem. A dona cadastra pela interface, sem mexer em código.", `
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

function productionPage() {
  const p = D.producao_compras;
  return copilotShell("producao", "Produção e compras · Dados simulados", "Da demanda aprovada <em class=\"accent\">à forma</em>", "O agente transforma pedidos aprovados em produção possível: forma por sabor, sobra prevista, tempo de trabalho e compra sem excesso.", `
    <div class="metrics">
      ${metric("Demanda aprovada", "49 un", "19 Intenso · 30 Castanhas")}
      ${metric("Capacidade", "60 un", "Fornada de sexta")}
      ${metric("Formas necessárias", "3", "Tamanhos mistos por sabor")}
      ${metric("Sobra prevista", "7 un", "12,5% da produção")}
    </div>
    <div class="grid-2" style="margin-top:18px">
      <article class="card panel">
        <div class="panel-head"><div><h3>Plano de produção</h3><p>Fornada simulada de sexta, 29/01/2027</p></div>${status("2,86 h estimadas", "terra")}</div>
        ${[["Intenso", "19 aprovados · 1 forma 30×20 · produz 24", 79], ["Castanhas", "30 aprovados · 2 formas 20×20 · produz 32", 94], ["Geleia 150 ml", "6 aprovadas · produção separada", 60]].map(([name, detail, width]) => `<div style="margin-bottom:20px"><div class="progress-row"><span><strong>${name}</strong><br>${detail}</span><strong>${width}%</strong></div><div class="progress"><i style="width:${width}%"></i></div></div>`).join("")}
        <div class="alert-box green"><span>✓</span><div><strong>Forma mista reduz a sobra</strong><p>Produção de ${p.produzido} brownies para demanda de 49, com sobra planejada de ${p.sobra}.</p></div></div>
      </article>
      <article class="card panel">
        <div class="panel-head"><div><h3>Sobra da fornada anterior</h3><p>Destino sugerido pelo copiloto</p></div>${status("90 no mês", "amber")}</div>
        <div class="money-list"><li><span>Sobra simulada de janeiro</span><strong>90 brownies</strong></li><li><span>Percentual da produção</span><strong>27,4%</strong></li><li><span>Custo da sobra</span><strong class="negative">${money(D.resultado_mensal.custo_sobra)}</strong></li><li><span>Destino sugerido</span><strong>Reserva antecipada</strong></li></div>
        <p class="muted" style="margin-top:16px">Antes de aumentar a fornada, vender o excedente previsto com reserva ou ajustar a forma por sabor.</p>
      </article>
    </div>
    <article class="card panel" style="margin-top:18px">
      <div class="panel-head"><div><h3>Lista de compras calculada</h3><p>Estoque descontado antes de sugerir compra · total simulado de ${money(p.custo_total_compra)}</p></div><span class="simulated-pill"><i></i>Simulado</span></div>
      ${table([{ label: "Ingrediente" }, { label: "Pacotes", num: true }, { label: "Custo estimado", num: true }, { label: "Leitura" }], p.compras.map((item) => [item.insumo.replace(" (simulado)", ""), item.pacotes, money(item.custo), status("Comprar", "amber")]))}
    </article>`);
}

function customersPage() {
  const rows = D.analitica.clientes.map((c, i) => [
    `<strong>${c.nome}</strong>`, c.regiao, c.pedidos, money(c.gasto), money(c.ticket),
    i === 0 ? "Kit 4" : i === 1 ? "Kit 4 família" : i === 2 ? "Kit café" : "Degustação",
    i === 3 ? "Há 24 dias" : "Última fornada",
    status(i === 3 ? "Em risco" : i === 0 ? "VIP" : "Recorrente", i === 3 ? "amber" : "green")
  ]);
  return copilotShell("clientes", "Clientes · Dados simulados", "Quem compra <em class=\"accent\">da doceria</em>", "Clientes cadastradas a partir de conversas autorizadas, com histórico, região, preferência e sinal de relacionamento. Sem raspar conversa pessoal e sem mensagem sem consentimento.", `
    <div class="metrics">
      ${metric("Clientes no mês", "56", "Base simulada")}
      ${metric("Recorrentes", "33", "58,9% de recompra")}
      ${metric("Ticket médio", money(40.65), "Janeiro de 2027")}
      ${metric("Em risco", "7", "Sem compra há 21+ dias")}
    </div>
    <article class="card panel" style="margin-top:18px">
      <div class="panel-head"><div><h3>Ranking de clientes</h3><p>Quem mais comprou e quem merece atenção</p></div><span class="simulated-pill"><i></i>Simulado</span></div>
      ${table([{ label: "Cliente" }, { label: "Bairro" }, { label: "Pedidos", num: true }, { label: "Total gasto", num: true }, { label: "Ticket", num: true }, { label: "Preferência" }, { label: "Última compra" }, { label: "Sinal" }], rows)}
    </article>
    <div class="grid-3" style="margin-top:18px">
      ${[["Novas", "14 clientes", "Degustação guiada na primeira fornada."], ["Recorrentes", "33 clientes", "Lembrete de recompra com consentimento."], ["Em risco", "7 clientes", "Reativação com produto favorito, sem desconto automático."]].map(([t, n, d]) => `<article class="card panel"><h3>${t}</h3><p class="serif" style="font-size:2rem;margin:14px 0 6px">${n}</p><p class="muted">${d}</p></article>`).join("")}
    </div>`);
}

function deliveriesPage() {
  const neighborhoods = [
    ["Centro", "1,2 km", money(5), 18, money(90), status("Atendido", "green")],
    ["Jardim Europa", "2,8 km", money(8), 14, money(112), status("Atendido", "green")],
    ["Cidade Jardim", "3,4 km", money(9), 11, money(99), status("Atendido", "green")],
    ["Parque Novo Mundo", "5,1 km", money(12), 8, money(96), status("Pedido mínimo", "amber")],
    ["Distrito Industrial", "8,6 km", "—", 3, money(0), status("Fora da área", "red")]
  ];
  return copilotShell("entregas", "Entregas e região · Dados simulados", "Onde a doceria <em class=\"accent\">entrega</em>", "Área, taxa, rota e margem depois da entrega. O agente nunca promete entrega fora da área cadastrada; ele chama a dona.", `
    <div class="metrics">
      ${metric("Entregas no mês", "51", "47% dos pedidos")}
      ${metric("Receita de entrega", money(397), "Taxas simuladas")}
      ${metric("Taxa média", money(7.78), "Por entrega")}
      ${metric("Fora da área", "3", "Escalados para a dona")}
    </div>
    <div class="grid-2" style="margin-top:18px">
      <article class="card map-card" aria-label="Mapa estilizado de áreas atendidas">
        <span class="map-pin center" style="left:50%;top:52%">Ateliê</span>
        <span class="map-pin" style="left:39%;top:38%">Centro · ${money(5)}</span>
        <span class="map-pin" style="left:66%;top:34%">Jardim Europa · ${money(8)}</span>
        <span class="map-pin" style="left:68%;top:68%">Cidade Jardim · ${money(9)}</span>
        <span class="map-pin" style="left:28%;top:72%">Parque Novo Mundo · ${money(12)}</span>
      </article>
      <article class="card panel">
        <div class="panel-head"><div><h3>Rotas agrupadas</h3><p>Fornada de sexta simulada</p></div>${status("2 rotas", "terra")}</div>
        <div class="stack">
          <div class="alert-box green"><span>◎</span><div><strong>Rota Centro + Jardim Europa</strong><p>9 paradas agrupadas, saída após a aprovação da fornada.</p></div></div>
          <div class="alert-box"><span>◎</span><div><strong>Rota Cidade Jardim + Parque Novo Mundo</strong><p>7 paradas. Parque Novo Mundo só compensa com pedido mínimo ou rota cheia.</p></div></div>
          <div class="alert-box red"><span>!</span><div><strong>Fora da área</strong><p>Distrito Industrial não recebe promessa automática. O agente chama a dona.</p></div></div>
        </div>
      </article>
    </div>
    <article class="card panel" style="margin-top:18px">
      <div class="panel-head"><div><h3>Bairros atendidos</h3><p>Taxa, distância e receita de entrega simuladas</p></div></div>
      ${table([{ label: "Bairro" }, { label: "Distância", num: true }, { label: "Taxa", num: true }, { label: "Pedidos", num: true }, { label: "Receita de entrega", num: true }, { label: "Status" }], neighborhoods)}
    </article>`);
}

function financePage() {
  const r = D.resultado_mensal;
  const history = D.analitica.historico;
  const max = Math.max(...history.map((m) => m.faturamento));
  const costs = [["Ingredientes e embalagem", 1130.38], ["Tempo da dona", 425.33], ["Sobra e perda", 237.15], ["Entrega subsidiada", 148], ["Descontos", 96], ["Outros custos simulados", -481.15]];
  const productRows = [
    ["Kit 4 brownies", 25, money(1475), money(535), money(940), pct(63.7)],
    ["Brownie com Castanhas", 42, money(756), money(259.56), money(496.44), pct(65.7)],
    ["Brownie Intenso", 43, money(645), money(233.06), money(411.94), pct(63.9)],
    ["Degustação 1+1", 21, money(609), money(227.85), money(381.15), pct(62.6)],
    ["Geleia 150 ml", 17, money(476), money(189.55), money(286.45), pct(60.2)],
    ["Kit café", 11, money(429), money(174.35), money(254.65), pct(59.4)]
  ];
  return copilotShell("financeiro", "Financeiro · Janeiro de 2027", "O dinheiro da doceria, <em class=\"accent\">explicado</em>", "Faturamento não basta. Aqui a dona vê resultado, margem, custo, sobra e contribuição de cada produto, com dados simulados.", `
    <div class="metrics">
      ${metric("Faturamento", money(r.faturamento), "108 pedidos aprovados")}
      ${metric("Resultado operacional", money(r.resultado_operacional), "Após custos simulados")}
      ${metric("Margem", pct(r.margem_operacional * 100), "Meta de 65,0%")}
      ${metric("Custos totais", money(r.faturamento - r.resultado_operacional), "Inclui tempo valorizado")}
    </div>
    <div class="grid-2" style="margin-top:18px">
      <article class="card panel">
        <div class="panel-head"><div><h3>Histórico</h3><p>Faturamento simulado mês a mês</p></div></div>
        ${comboChart(history)}
      </article>
      <article class="card panel">
        <div class="panel-head"><div><h3>Para onde foi o dinheiro</h3><p>Composição simulada dos custos</p></div></div>
        ${costs.filter(([, v]) => v > 0).map(([label, value]) => `<div class="cost-row"><span>${label}</span><span class="progress"><i style="width:${Math.min(100, value / 1130.38 * 100)}%"></i></span><strong>${money(value)}</strong></div>`).join("")}
        <p class="note">A sobra entra como custo porque ingrediente, embalagem e tempo já foram gastos.</p>
      </article>
    </div>
    <article class="card panel" style="margin-top:18px">
      <div class="panel-head"><div><h3>Resultado por produto</h3><p>Unidades, faturamento, custo, contribuição e margem simulados</p></div></div>
      ${table([{ label: "Produto" }, { label: "Unidades", num: true }, { label: "Faturamento", num: true }, { label: "Custo", num: true }, { label: "Contribuição", num: true }, { label: "Margem", num: true }], productRows)}
    </article>
    <div class="grid-3" style="margin-top:18px">
      <article class="card panel"><h3>Resultado por canal</h3><div class="money-list" style="margin-top:14px"><li><span>WhatsApp</span><strong>68%</strong></li><li><span>Indicação</span><strong>21%</strong></li><li><span>Encomenda direta</span><strong>11%</strong></li></div></article>
      <article class="card panel"><h3>Leitura do mês</h3><p class="muted" style="margin-top:12px">Sexta concentrou 63,9% do faturamento. Kit 4 liderou a receita com 33,6%. A sobra de 90 brownies foi o principal vazamento.</p></article>
      <article class="card panel"><h3>Previsão simples</h3><p class="muted" style="margin-top:12px">Mantendo ticket de ${money(40.65)} e 8 fornadas, a meta de ${money(6000)} pede cerca de 148 pedidos no mês, acima da capacidade simulada de 128.</p></article>
    </div>`);
}

function opportunitiesPage() {
  const items = [
    ["Produção", "Vender a sobra antes de produzir", "A sobra simulada foi de 90 brownies e custou R$ 237,15 no mês.", "Até R$ 180/mês", "Alta", "Baixo", "Abrir reserva do excedente previsto antes da fornada de sexta."],
    ["Demanda", "Campanha para a fornada de terça", "Sexta concentra 63,9% do faturamento; terça tem capacidade ociosa.", "+12 pedidos/mês", "Média", "Médio", "Combo de terça com geleia para aquecer o dia fraco."],
    ["Entrega", "Pedido mínimo onde a entrega destrói a margem", "Região distante vazou R$ 148,00 simulados em entrega subsidiada.", "Proteger R$ 148/mês", "Alta", "Baixo", "Exigir pedido mínimo ou rota agrupada cheia."],
    ["Clientes", "Reativar clientes em risco", "7 clientes simuladas estão sem compra há mais de 21 dias.", "+8 pedidos/mês", "Média", "Baixo", "Mensagem com consentimento usando o produto favorito."],
    ["Compras", "Trocar a embalagem pelo fornecedor monitorado", "Custo entregue simulado cai de R$ 2,85 para R$ 2,40 por caixa.", "Economizar R$ 96/mês", "Alta", "Médio", "Comprar agora porque o estoque dura só 2 fornadas."],
    ["Preço", "Testar ajuste no Kit café", "Margem simulada de 59,4%, a menor do cardápio, ainda dentro da faixa de mercado.", "+R$ 44/mês", "Média", "Baixo", "Testar R$ 41,00 em uma fornada e medir conversão."],
    ["Produto", "Kit café para escritórios", "Clientes recorrentes compram para compartilhar; sexta é o dia forte.", "+6 kits/mês", "Média", "Médio", "Oferta de encomenda antecipada para pequenos grupos."],
    ["Sazonalidade", "Edição limitada mensal", "Produto novo com janela curta cria urgência sem virar cardápio permanente.", "+R$ 260/mês", "Média", "Médio", "Testar uma edição por mês com produção limitada."]
  ];
  return copilotShell("oportunidades", "Oportunidades · Dados simulados", "Onde dá para <em class=\"accent\">ganhar mais</em>", "Cada oportunidade tem evidência, impacto estimado, confiança, esforço e uma ação sugerida. A decisão final é sempre da dona.", `
    <div class="grid-2">${items.map(([cat, title, evidence, impact, confidence, effort, action]) => `<article class="card opportunity">
      <div>${status(cat, "terra")}</div><h3>${title}</h3><p><strong>Evidência:</strong> ${evidence}</p>
      <div class="opp-meta"><div><small>Impacto estimado</small><strong>${impact}</strong></div><div><small>Confiança</small><strong>${confidence}</strong></div><div><small>Esforço</small><strong>${effort}</strong></div></div>
      <p><strong>Ação sugerida:</strong> ${action}</p>
      <button class="btn btn-secondary btn-small" type="button" data-demo-action="Oportunidade registrada na demonstração. Na versão real, ela vira tarefa com prazo e indicador.">Registrar ação</button>
    </article>`).join("")}</div>
    <article class="card panel" style="margin-top:18px"><div class="panel-head"><div><h3>Priorização impacto × esforço</h3><p>Começar pelo que protege margem sem aumentar a fornada</p></div></div>
      <div class="alert-box green"><span>✦</span><div><strong>Primeiro: sobra, entrega e embalagem.</strong><p>São ações de baixo ou médio esforço que atacam vazamentos já medidos na simulação.</p></div></div>
    </article>`);
}

function intelligencePage() {
  const history = D.analitica.historico.slice(2);
  const pricing = D.analitica.precificacao.map((p) => {
    const margin = (1 - p.custo_total / p.preco_atual) * 100;
    const recommendation = p.produto === "Kit café" ? "Testar aumento" : margin >= 63 ? "Manter e proteger margem" : "Reposicionar";
    return [p.produto, money(p.preco_atual), `${money(p.mercado_min)} a ${money(p.mercado_max)}`, money(p.custo_total), pct(margin), status(recommendation, recommendation === "Manter e proteger margem" ? "green" : "amber")];
  });
  const suppliers = D.analitica.fornecedores.map((f) => {
    const delivered = f.preco_encontrado_unidade + f.frete_por_unidade;
    return [f.item, f.fornecedor, money(f.preco_atual_unidade), money(delivered), money(f.economia_mes) + "/mês", status(f.decisao, f.decisao === "Comprar agora" ? "green" : f.decisao === "Esperar" ? "gray" : "amber")];
  });
  const customers = D.analitica.clientes.map((c) => [`<strong>${c.nome}</strong>`, money(c.gasto), c.pedidos, money(c.ticket), c.sinal]);
  return copilotShell("inteligencia", "Inteligência · Dados simulados", "Análise que vira <em class=\"accent\">decisão</em>", "Meta, histórico, ganhos e perdas, precificação com mercado, fornecedores, clientes, plano de ação e ideias fora da caixa em uma leitura só.", `
  <div class="stack">
    <article class="card intel-block">
      ${eyebrow("01 · Meta do mês")}<h3>Quanto falta para bater a meta</h3><p>A meta não é só um número bonito: ela precisa caber na capacidade, no estoque e nas horas da dona.</p>
      <div class="goal-grid">
        <div class="goal-box"><span class="metric-label">Meta de faturamento</span><strong class="big">${money(6000)}</strong><div class="progress-row"><span>${money(4390)} realizados</span><strong>73% · faltam ${money(1610)}</strong></div><div class="progress"><i style="width:73%"></i></div><p class="muted small" style="margin-top:12px">No ticket de ${money(40.65)}, faltam cerca de 40 pedidos. A meta pede 148 pedidos no mês, acima da capacidade simulada de 128.</p></div>
        <div class="goal-box"><span class="metric-label">Meta de margem</span><strong class="big">65,0%</strong><div class="progress-row"><span>Atual: 64,6%</span><strong>faltam 0,4 ponto</strong></div><div class="progress sage"><i style="width:99.4%"></i></div><p class="muted small" style="margin-top:12px">Reduzir a sobra e proteger a entrega fecha a diferença sem depender só de reajuste.</p></div>
      </div>
    </article>

    <article class="card intel-block">
      ${eyebrow("02 · Histórico")}<h3>O mês dentro da tendência</h3><p>Seis meses simulados de faturamento e margem, com leitura curta de cada período.</p>
      ${comboChart(D.analitica.historico)}
      <div style="margin-top:24px">${table([{ label: "Mês" }, { label: "Faturamento", num: true }, { label: "Resultado", num: true }, { label: "Margem", num: true }, { label: "Leitura" }], history.map((m, i) => [m.mes, money(m.faturamento), money(m.resultado), pct(m.margem), ["Base ainda pequena, margem em construção.", "Mix melhorou com kits.", "Dezembro vendeu bem, mas a sobra pesou.", "Melhor margem da série, com sexta dominante."][i]]))}</div>
    </article>

    <article class="card intel-block">
      ${eyebrow("03 · Ganhos e perdas")}<h3>De onde veio e onde vazou</h3><p>Fechamento simulado para enxergar o resultado sem maquiagem.</p>
      <div class="split-list">
        <div><h3 style="font-size:1.35rem;margin-bottom:8px">Ganhos</h3><ul class="money-list">${D.analitica.ganhos_perdas.filter((i) => i.tipo === "ganho").map((i) => `<li><span>${i.rotulo}</span><strong class="positive">+ ${money(i.valor)}</strong></li>`).join("")}</ul></div>
        <div><h3 style="font-size:1.35rem;margin-bottom:8px">Perdas</h3><ul class="money-list">${D.analitica.ganhos_perdas.filter((i) => i.tipo === "perda").map((i) => `<li><span>${i.rotulo}</span><strong class="negative">− ${money(Math.abs(i.valor))}</strong></li>`).join("")}</ul></div>
      </div>
    </article>

    <article class="card intel-block">
      ${eyebrow("04 · Precificação com mercado")}<h3>Preço com custo, margem e mercado</h3><p>Faixas de mercado simuladas para demonstração. Na versão real, cada preço comparável guarda fonte e data da coleta.</p>
      <div style="margin-top:24px">${table([{ label: "Produto" }, { label: "Preço atual", num: true }, { label: "Faixa de mercado", num: true }, { label: "Custo total", num: true }, { label: "Margem", num: true }, { label: "Recomendação" }], pricing)}</div>
    </article>

    <article class="card intel-block">
      ${eyebrow("05 · Caçador de fornecedores")}<h3>Comprar melhor sem prender caixa</h3><p>Ofertas simuladas comparadas pelo custo entregue: preço, frete, quantidade mínima, estoque e validade. A dona aprova antes de comprar.</p>
      <div style="margin-top:24px">${table([{ label: "Item" }, { label: "Fornecedor monitorado" }, { label: "Custo hoje", num: true }, { label: "Custo entregue", num: true }, { label: "Economia", num: true }, { label: "Decisão" }], suppliers)}</div>
      <div class="stack" style="margin-top:18px">${D.analitica.fornecedores.map((f) => `<div class="alert-box ${f.decisao === "Comprar agora" ? "green" : ""}"><span>◇</span><div><strong>${f.item}</strong><p>${f.motivo} Estoque atual dura ${f.estoque_dura}; mínimo de ${f.minimo}.</p></div></div>`).join("")}</div>
    </article>

    <article class="card intel-block">
      ${eyebrow("06 · Clientes que mais compraram")}<h3>Relacionamento com sinal, não com chute</h3><p>Ranking simulado por gasto, pedidos, ticket e próxima ação.</p>
      <div style="margin-top:24px">${table([{ label: "Cliente" }, { label: "Gasto", num: true }, { label: "Pedidos", num: true }, { label: "Ticket", num: true }, { label: "Sinal" }], customers)}</div>
    </article>

    <article class="card intel-block">
      ${eyebrow("07 · Plano de ação")}<h3>Próximos 30, 60 e 90 dias</h3><p>Plano priorizado por impacto, esforço e risco, com indicador para saber se funcionou.</p>
      <div class="plan-grid">
        <div class="plan-card"><h3>30 dias</h3><ul><li>Vender sobra prevista com reserva.</li><li>Pedido mínimo na região cara.</li><li>Trocar embalagem pelo fornecedor monitorado.</li></ul></div>
        <div class="plan-card"><h3>60 dias</h3><ul><li>Combo de terça com geleia.</li><li>Reativar clientes em risco com consentimento.</li><li>Testar Kit café a ${money(41)}.</li></ul></div>
        <div class="plan-card"><h3>90 dias</h3><ul><li>Edição limitada mensal.</li><li>Kit café para escritórios.</li><li>Revisar meta com capacidade real.</li></ul></div>
      </div>
    </article>

    <article class="card intel-block">
      ${eyebrow("08 · Ideias fora da caixa")}<h3>Para sair do óbvio sem perder margem</h3><p>Ideias simuladas para testar em pequena escala, sempre medindo sobra, tempo e recompra.</p>
      <div class="idea-grid">${[["Clube de assinatura", "Kit mensal com sabor escolhido e janela de encomenda."], ["Brownie de colher", "Edição limitada para aproveitar sobra planejada."], ["Kit de aniversário", "Caixa presenteável com cartão e reserva antecipada."], ["Parceria com cafés", "Degustação guiada para clientes novas da região."], ["Degustação guiada", "1+1 com história dos sabores e foto real."], ["Edição limitada mensal", "Um sabor por mês, produção curta e urgência real."]].map(([t, d]) => `<article class="card idea-card"><h4>${t}</h4><p>${d}</p></article>`).join("")}</div>
    </article>
  </div>`);
}

function route() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const parts = hash.split("/").filter(Boolean);
  let html = "";
  let nav = "";
  if (parts.length === 0) { html = homePage(); }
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
  document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === nav));
  bindClient(); bindOrders(); bindCadastros(); bindDemoActions();
  window.scrollTo({ top: 0, behavior: "instant" });
}
window.addEventListener("hashchange", route);
route();
})();
