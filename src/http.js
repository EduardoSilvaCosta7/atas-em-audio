export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function sendJson(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  response.end(JSON.stringify(body));
}

// Junta os pedaços do corpo e converte para objeto.
export async function readJson(request, limit = 16 * 1024) {
  const type = request.headers['content-type']?.split(';')[0].trim().toLowerCase();
  if (type !== 'application/json') {
    throw new HttpError(400, 'Content-Type deve ser application/json');
  }

  const chunks = [];
  let size = 0;
  // Continua lendo depois do limite para poder devolver o erro em JSON.
  for await (const chunk of request) {
    size += chunk.length;
    if (size <= limit) chunks.push(chunk);
  }
  if (size > limit) {
    throw new HttpError(400, 'Corpo da requisição muito grande');
  }

  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'JSON inválido');
  }

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Envie um objeto JSON');
  }
  return body;
}

export function readId(value) {
  if (typeof value !== 'number' && typeof value !== 'string') {
    throw new HttpError(400, 'ID inválido');
  }
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > 4294967295 || String(id) !== String(value)) {
    throw new HttpError(400, 'ID inválido');
  }
  return id;
}

export function readText(value, field, max, min = 1) {
  if (typeof value !== 'string') {
    throw new HttpError(400, field + ' deve ser texto');
  }
  const text = value.trim();
  if (text.length < min || text.length > max) {
    throw new HttpError(400, field + ' tem tamanho inválido');
  }
  return text;
}
