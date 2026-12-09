# GERMAX - Site com painel de pedidos

Site institucional da GERMAX com formulário de cotação (WhatsApp + banco de dados) e painel administrativo protegido por login.

## Estrutura

```
public/
  index.html     Estrutura e textos do site
  script.js      Dados dos seguros, loja, carrinho, formulário e WhatsApp
  painel.html    Tela de login + painel de pedidos
  login.js       Login do painel
  painel.js      Lista, filtros, status, exclusão e exportação dos pedidos
  style.css      Estilos do site e do painel
  img/           Logo e ícone
banco.js         Banco de dados (PostgreSQL ou arquivo local para testes)
index.js         Servidor Express, rotas e segurança
render.yaml      Publicação automática no Render
.env.example     Modelo das variáveis de ambiente
```

## Rodar no computador

1. Instale o Node.js 18 ou mais novo.
2. `npm install`
3. Copie `.env.example` para `.env` e troque `ADMIN_SENHA` e `SEGREDO`.
4. `npm start` e abra http://localhost:3000
5. Painel: http://localhost:3000/painel.html

Sem `DATABASE_URL`, os pedidos ficam em `dados/leads.json` (apenas para testes).

## Publicar no Render

1. Envie esta pasta para um repositório no GitHub (o `.env` não vai junto, está no `.gitignore`).
2. No Render: **New > Blueprint** e escolha o repositório. Ele lê o `render.yaml`, cria o site e um banco PostgreSQL.
3. Quando o Render pedir, digite a `ADMIN_SENHA`.
4. O painel fica em `https://SEU-SITE.onrender.com/painel.html`.

Observação: o plano gratuito do Render dorme após um tempo sem acessos, e o banco gratuito expira depois de algum tempo. Para uso real, considere um plano pago.

## Segurança já incluída

- Senha só no servidor (variável de ambiente), comparação segura e limite de tentativas.
- Cookie de sessão HttpOnly, SameSite e Secure em produção; expira em 8 horas.
- Validação e limite de tamanho dos dados; limite de envios por IP.
- Painel monta a tela com `textContent` (sem injeção de HTML); CSV protegido contra fórmulas.
- Consentimento (LGPD) é exigido e registrado em cada pedido.

## Pendências antes de ir ao ar

- Número SUSEP e denominação oficial (Administradora ou Corretora) no rodapé.
- Política de Privacidade, Cookies e LGPD (os links do rodapé ainda estão vazios).
- Definir por quanto tempo guardar os pedidos e quem pode acessá-los.
