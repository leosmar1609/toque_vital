# Toque Vital — protótipo com servidor local

Site de agendamento para uma massoterapeuta (dados fictícios), feito em **React + Tailwind CSS**.
Pensado primeiro para o **celular**: a cliente manda mensagem no WhatsApp, recebe o link
de agendamento na resposta automática e agenda por ele.

Tem um **servidor local simples** (Node + Express) com um **banco SQLite em arquivo**.
As contas, os agendamentos e os avisos ficam gravados nesse banco. Por isso a cliente vê os
agendamentos dela de qualquer aparelho, e o painel da profissional recebe os agendamentos novos.
A cada novo agendamento, a profissional recebe um **aviso de verdade no WhatsApp** pelo CallMeBot
(veja abaixo). A resposta automática com o link ainda é só uma simulação no painel.

Requisito: **Node 22.15 ou mais novo** (usa o SQLite que já vem no Node e a opção `--use-system-ca`).

## Avisos no WhatsApp (CallMeBot)

O CallMeBot é gratuito para uso pessoal e só envia mensagens para o número que ativou a chave.
Serve para avisar a própria profissional. O número de teste já vem configurado como (11) 99460-8491.

1. No celular que vai receber os avisos, salve o contato **+34 663 59 48 46**.
2. Mande para ele no WhatsApp: `I allow callmebot to send me messages`
3. Ele responde com a **APIKEY**. Em **Painel → WhatsApp**, cole a chave e toque em **Enviar mensagem de teste**.
4. Pronto: cada novo agendamento manda cliente, serviço, dia, horário e onde incomoda.
   A entrega pode atrasar alguns minutos, e envios seguidos chegam juntos numa mensagem só.
   Chamadas demais em pouco tempo são bloqueadas por um tempo ("Too many requests").

Para trocar de número (ex.: para o da profissional), mude o número no painel e repita a ativação com o
celular novo, porque a chave vale só para o número que a pediu. Também dá para passar a chave pela
variável `CALLMEBOT_APIKEY`. O resultado de cada envio aparece no terminal do servidor e no painel.

O servidor roda com `--use-system-ca` para confiar nos certificados do Windows. Sem isso, em redes com
proxy corporativo, o envio falha com "self-signed certificate in certificate chain".

## Como rodar

- **Windows:** dê dois cliques em `Iniciar Toque Vital.bat`.
- **Terminal:** `npm install` (só na primeira vez) e depois `npm run dev`.
  Isso sobe a API em `http://localhost:3333` e o site em `http://localhost:5173`.
- **Versão "de produção" local:** `npm start` gera o build e serve tudo em `http://localhost:3333`.

### Testar no celular

Deixe o celular no mesmo Wi-Fi do computador e abra o endereço **Network** que o terminal mostra,
por exemplo `http://192.168.0.10:5173/#/agendar`. Se não abrir, libere o Node no firewall do Windows.

## Publicar no Netlify

O site (React) vira páginas estáticas e a API roda como função do Netlify (`netlify/functions/api.mjs`,
que usa as mesmas rotas de `server/app.js`). A configuração está em `netlify.toml`.
No Netlify o SQLite não funciona: é preciso um banco MySQL online (ex.: TiDB Cloud ou Hostinger).

1. Suba o projeto para o GitHub.
2. No Netlify: **Add new site → Import an existing project → GitHub** e escolha o repositório.
   O build (`npm run build`), a pasta (`dist`) e as funções já vêm do `netlify.toml`.
3. Em **Site configuration → Environment variables**, crie `DATABASE_URL` (e `DATABASE_SSL=1` no TiDB).
   Opcional: `CALLMEBOT_APIKEY`.
4. **Deploys → Trigger deploy**. Cada `git push` publica de novo sozinho.

O painel busca novidades a cada 15 s (e na hora em que a aba volta a ficar visível), para não gastar
demais as chamadas de função do plano gratuito.

## Banco de dados

Por padrão o banco é um **SQLite em arquivo** (`data/toquevital.db`), sem instalar nada.
O servidor fala com o banco por uma camada própria (`server/db.js`), então dá para trocar por
**MySQL / MariaDB** (Hostinger, TiDB e outros compatíveis) sem mudar nenhuma rota.

- O arquivo fica em `data/toquevital.db`. Na primeira execução ele é criado com dados de exemplo.
- `npm run db:reset` apaga tudo e volta para os dados de exemplo. Também dá para fazer isso no
  painel: **Meu perfil → Restaurar dados de demonstração**.
- Tabelas: `users` (clientes e profissionais), `sessions`, `appointments`, `notifications` e `settings`.
- As senhas são gravadas com hash (scrypt). O login usa um token salvo no navegador.

### Trocar para MySQL (ex.: Hostinger)

1. Crie o banco MySQL no painel da hospedagem (na Hostinger: **hPanel → Bancos de dados → MySQL**) e anote host, usuário, senha e nome do banco.
   Se o servidor Node não roda na mesma hospedagem, libere o acesso remoto (na Hostinger: **MySQL remoto**).
2. Na pasta do projeto: `npm install mysql2`
3. Copie `.env.example` para `.env` e preencha:
   ```
   DATABASE_URL=mysql://usuario:senha@host:3306/nome_do_banco
   ```
   No TiDB Cloud (ou outro banco gerenciado que exige conexão segura), adicione também `DATABASE_SSL=1`.
4. Rode `npm run dev` (ou `npm start`). As tabelas são criadas sozinhas e o banco vazio recebe os dados de exemplo.
   Se preferir criar as tabelas na mão, importe `server/db/schema.mysql.sql` pelo phpMyAdmin.

Para voltar ao SQLite, deixe `DATABASE_URL` vazio. Os dados não são copiados de um banco para o outro.

Onde fica cada coisa: `server/db.js` escolhe o banco e cria os dados de exemplo; `server/db/sqlite.js` e
`server/db/mysql.js` são os dois drivers; `server/db/schema.*.sql` são as tabelas (mantenha as duas iguais).
Ao escrever SQL novo, use parâmetros `?` e coloque as colunas `key` e `read` entre crases, porque são palavras
reservadas no MySQL.

## Contas de exemplo (senha 123456)

| Quem | E-mail |
| --- | --- |
| Profissional | helena@toquevital.com.br |
| Cliente | mariana@email.com |
| Outras clientes da agenda | primeironome@email.com (ex.: `rafael@email.com`, `camila@email.com`) |

## Roteiro de demonstração

1. No computador: `#/entrar` → **Entrar como profissional**.
2. No celular (ou em outra janela anônima): abra `#/agendar`. Escolha a massagem,
   **toque no corpo onde incomoda**, escolha dia e horário e, no último passo,
   **crie a conta** (ou entre). O agendamento só é enviado com a conta.
3. Em até ~5 s o painel mostra o novo agendamento e o aviso "Novo agendamento no WhatsApp".
4. A cliente vê os horários dela em **Minha conta** (de qualquer aparelho, entrando com e-mail e senha)
   e pode cancelar. A profissional confirma, conclui ou cancela pela ficha.

## API (resumo)

| Método e rota | Quem pode | O que faz |
| --- | --- | --- |
| `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/me` | todos | conta e sessão |
| `GET /api/site`, `GET /api/booked` | todos | perfil público e horários ocupados |
| `GET /api/appointments` | logado | profissional vê todos; cliente vê os seus |
| `POST /api/appointments` | cliente | cria um agendamento (recusa horário ocupado com 409) |
| `PATCH /api/appointments/:id` | logado | profissional muda o status; cliente só cancela os seus |
| `GET /api/notifications`, `POST /api/notifications/read` | profissional | avisos de novos agendamentos |
| `GET/PUT /api/settings`, `PUT /api/profile`, `POST /api/demo/reset` | profissional | resposta automática, número e chave do WhatsApp, perfil e reset |
| `POST /api/whatsapp/test` | profissional | envia uma mensagem de teste no WhatsApp |

## Limitações (é um protótipo)

- **Qualquer pessoa pode se cadastrar como profissional** e ver todos os agendamentos.
  Num sistema de verdade, esse cadastro precisa de convite ou aprovação.
- Os avisos usam o CallMeBot (gratuito, uso pessoal, sem garantia de entrega). A resposta automática
  para as clientes ainda é simulada. Para os dois em produção, o próximo passo seria
  integrar a API oficial do WhatsApp (ou um provedor como Twilio/Z-API).
- Roda só localmente. Não há recuperação de senha nem HTTPS.

## Onde mudar os textos

Os dados da profissional, os cursos, os serviços, os preços, os horários e os depoimentos ficam em `src/data/mock.js`.
As fotos ficam em `public/img/` (banco de imagens gratuito Unsplash).
O servidor fica em `server/` (`app.js` são as rotas; `index.js` liga o servidor no computador; `db.js` são o banco e os dados iniciais).
