// GERMAX - Painel de pedidos de cotação
const $ = (id) => document.getElementById(id);
const telaLogin = $("telaLogin"), telaPainel = $("telaPainel");
let lista = [], statusPossiveis = [];

/* ---------- Telas ---------- */
function mostrarLogin() { telaPainel.hidden = true; telaLogin.hidden = false; }
window.mostrarPainel = async function () {
  telaLogin.hidden = true; telaPainel.hidden = false;
  await carregar();
};

/* ---------- Dados ---------- */
async function api(url, opcoes) {
  const r = await fetch(url, opcoes);
  if (r.status === 401) { mostrarLogin(); throw new Error("Sessão expirada"); }
  return r.json();
}
async function carregar() {
  const p = new URLSearchParams();
  if ($("busca").value.trim()) p.set("busca", $("busca").value.trim());
  if ($("filtroStatus").value) p.set("status", $("filtroStatus").value);
  const d = await api("/api/leads?" + p);
  lista = d.leads;
  if (!statusPossiveis.length) {
    statusPossiveis = d.status;
    d.status.forEach((s) => $("filtroStatus").add(new Option(s, s)));
  }
  desenhar();
}

/* ---------- Desenho (usa textContent: sem risco de injeção de HTML) ---------- */
function celula(tr, texto) { const td = tr.insertCell(); td.textContent = texto; return td; }

function desenhar() {
  const contagem = (s) => lista.filter((x) => x.status === s).length;
  $("resumo").replaceChildren(...[["Total", lista.length], ["Novos", contagem("novo")], ["Em atendimento", contagem("em atendimento")], ["Fechados", contagem("fechado")]].map(([t, n]) => {
    const d = document.createElement("div"), b = document.createElement("b");
    b.textContent = n; d.append(b, t); return d;
  }));

  const corpo = $("linhas");
  corpo.replaceChildren();
  if (!lista.length) {
    const td = corpo.insertRow().insertCell(); td.colSpan = 7; td.className = "vazio"; td.textContent = "Nenhum pedido ainda.";
    return;
  }
  lista.forEach((l) => {
    const tr = corpo.insertRow();
    celula(tr, new Date(l.criado_em).toLocaleString("pt-BR"));
    celula(tr, l.nome);

    const contato = celula(tr, "");
    const fone = String(l.whatsapp).replace(/\D/g, "");
    const a = document.createElement("a");
    a.href = "https://wa.me/" + (fone.length <= 11 ? "55" + fone : fone);
    a.target = "_blank"; a.rel = "noopener"; a.textContent = l.whatsapp;
    contato.append(a);
    if (l.email) contato.append(document.createElement("br"), l.email);

    celula(tr, [l.produto, l.interesses].filter(Boolean).join(" | ") + (l.cidade ? " (" + l.cidade + ")" : ""));
    celula(tr, l.mensagem || "-");

    const sel = document.createElement("select");
    sel.setAttribute("aria-label", "Status de " + l.nome);
    statusPossiveis.forEach((s) => sel.add(new Option(s, s, false, s === l.status)));
    sel.onchange = async () => { await api("/api/leads/" + l.id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: sel.value }) }); carregar(); };
    tr.insertCell().append(sel);

    const del = document.createElement("button");
    del.className = "acao del"; del.textContent = "Excluir";
    del.onclick = async () => { if (confirm("Excluir o pedido de " + l.nome + "?")) { await api("/api/leads/" + l.id, { method: "DELETE" }); carregar(); } };
    tr.insertCell().append(del);
  });
}

/* ---------- Eventos ---------- */
let espera;
$("busca").oninput = () => { clearTimeout(espera); espera = setTimeout(carregar, 300); };
$("filtroStatus").onchange = carregar;
$("sair").onclick = async () => { await fetch("/api/logout", { method: "POST" }); mostrarLogin(); };

/* ---------- Início ---------- */
fetch("/api/sessao").then((r) => r.json()).then((s) => (s.logado ? window.mostrarPainel() : mostrarLogin())).catch(mostrarLogin);
