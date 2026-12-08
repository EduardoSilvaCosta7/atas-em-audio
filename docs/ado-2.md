# ADO 2 · Modelagem e conexão

A Atas em Áudio é uma API para organizar reuniões e guardar os áudios gravados em cada uma. Uma reunião pode começar sem gravação e receber várias partes ao longo do tempo.

- **Usuário** tem identificador, nome, e-mail e senha protegida.
- **Sessão** tem identificador, token protegido e validade.
- **Reunião** tem identificador, título, descrição e data.
- **Gravação** tem identificador, nome, tipo de áudio e conteúdo.

![MER com entidades e cardinalidades](diagrams/mer.svg)

Uma gravação pertence a uma reunião. Um usuário pode criar várias reuniões e abrir várias sessões. Cada reunião e cada sessão pertence a um usuário.

O schema cria as chaves e o seed inclui duas reuniões, uma com uma gravação WAV de exemplo. A listagem combina `meetings` com `users` e `recordings`. O `LEFT JOIN` mantém reuniões sem áudio e permite retornar a contagem zero.

![DER com tipos e chaves](diagrams/der.svg)

Use `npm run test:db` para conferir a conexão e `GET /meetings` para ver o resultado do JOIN. Na versão final, a consulta fica em `src/models/meeting.js` e a conexão em `src/db.js`.
