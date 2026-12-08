import * as meeting from './controllers/meeting.js';
import * as auth from './controllers/auth.js';
import * as recording from './controllers/recording.js';
import { HttpError } from './http.js';

const routes = [
  [/^\/recordings$/, { GET: recording.list, POST: recording.create }],
  [/^\/recordings\/([^/]+)$/, { GET: recording.get, PUT: recording.update, DELETE: recording.remove }],
  [/^\/recordings\/([^/]+)\/content$/, { GET: recording.download }],
  [/^\/auth\/register$/, { POST: auth.register }],
  [/^\/auth\/login$/, { POST: auth.login }],
  [/^\/auth\/logout$/, { POST: auth.logout }],
  [/^\/meetings$/, { GET: meeting.list, POST: meeting.create }],
  [/^\/meetings\/([^/]+)$/, { GET: meeting.get, PUT: meeting.update, DELETE: meeting.remove }]
];

export async function dispatch(request, response) {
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
