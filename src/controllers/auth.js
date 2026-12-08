import bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'node:crypto';
import * as auth from '../models/auth.js';
import { readText, HttpError, readJson, sendJson } from '../http.js';

function readCredentials(body) {
  const email = readText(body.email, 'email', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'E-mail inválido');
  }
  if (typeof body.password !== 'string' || body.password.length < 8) {
    throw new HttpError(400, 'A senha precisa ter pelo menos 8 caracteres');
  }
  // O bcrypt lê só os primeiros 72 bytes da senha.
  if (Buffer.byteLength(body.password) > 72) {
    throw new HttpError(400, 'A senha pode ter até 72 bytes');
  }
  return { email, password: body.password };
}

export async function register({ request, response }) {
  const body = await readJson(request);
  const name = readText(body.name, 'name', 80);
  const { email, password } = readCredentials(body);
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await auth.createUser(name, email, passwordHash);
  sendJson(response, 201, user);
}

export async function login({ request, response }) {
  const { email, password } = readCredentials(await readJson(request));
  const user = await auth.findUser(email);
  if (!user || !await bcrypt.compare(password, user.passwordHash)) {
    throw new HttpError(401, 'E-mail ou senha inválidos');
  }

  // O banco guarda só o hash do token, nunca o token em si.
  const token = randomBytes(32).toString('hex');
  await auth.createSession(user.id, hashToken(token));
  sendJson(response, 200, { token, user: { id: user.id, name: user.name, email: user.email } });
}

export async function logout({ request, response }) {
  const { hash } = await requireSession(request, response);
  await auth.deleteSession(hash);
  sendJson(response, 200, { message: 'Sessão encerrada' });
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

// Lê o header "Authorization: Bearer TOKEN" e procura a sessão no banco.
export async function requireSession(request, response) {
  const header = request.headers.authorization || '';
  const [scheme, token, extra] = header.split(' ');
  if (scheme.toLowerCase() === 'bearer' && token?.length === 64 && extra === undefined) {
    const hash = hashToken(token);
    const session = await auth.findSession(hash);
    if (session) return { userId: session.userId, hash };
  }

  response.setHeader('WWW-Authenticate', 'Bearer');
  throw new HttpError(401, 'Faça login para continuar');
}

export function requireOwner(ownerId, userId) {
  if (ownerId !== userId) throw new HttpError(403, 'Você não é dono desta reunião');
}
