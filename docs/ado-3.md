# ADO 3 · Camadas e CRUD de reuniões

O roteador confere caminho e método e escolhe a função do controller. O controller lê parâmetros e JSON, valida e monta a resposta. O model concentra o SQL e passa os valores em parâmetros com `execute`. Na versão final, a validação fica em `src/controllers/meeting.js` e a consulta em `src/models/meeting.js`.

A tabela do lado 1 é `meetings`. Tem listagem, filtro por `ownerId`, detalhe, cadastro, edição e exclusão. Uma reunião com gravações recebe 409 na exclusão. Título e data repetidos para o mesmo dono também geram 409.

Na tag desta ADO, o cadastro usa a conta do seed e as rotas são para teste local. Na versão final, cadastro e login ficam em `src/controllers/auth.js`. Criar, editar e excluir reuniões exige uma sessão válida. A edição e a exclusão também exigem que o usuário seja o dono.

Foram exercitados pelo client HTTP os status 200, 201, 400, 404, 405 e 409. O servidor centraliza os erros e devolve JSON com o campo `error`.
