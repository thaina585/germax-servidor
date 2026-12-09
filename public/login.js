// GERMAX - Login do painel
const formLogin = document.getElementById("formLogin");
const erroLogin = document.getElementById("erroLogin");

formLogin.addEventListener("submit", async (e) => {
  e.preventDefault();
  erroLogin.textContent = "";
  try {
    const r = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usuario: document.getElementById("usuario").value,
        senha: document.getElementById("senha").value,
      }),
    });
    const dados = await r.json();
    if (!r.ok) throw new Error(dados.erro || "Não foi possível entrar.");
    document.getElementById("senha").value = "";
    window.mostrarPainel(); // definida em painel.js
  } catch (err) {
    erroLogin.textContent = err.message;
  }
});
