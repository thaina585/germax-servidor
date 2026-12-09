// GERMAX - Servidor (Express)
// Serve o site (public/), recebe pedidos de cotação e protege o painel com login.
require("dotenv").config();
const crypto = require("crypto");
const path = require("path");
const express = require("express");
const banco = require("./banco");

const PORTA = process.env.PORT || 3000;
const PRODUCAO = process.env.NODE_ENV === "production";
const USUARIO = process.env.ADMIN_USUARIO || "admin";
const SENHA = process.env.ADMIN_SENHA;
let SEGREDO = process.env.SEGREDO;

if (!SENHA) console.warn("AVISO: defina ADMIN_SENHA no .env, senão o painel ficará bloqueado.");
if (!SEGREDO || SEGREDO.length < 32) {
  SEGREDO = crypto.randomBytes(32).toString("hex");
  console.warn("AVISO: SEGREDO ausente ou curto. Usando um temporário (o login cai a cada reinício).");
}

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(express.json({ limit: "20kb" }));

/* ---------- Cabeçalhos de segurança ---------- */
app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Content-Security-Policy":
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
      "font-src https://fonts.gstatic.com; img-src 'self' data:; frame-src https://maps.google.com https://www.google.com; " +
      "connect-src 'self'; base-uri 'self'; form-action 'self'",
  });
  if (PRODUCAO && req.protocol !== "https") return res.redirect(301, "https://" + req.headers.host + req.originalUrl);
  next();
});

/* ---------- Limite de tentativas (em memória) ---------- */
const tentativas = new Map();
function limitar(nome, max, janelaMs) {
  return (req, res, next) => {
    const chave = nome + ":" + req.ip, agora = Date.now();
    const lista = (tentativas.get(chave) || []).filter((t) => agora - t < janelaMs);
    if (lista.length >= max) return res.status(429).json({ erro: "Muitas tentativas. Aguarde um pouco." });
    lista.push(agora);
    tentativas.set(chave, lista);
    next();
  };
}

/* ---------- Sessão: token assinado em cookie HttpOnly ---------- */
const b64 = (s) => Buffer.from(s).toString("base64url");
const assinar = (dados) => {
  const corpo = b64(JSON.stringify(dados));
  return corpo + "." + crypto.createHmac("sha256", SEGREDO).update(corpo).digest("base64url");
};
function verificar(token) {
  if (!token || !token.includes(".")) return null;
  const [corpo, assinatura] = token.split(".");
  const esperada = crypto.createHmac("sha256", SEGREDO).update(corpo).digest("base64url");
  const a = Buffer.from(assinatura), b = Buffer.from(esperada);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const dados = JSON.parse(Buffer.from(corpo, "base64url").toString());
  return dados.exp > Date.now() ? dados : null;
}
const lerCookie = (req, nome) =>
  (req.headers.cookie || "").split(";").map((c) => c.trim().split("=")).find(([k]) => k === nome)?.[1];

const hash = (s) => crypto.createHash("sha256").update(String(s)).digest();
const igual = (a, b) => crypto.timingSafeEqual(hash(a), hash(b));

function exigirLogin(req, res, next) {
  if (verificar(lerCookie(req, "sessao"))) return next();
  res.status(401).json({ erro: "Não autorizado" });
}

/* ---------- Rotas públicas ---------- */
app.get("/saude", (req, res) => res.json({ ok: true }));

app.post("/api/leads", limitar("lead", 10, 60 * 60 * 1000), async (req, res) => {
  const limpar = (v, n) => String(v ?? "").trim().slice(0, n);
  const l = {
    nome: limpar(req.body.nome, 120),
    whatsapp: limpar(req.body.whatsapp, 30),
    email: limpar(req.body.email, 160),
    produto: limpar(req.body.produto, 80),
    cidade: limpar(req.body.cidade, 80),
    mensagem: limpar(req.body.mensagem, 1000),
    interesses: limpar(req.body.interesses, 300),
    consentimento: req.body.consentimento === true,
  };
  if (!l.nome || l.whatsapp.replace(/\D/g, "").length < 10) return res.status(400).json({ erro: "Nome e WhatsApp válidos são obrigatórios." });
  if (!l.consentimento) return res.status(400).json({ erro: "É necessário aceitar o contato." });
  try {
    await banco.criarLead(l);
    res.status(201).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Não foi possível salvar agora." });
  }
});

/* ---------- Login ---------- */
app.post("/api/login", limitar("login", 5, 15 * 60 * 1000), (req, res) => {
  const { usuario, senha } = req.body || {};
  if (!SENHA || !igual(usuario, USUARIO) || !igual(senha, SENHA)) return res.status(401).json({ erro: "Usuário ou senha inválidos." });
  const token = assinar({ u: USUARIO, exp: Date.now() + 8 * 60 * 60 * 1000 });
  res.cookie("sessao", token, { httpOnly: true, sameSite: "strict", secure: PRODUCAO, maxAge: 8 * 60 * 60 * 1000 });
  res.json({ ok: true });
});
app.post("/api/logout", (req, res) => { res.clearCookie("sessao"); res.json({ ok: true }); });
app.get("/api/sessao", (req, res) => res.json({ logado: !!verificar(lerCookie(req, "sessao")) }));

/* ---------- Rotas do painel (protegidas) ---------- */
app.get("/api/leads", exigirLogin, async (req, res) => {
  res.json({ leads: await banco.listarLeads({ status: req.query.status, busca: req.query.busca }), status: banco.STATUS });
});
app.patch("/api/leads/:id", exigirLogin, async (req, res) => {
  const item = await banco.atualizarStatus(Number(req.params.id), req.body?.status);
  item ? res.json(item) : res.status(400).json({ erro: "Dados inválidos" });
});
app.delete("/api/leads/:id", exigirLogin, async (req, res) => {
  (await banco.excluirLead(Number(req.params.id))) ? res.json({ ok: true }) : res.status(404).json({ erro: "Não encontrado" });
});
app.get("/api/leads.csv", exigirLogin, async (req, res) => {
  const lista = await banco.listarLeads();
  const col = ["id", "criado_em", "nome", "whatsapp", "email", "produto", "interesses", "cidade", "mensagem", "status"];
  const cel = (v) => { let t = String(v ?? ""); if (/^[=+\-@]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
  res.set({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=leads-germax.csv" });
  res.send("\ufeff" + [col.join(";"), ...lista.map((l) => col.map((c) => cel(l[c])).join(";"))].join("\n"));
});

/* ---------- Site estático ---------- */
app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

banco.iniciar()
  .then(() => app.listen(PORTA, () => console.log("GERMAX no ar: http://localhost:" + PORTA)))
  .catch((e) => { console.error("Falha ao iniciar:", e.message); process.exit(1); });
