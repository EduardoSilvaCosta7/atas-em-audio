import * as meeting from '../models/meeting.js';
import { HttpError, sendJson } from '../utils/http.js';
import { readId } from '../utils/validation.js';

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
