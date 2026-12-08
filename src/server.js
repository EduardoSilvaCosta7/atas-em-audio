import http from 'node:http';
import 'dotenv/config';
import { dispatch } from './routes.js';
import { HttpError, sendJson } from './http.js';

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 3000);

function mapError(error) {
  if (error instanceof HttpError) return error;
  if (error.code === 'ER_DUP_ENTRY') {
    return new HttpError(409, 'Já existe um registro com esses dados');
  }
  if (error.errno === 1451 || error.errno === 1217) {
    return new HttpError(409, 'Exclua as gravações da reunião primeiro');
  }
  if (error.errno === 1452) {
    return new HttpError(404, 'Registro relacionado não encontrado');
  }
  console.error('Erro na API:', error.code || error.name);
  return new HttpError(500, 'Erro interno do servidor');
}

const server = http.createServer(async (request, response) => {
  try {
    await dispatch(request, response);
  } catch (error) {
    const failure = mapError(error);
    if (!response.headersSent && !response.destroyed) {
      sendJson(response, failure.status, { error: failure.message });
    }
  } finally {
    // Descarta o resto do corpo quando a requisição é recusada cedo.
    request.resume();
  }
});

server.listen(port, host, () => {
  console.log('API em http://' + host + ':' + port);
});
