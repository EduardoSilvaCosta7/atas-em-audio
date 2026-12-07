import http from 'node:http';
import 'dotenv/config';
import { route } from './routes/index.js';
import { HttpError, sendJson } from './utils/http.js';

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 3000);

const server = http.createServer(async (request, response) => {
  try {
    await route(request, response);
  } catch (error) {
    const inputError = error instanceof HttpError;
    if (!inputError) console.error('Erro na API:', error.code || error.name);
    if (!response.headersSent && !response.destroyed) {
      sendJson(response, inputError ? error.status : 500, {
        error: inputError ? error.message : 'Erro interno do servidor'
      });
    }
  } finally {
    // SE SOBROU CORPO A GENTE DESCARTA
    request.resume();
  }
});

server.listen(port, host, () => {
  console.log('API em http://' + host + ':' + port);
});
