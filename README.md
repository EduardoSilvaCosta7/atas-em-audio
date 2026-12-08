# Atas em Áudio

## Sobre o projeto

API em Node.js com `http` nativo e MySQL para cadastrar reuniões e guardar gravações. O tema ilustra uma relação 1:N porque uma reunião pode ter vários trechos de áudio.

## Como rodar

1. Com Node.js 22+ e MySQL 8.0, rode `npm install`.
2. Em um banco de exercícios, execute `database/schema.sql` e depois `database/seed.sql` no Workbench ou no terminal do MySQL. Crie o usuário usado no `.env.example`:

   ```sql
   CREATE USER 'meeting_app'@'127.0.0.1' IDENTIFIED BY 'troque-por-uma-senha-local';
   GRANT SELECT, INSERT, UPDATE, DELETE ON meeting_audio.* TO 'meeting_app'@'127.0.0.1';
   ```

3. Copie `.env.example` para `.env`, preencha `DB_PASSWORD` e confira a porta do MySQL.
4. Rode `npm run test:db` e depois `npm start`. A API abre em `http://127.0.0.1:3000`.

## Banco de dados

Um usuário pode ter várias reuniões e sessões. Cada reunião pode ter várias gravações. O MySQL guarda os bytes do áudio em `LONGBLOB`.

![MER conceitual](docs/diagrams/mer.svg)

![DER do MySQL](docs/diagrams/der.svg)

O DER usa os metadados do MySQL. Para gerar o EER no Workbench, abra **Database → Reverse Engineer** e selecione `meeting_audio`.

## Arquitetura

A API usa MVC adaptado. A resposta JSON fica no controlador e as consultas ficam no modelo. Os modelos usam `mysql2` e passam os valores do cliente com `?`.

```text
src/
  server.js      inicia a API e trata erros
  routes.js         escolhe o controlador
  db.js         configura a conexão MySQL
  http.js          lê, valida e envia JSON
  controllers/   regras e respostas da API
  models/         consultas SQL
database/         schema e dados de exemplo
docs/             diagramas, ADOs e collection
```

## Endpoints

Use `Content-Type: application/json` para enviar JSON. Após o login, mande `Authorization: Bearer SEU_TOKEN` para escrever, fazer logout ou baixar áudio. Só o dono pode editar, excluir ou baixar conteúdo da reunião. Os erros vêm como `{"error":"mensagem"}`. Métodos inválidos retornam `405` com `Allow`.

| Método | Rota | Descrição | Status possíveis |
|---|---|---|---|
| POST | `/auth/register` | Cadastra usuário | 201, 400, 409, 500 |
| POST | `/auth/login` | Gera um token de sessão | 200, 400, 401, 500 |
| POST | `/auth/logout` | Encerra a sessão | 200, 401, 500 |
| GET | `/meetings` ou `/meetings?ownerId=1` | Lista reuniões com dono e total de gravações | 200, 400, 500 |
| GET | `/meetings/:id` | Busca uma reunião | 200, 400, 404, 500 |
| POST | `/meetings` | Cadastra reunião | 201, 400, 401, 409, 500 |
| PUT | `/meetings/:id` | Atualiza título, descrição e data | 200, 400, 401, 403, 404, 409, 500 |
| DELETE | `/meetings/:id` | Exclui uma reunião sem gravações | 200, 400, 401, 403, 404, 409, 500 |
| GET | `/recordings` ou `/recordings?meetingId=1` | Lista metadados com o título da reunião | 200, 400, 500 |
| GET | `/recordings/:id` | Busca metadados da gravação | 200, 400, 404, 500 |
| POST | `/recordings` | Envia uma gravação | 201, 400, 401, 403, 404, 409, 500 |
| PUT | `/recordings/:id` | Substitui uma gravação | 200, 400, 401, 403, 404, 409, 500 |
| GET | `/recordings/:id/content` | Recupera o áudio em Base64 | 200, 400, 401, 403, 404, 500 |
| DELETE | `/recordings/:id` | Exclui uma gravação | 200, 400, 401, 403, 404, 500 |

### Exemplos de CRUD

Considere uma reunião com ID `3` e uma gravação com ID `2`. As listagens retornam arrays com objetos no formato mostrado abaixo.

| Requisição | Corpo | Resposta |
|---|---|---|
| `POST /meetings` | `{"title":"Planejamento","meetingDate":"2026-12-07"}` | `201` com a reunião |
| `GET /meetings?ownerId=2` | — | `200` com uma lista de reuniões |
| `GET /meetings/3` | — | `200` com a reunião |
| `PUT /meetings/3` | `{"title":"Planejamento revisado","meetingDate":"2026-12-07"}` | `200` com a reunião atualizada |
| `DELETE /meetings/3` | — | `200` e `{"message":"Reunião excluída"}` |
| `POST /recordings` | `{"meetingId":3,"fileName":"trecho.wav","mimeType":"audio/wav","audioBase64":"UklGRjQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YRAAAACAgICAgICAgICAgICAgICA"}` | `201` com a gravação |
| `GET /recordings?meetingId=3` | — | `200` com uma lista de gravações |
| `GET /recordings/2` | — | `200` com a gravação |
| `PUT /recordings/2` | O mesmo JSON do upload, com outro `fileName` | `200` com a gravação atualizada |
| `GET /recordings/2/content` | — | `200` com `id`, `fileName`, `mimeType` e `audioBase64` |
| `DELETE /recordings/2` | — | `200` e `{"message":"Gravação excluída"}` |

```json
{"id":3,"ownerId":2,"ownerName":"Ana","title":"Planejamento","description":"","meetingDate":"2026-12-07","recordingCount":0}
```

```json
{"id":2,"meetingId":3,"meetingTitle":"Planejamento","fileName":"trecho.wav","mimeType":"audio/wav","sizeBytes":60}
```

Envie WAV, MP3 ou OGG de até 10 MiB em Base64 puro. Para gerar o Base64 no PowerShell, use `[Convert]::ToBase64String([IO.File]::ReadAllBytes((Resolve-Path '.\trecho.wav').Path))`. Exclua as gravações antes de excluir a reunião.

## Limitações

Os metadados das reuniões e gravações são públicos. O upload e o download usam Base64 em JSON, com o arquivo inteiro em memória. O limite é de 10 MiB para o arquivo e 14 MiB para o corpo JSON, que inclui o Base64 e os outros campos. A API confere se a extensão combina com o tipo informado. O formato real do áudio fica sem verificação.

## Collection

No Postman, use **Import** e selecione a [collection Atas em Áudio](docs/collection/atas-em-audio.postman_collection.json). Confira `baseUrl` e rode as pastas na ordem. O login salva o token e as requisições de criação salvam os IDs dos exemplos.

## ADOs e apresentação

- [ADO 2](docs/ado-2.md) · Banco e listagem com JOIN · tag `ado-2`
- [ADO 3](docs/ado-3.md) · CRUD de reuniões e erros · tag `ado-3`

Na apresentação, mostre o diagrama e rode o cadastro, o login, o upload e o download pelo Postman.
