// GERMAX - Camada de banco de dados
// Usa PostgreSQL quando DATABASE_URL existe (produção). Caso contrário, grava em dados/leads.json (testes locais).
const fs = require("fs");
const path = require("path");

const usaPg = !!process.env.DATABASE_URL;
let pool = null;
const ARQUIVO = path.join(__dirname, "dados", "leads.json");

const STATUS = ["novo", "em atendimento", "cotado", "fechado", "perdido"];

/* ---------- JSON local (testes) ---------- */
const lerJson = () => (fs.existsSync(ARQUIVO) ? JSON.parse(fs.readFileSync(ARQUIVO, "utf8")) : []);
const gravarJson = (lista) => {
  fs.mkdirSync(path.dirname(ARQUIVO), { recursive: true });
  fs.writeFileSync(ARQUIVO, JSON.stringify(lista, null, 2));
};

/* ---------- Início ---------- */
async function iniciar() {
  if (!usaPg) {
    console.log("Banco: arquivo local dados/leads.json (use DATABASE_URL em produção)");
    return;
  }
  const { Pool } = require("pg");
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.PG_SSL === "false" ? false : { rejectUnauthorized: false },
  });
  await pool.query(`
    CREATE TABLE IF NOT EXISTS leads (
      id SERIAL PRIMARY KEY,
      criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      nome TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      email TEXT,
      produto TEXT,
      cidade TEXT,
      mensagem TEXT,
      interesses TEXT,
      consentimento BOOLEAN NOT NULL DEFAULT FALSE,
      status TEXT NOT NULL DEFAULT 'novo'
    )`);
  console.log("Banco: PostgreSQL conectado");
}

/* ---------- Operações ---------- */
async function criarLead(l) {
  if (!usaPg) {
    const lista = lerJson();
    const novo = { id: (lista.at(-1)?.id || 0) + 1, criado_em: new Date().toISOString(), status: "novo", ...l };
    lista.push(novo);
    gravarJson(lista);
    return novo;
  }
  const r = await pool.query(
    `INSERT INTO leads (nome, whatsapp, email, produto, cidade, mensagem, interesses, consentimento)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [l.nome, l.whatsapp, l.email, l.produto, l.cidade, l.mensagem, l.interesses, l.consentimento]
  );
  return r.rows[0];
}

async function listarLeads({ status, busca } = {}) {
  let lista;
  if (!usaPg) lista = lerJson().reverse();
  else lista = (await pool.query("SELECT * FROM leads ORDER BY criado_em DESC LIMIT 1000")).rows;
  if (status) lista = lista.filter((x) => x.status === status);
  if (busca) {
    const t = busca.toLowerCase();
    lista = lista.filter((x) => [x.nome, x.whatsapp, x.email, x.produto, x.cidade].join(" ").toLowerCase().includes(t));
  }
  return lista;
}

async function atualizarStatus(id, status) {
  if (!STATUS.includes(status)) return null;
  if (!usaPg) {
    const lista = lerJson();
    const item = lista.find((x) => x.id === id);
    if (!item) return null;
    item.status = status;
    gravarJson(lista);
    return item;
  }
  const r = await pool.query("UPDATE leads SET status=$2 WHERE id=$1 RETURNING *", [id, status]);
  return r.rows[0] || null;
}

async function excluirLead(id) {
  if (!usaPg) {
    const lista = lerJson();
    const resto = lista.filter((x) => x.id !== id);
    gravarJson(resto);
    return resto.length !== lista.length;
  }
  return (await pool.query("DELETE FROM leads WHERE id=$1", [id])).rowCount > 0;
}

module.exports = { iniciar, criarLead, listarLeads, atualizarStatus, excluirLead, STATUS };
