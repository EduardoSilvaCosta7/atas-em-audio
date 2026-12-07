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
    let failure = error;
    if (error.code === 'ER_DUP_ENTRY') {
      failure = new HttpError(409, 'Já existe um registro com esses dados');
    }
    if (error.errno === 1451 || error.errno === 1217) {
      failure = new HttpError(409, 'Exclua as gravações da reunião primeiro');
    }
    const inputError = failure instanceof HttpError;
    if (!inputError) console.error('Erro na API:', error.code || error.name);
    if (!response.headersSent && !response.destroyed) {
      sendJson(response, inputError ? failure.status : 500, {
        error: inputError ? failure.message : 'Erro interno do servidor'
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
