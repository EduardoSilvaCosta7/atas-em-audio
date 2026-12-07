import * as meeting from '../controllers/meeting.js';
import { HttpError } from '../utils/http.js';

const routes = [
  [/^\/meetings$/, { GET: meeting.list, POST: meeting.create }],
  [/^\/meetings\/([^/]+)$/, { GET: meeting.get, PUT: meeting.update, DELETE: meeting.remove }]
];

// PRIMEIRO A GENTE ACHA O CAMINHO E DEPOIS OLHA O METODO
export async function route(request, response) {
  const url = new URL(request.url, 'http://localhost');
  for (const [pattern, methods] of routes) {
    const match = url.pathname.match(pattern);
    if (!match) continue;

    if (!Object.hasOwn(methods, request.method)) {
      response.setHeader('Allow', Object.keys(methods).join(', '));
      throw new HttpError(405, 'Método não permitido');
    }

    await methods[request.method]({ request, response, id: match[1], query: url.searchParams });
    return;
  }
  throw new HttpError(404, 'Rota não encontrada');
}
