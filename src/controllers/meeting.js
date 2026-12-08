import * as meeting from '../models/meeting.js';
import { readId, readText, HttpError, readJson, sendJson } from '../http.js';
import { requireOwner, requireSession } from './auth.js';

export async function list({ response, query }) {
  const ownerId = query.has('ownerId') ? readId(query.get('ownerId')) : null;
  sendJson(response, 200, await meeting.list(ownerId));
}

async function getMeeting(id) {
  const row = await meeting.findById(id);
  if (!row) throw new HttpError(404, 'Reunião não encontrada');
  return row;
}

export async function get({ response, id }) {
  sendJson(response, 200, await getMeeting(readId(id)));
}

function readMeeting(body) {
  const title = readText(body.title, 'title', 120);
  const description = readText(body.description ?? '', 'description', 500, 0);
  const meetingDate = body.meetingDate;

  if (typeof meetingDate !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(meetingDate)) {
    throw new HttpError(400, 'meetingDate deve usar o formato YYYY-MM-DD');
  }
  // 30 de fevereiro vira 2 de março no Date, então a data de volta fica diferente.
  const date = new Date(meetingDate + 'T00:00:00Z');
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== meetingDate) {
    throw new HttpError(400, 'meetingDate inválida');
  }
  return { title, description, meetingDate };
}

export async function create({ request, response }) {
  const { userId } = await requireSession(request, response);
  const data = readMeeting(await readJson(request));
  const id = await meeting.create(userId, data);
  response.setHeader('Location', '/meetings/' + id);
  sendJson(response, 201, await getMeeting(id));
}

export async function update({ request, response, id }) {
  const { userId } = await requireSession(request, response);
  const meetingId = readId(id);
  requireOwner((await getMeeting(meetingId)).ownerId, userId);
  const data = readMeeting(await readJson(request));
  await meeting.update(meetingId, data);
  sendJson(response, 200, await getMeeting(meetingId));
}

export async function remove({ request, response, id }) {
  const { userId } = await requireSession(request, response);
  const meetingId = readId(id);
  requireOwner((await getMeeting(meetingId)).ownerId, userId);
  if (!await meeting.remove(meetingId)) throw new HttpError(404, 'Reunião não encontrada');
  sendJson(response, 200, { message: 'Reunião excluída' });
}
