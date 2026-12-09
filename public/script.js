/* GERMAX - Script do site (dados dos seguros + loja, carrinho, formulário e WhatsApp) */

/* GERMAX - Dados do site (edite aqui os seguros, categorias e combos)
   Campos de cada seguro:
   n = nome | t = descrição curta | i = ícone (SVG) | who = para quem é | l = coberturas (a validar) */

// Lista de seguros
const P = [
  {
    "n": "Automóvel",
    "t": "Proteção para seu veículo e mais tranquilidade no dia a dia.",
    "i": "<circle cx=\"-22\" cy=\"22\" r=\"9\"/><circle cx=\"22\" cy=\"22\" r=\"9\"/><path d=\"M-40 22v-18l12-24h40l16 24v18M-30 -2h60\"/>",
    "who": "Quem usa o carro no trabalho, na família ou no deslocamento diário.",
    "l": [
      "Colisão e danos ao veículo",
      "Roubo e furto",
      "Assistência 24h e carro reserva",
      "Danos a terceiros"
    ]
  },
  {
    "n": "Motocicleta",
    "t": "Opções para quem precisa estar protegido em cada trajeto.",
    "i": "<circle cx=\"-30\" cy=\"22\" r=\"12\"/><circle cx=\"30\" cy=\"22\" r=\"12\"/><path d=\"M-30 22l14-30h22l24 30M-6 -8l8-14h14\"/>",
    "who": "Quem depende da moto para trabalhar ou se locomover.",
    "l": [
      "Roubo e furto",
      "Colisão e danos",
      "Assistência",
      "Responsabilidade civil"
    ]
  },
  {
    "n": "Vida",
    "t": "Cuidado para você e quem faz parte da sua história.",
    "i": "<path d=\"M0 34C-50 4-46 -30-24 -30c12 0 20 8 24 16 4-8 12-16 24-16 22 0 26 34-24 64Z\"/>",
    "who": "Quem quer amparar a família diante dos imprevistos.",
    "l": [
      "Morte natural ou acidental",
      "Invalidez",
      "Doenças graves",
      "Assistência funeral"
    ]
  },
  {
    "n": "Residencial",
    "t": "Proteção para sua casa, seu patrimônio e sua rotina.",
    "i": "<path d=\"M-42 4L0 -34 42 4M-30 -6V34h60V-6M-8 34V12h16v22\"/>",
    "who": "Proprietários e inquilinos que querem proteger o lar.",
    "l": [
      "Incêndio e fenômenos da natureza",
      "Roubo",
      "Danos elétricos",
      "Assistências domiciliares"
    ]
  },
  {
    "n": "Empresarial",
    "t": "Soluções para apoiar a continuidade do seu negócio.",
    "i": "<path d=\"M-36 34V-26h44V34M8 -6h28V34M-36 34h72M-24 -12h8M-24 4h8M-24 20h8\"/>",
    "who": "Comércios, serviços e empresas de qualquer porte.",
    "l": [
      "Incêndio e danos ao patrimônio",
      "Roubo de mercadorias",
      "Responsabilidade civil",
      "Lucros cessantes"
    ]
  },
  {
    "n": "Saúde",
    "t": "Alternativas para o cuidado com pessoas e equipes.",
    "i": "<path d=\"M-12 -34h24v22h22v24H12v22h-24V12h-22v-24h22z\"/>",
    "who": "Famílias, autônomos e empresas que cuidam de equipes.",
    "l": [
      "Planos individuais e familiares",
      "Planos empresariais",
      "Rede credenciada",
      "Orientação sobre carências"
    ]
  },
  {
    "n": "Rural / Agronegócio",
    "t": "Proteção alinhada à dinâmica do campo e da produção.",
    "i": "<path d=\"M0 34V-4M0 6C-22 6-26-10-26-24c18 0 26 8 26 30ZM0 -4C20 -4 26-18 26-32-14-32 0-14 0-4ZM-36 34h72\"/>",
    "who": "Produtores rurais, máquinas, benfeitorias e safra.",
    "l": [
      "Seguro agrícola",
      "Máquinas e equipamentos",
      "Benfeitorias",
      "Patrimônio rural"
    ]
  },
  {
    "n": "Outros",
    "t": "Avaliação de necessidades específicas e soluções sob medida.",
    "i": "<circle cx=\"-24\" cy=\"0\" r=\"6\"/><circle cx=\"0\" cy=\"0\" r=\"6\"/><circle cx=\"24\" cy=\"0\" r=\"6\"/>",
    "who": "Quem tem uma necessidade que não se encaixa nas demais.",
    "l": [
      "Equipamentos e viagens",
      "Responsabilidade civil",
      "Riscos específicos",
      "Consultoria sob medida"
    ]
  }
];

// Categorias de cada seguro (usadas nos filtros)
const CAT = {
  "Automóvel": [
    "Pessoas"
  ],
  "Motocicleta": [
    "Pessoas"
  ],
  "Vida": [
    "Pessoas"
  ],
  "Residencial": [
    "Patrimônio"
  ],
  "Empresarial": [
    "Negócios"
  ],
  "Saúde": [
    "Pessoas",
    "Negócios"
  ],
  "Rural / Agronegócio": [
    "Campo"
  ],
  "Outros": [
    "Pessoas",
    "Patrimônio",
    "Negócios",
    "Campo"
  ]
};

// Seguros com selo "Mais procurado"
const HOT = [
  "Automóvel",
  "Vida"
];

// Botões de filtro
const CATS = [
  "Todos",
  "Pessoas",
  "Patrimônio",
  "Negócios",
  "Campo"
];

// Combos de proteção
const COMBOS = [
  {
    "n": "Família protegida",
    "d": "Vida, residencial e automóvel para a rotina de casa.",
    "i": [
      "Vida",
      "Residencial",
      "Automóvel"
    ]
  },
  {
    "n": "Negócio em movimento",
    "d": "Empresarial, saúde e automóvel para empresa e equipe.",
    "i": [
      "Empresarial",
      "Saúde",
      "Automóvel"
    ]
  },
  {
    "n": "Campo seguro",
    "d": "Rural, motocicleta e residencial para quem vive da produção.",
    "i": [
      "Rural / Agronegócio",
      "Motocicleta",
      "Residencial"
    ]
  }
];

/* GERMAX - Lógica do site
   Depende de data.js (P, CAT, HOT, CATS, COMBOS). */

/* ===== 1. ATALHOS E ESTADO ===== */
const $ = (seletor) => document.querySelector(seletor);
const WHATSAPP = "https://wa.me/5566984261760?text=";

const grid = $("#grid");        // cartões de seguros
const detalhe = $("#detail");   // painel "Ver detalhes"
const icone = $("#ico");        // ícone dentro do escudo do hero
const escolhas = $(".pick");    // botões "o que proteger" do hero
const produto = $("#p");        // select do formulário

const cotacao = new Set();      // seguros adicionados ao carrinho
let categoria = "Todos";        // filtro ativo
let busca = "";                 // texto da busca

const iconeDe = (nome) => P.find((x) => x.n === nome).i;
const msgWhats = (texto) => WHATSAPP + encodeURIComponent(texto);

/* ===== 2. MONTAGEM INICIAL DA PÁGINA ===== */
P.forEach((x, k) => {
  escolhas.insertAdjacentHTML("beforeend",
    `<button type="button" aria-pressed="${k == 0}" data-k="${k}">${x.n.split(" /")[0]}</button>`);
  produto.add(new Option(x.n, x.n));
});

$("#chips").innerHTML = CATS.map((c) =>
  `<button class="chip" aria-pressed="${c == "Todos"}" data-c="${c}">${c}</button>`).join("");

$("#combos-g").innerHTML = COMBOS.map((c, k) => `
  <div class="combo">
    <div class="mini">${c.i.map((n) => `<svg viewBox="-50 -42 100 84" aria-hidden="true">${iconeDe(n)}</svg>`).join("")}</div>
    <h3>${c.n}</h3>
    <p>${c.d}</p>
    <button class="btn gold" data-combo="${k}">Adicionar à cotação</button>
  </div>`).join("");

/* ===== 3. HERO: escolher o que proteger ===== */
function definirHero(k) {
  const x = P[k];
  escolhas.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k == k));
  icone.style.opacity = 0;
  setTimeout(() => { icone.innerHTML = x.i; icone.style.opacity = 1; }, 180);
  $("#heroW").href = msgWhats("Olá, gostaria de uma cotação de seguro " + x.n + ".");
  produto.value = x.n;
}
escolhas.onclick = (e) => {
  const b = e.target.closest("button");
  if (b) definirHero(b.dataset.k);
};

/* ===== 4. LOJA: cartões, busca e filtros ===== */
function desenharGrid() {
  const lista = P.filter((x) =>
    (categoria == "Todos" || CAT[x.n].includes(categoria)) &&
    (x.n + x.t).toLowerCase().includes(busca));

  grid.innerHTML = lista.length
    ? lista.map((x) => {
        const k = P.indexOf(x), ativo = cotacao.has(x.n);
        return `
        <div class="card" data-k="${k}">
          ${HOT.includes(x.n) ? '<span class="badge">Mais procurado</span>' : ""}
          <svg viewBox="-50 -42 100 84" aria-hidden="true">${x.i}</svg>
          <h3>${x.n}</h3>
          <p>${x.t}</p>
          <div class="row">
            <button class="lnk" data-more="${k}">Ver detalhes</button>
            <button class="add" data-add="${x.n}" aria-pressed="${ativo}">${ativo ? "✓ Na cotação" : "+ Adicionar à cotação"}</button>
          </div>
        </div>`;
      }).join("")
    : '<p class="empty">Nenhum seguro encontrado. Tente outra busca ou fale com a gente: podemos avaliar sob medida.</p>';
}

$("#chips").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  categoria = b.dataset.c;
  $("#chips").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  desenharGrid();
};
$("#q").oninput = (e) => { busca = e.target.value.toLowerCase().trim(); desenharGrid(); };

grid.onclick = (e) => {
  const add = e.target.closest("[data-add]");
  const mais = e.target.closest("[data-more]");
  if (add) {
    const nome = add.dataset.add;
    cotacao.has(nome) ? cotacao.delete(nome) : cotacao.add(nome);
    desenharCarrinho();
  }
  if (mais) abrirDetalhe(P[mais.dataset.more]);
};

function abrirDetalhe(x) {
  detalhe.innerHTML = `
    <div>
      <h3>${x.n}</h3>
      <p><b>Para quem é:</b> ${x.who}</p>
      <a class="btn gold" href="#cotacao" data-q="${x.n}">Quero cotar ${x.n}</a>
    </div>
    <div>
      <b>Possibilidades de cobertura (a validar)</b>
      <ul>${x.l.map((l) => "<li>" + l + "</li>").join("")}</ul>
    </div>`;
  detalhe.classList.add("on");
  detalhe.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
detalhe.onclick = (e) => {
  const a = e.target.closest("[data-q]");
  if (a) produto.value = a.dataset.q;
};

/* ===== 5. CARRINHO "MINHA COTAÇÃO" ===== */
function desenharCarrinho() {
  const lista = [...cotacao];
  $("#cc").textContent = lista.length;
  $("#cl").innerHTML = lista.length
    ? lista.map((n) => `<li>${n}<button data-rm="${n}" aria-label="Remover ${n}">Remover</button></li>`).join("")
    : '<li class="vz">Nenhum seguro escolhido ainda.</li>';
  $("#cw").href = msgWhats("Olá, gostaria de uma cotação de seguro" + (lista.length ? ": " + lista.join(", ") + "." : "."));
  desenharGrid();
}
$("#cb").onclick = () => $("#cart").classList.add("on");
$("#cx").onclick = () => $("#cart").classList.remove("on");
$("#cl").onclick = (e) => {
  const b = e.target.closest("[data-rm]");
  if (b) { cotacao.delete(b.dataset.rm); desenharCarrinho(); }
};
addEventListener("keydown", (e) => { if (e.key === "Escape") $("#cart").classList.remove("on"); });

/* ===== 6. COMBOS ===== */
$("#combos-g").onclick = (e) => {
  const b = e.target.closest("[data-combo]");
  if (!b) return;
  COMBOS[b.dataset.combo].i.forEach((n) => cotacao.add(n));
  desenharCarrinho();
  $("#cart").classList.add("on");
};

/* ===== 7. FORMULÁRIO DE COTAÇÃO -> WHATSAPP ===== */
$("#f").onsubmit = (e) => {
  e.preventDefault();
  const texto = [
    "Olá, gostaria de uma cotação de seguro.",
    "Produto: " + produto.value + (cotacao.size ? "\nMinha cotação: " + [...cotacao].join(", ") : ""),
    "Nome: " + $("#n").value,
    "WhatsApp: " + $("#w").value,
    "E-mail: " + ($("#e").value || "-"),
    "Cidade/UF: " + $("#c").value,
    "Mensagem: " + ($("#m").value || "-"),
  ].join("\n");
  $("#msg").textContent = "Abrindo o WhatsApp com sua solicitação…";
  window.open(msgWhats(texto), "_blank", "noopener");
  // Salva o pedido no painel da GERMAX (se o servidor estiver no ar)
  fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nome: $("#n").value, whatsapp: $("#w").value, email: $("#e").value,
      produto: produto.value, cidade: $("#c").value, mensagem: $("#m").value,
      interesses: [...cotacao].join(", "), consentimento: true,
    }),
  }).catch(() => {});
};

/* ===== 8. INICIALIZAÇÃO ===== */
definirHero(0);
desenharCarrinho();

