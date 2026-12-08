import * as meeting from './controllers/meeting.js';
import * as auth from './controllers/auth.js';
import * as recording from './controllers/recording.js';
import { HttpError } from './http.js';

// Cada rota é um caminho com os métodos aceitos e a função de cada um.
function findRoute(parts) {
  const [resource, id, extra] = parts;

  if (resource === 'auth' && parts.length === 2) {
    if (id === 'register') return { POST: auth.register };
    if (id === 'login') return { POST: auth.login };
    if (id === 'logout') return { POST: auth.logout };
  }
  if (resource === 'meetings' && parts.length === 1) {
    return { GET: meeting.list, POST: meeting.create };
  }
  if (resource === 'meetings' && parts.length === 2) {
    return { GET: meeting.get, PUT: meeting.update, DELETE: meeting.remove };
  }
  if (resource === 'recordings' && parts.length === 1) {
    return { GET: recording.list, POST: recording.create };
  }
  if (resource === 'recordings' && parts.length === 2) {
    return { GET: recording.get, PUT: recording.update, DELETE: recording.remove };
  }
  if (resource === 'recordings' && parts.length === 3 && extra === 'content') {
    return { GET: recording.download };
  }
  return null;
}

export async function dispatch(request, response) {
  const url = new URL(request.url, 'http://localhost');
  const parts = url.pathname.split('/').slice(1);
  if (parts.includes('')) throw new HttpError(404, 'Rota não encontrada');

  const methods = findRoute(parts);
  if (!methods) throw new HttpError(404, 'Rota não encontrada');

  if (!Object.hasOwn(methods, request.method)) {
    response.setHeader('Allow', Object.keys(methods).join(', '));
    throw new HttpError(405, 'Método não permitido');
  }

  await methods[request.method]({ request, response, id: parts[1], query: url.searchParams });
}
