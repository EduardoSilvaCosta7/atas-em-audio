import * as recording from '../models/recording.js';
import * as meeting from '../models/meeting.js';
import { readId, readText, HttpError, readJson, sendJson } from '../http.js';
import { requireOwner, requireSession } from './auth.js';

const maxAudioBytes = 10 * 1024 * 1024;
// O Base64 ocupa mais espaço que o arquivo original.
const maxBodyBytes = 14 * 1024 * 1024;
const extensions = {
  'audio/wav': '.wav',
  'audio/mpeg': '.mp3',
  'audio/ogg': '.ogg'
};

export async function list({ response, query }) {
  const meetingId = query.has('meetingId') ? readId(query.get('meetingId')) : null;
  sendJson(response, 200, await recording.list(meetingId));
}

async function getRecording(id) {
  const row = await recording.findById(id);
  if (!row) throw new HttpError(404, 'Gravação não encontrada');
  return row;
}

// Só o dono da reunião pode mexer nas gravações dela.
async function checkMeetingOwner(meetingId, userId) {
  const parentMeeting = await meeting.findById(meetingId);
  if (!parentMeeting) throw new HttpError(404, 'Reunião não encontrada');
  requireOwner(parentMeeting.ownerId, userId);
}

async function getOwnedRecording(request, response, id) {
  const { userId } = await requireSession(request, response);
  const row = await getRecording(readId(id));
  await checkMeetingOwner(row.meetingId, userId);
  return row;
}

export async function get({ response, id }) {
  sendJson(response, 200, await getRecording(readId(id)));
}

export async function download({ request, response, id }) {
  const row = await getOwnedRecording(request, response, id);
  const audio = await recording.findAudio(row.id);
  if (!audio) throw new HttpError(404, 'Gravação não encontrada');
  sendJson(response, 200, {
    id: row.id,
    fileName: audio.fileName,
    mimeType: audio.mimeType,
    audioBase64: audio.audio.toString('base64')
  });
}

// Valida nome, tipo e Base64 e devolve o áudio como Buffer.
function readRecording(body) {
  const fileName = readText(body.fileName, 'fileName', 120);
  const mimeType = body.mimeType;
  const extension = typeof mimeType === 'string' ? extensions[mimeType] : undefined;
  if (typeof extension !== 'string' || !fileName.toLowerCase().endsWith(extension)) {
    throw new HttpError(400, 'Envie um nome e tipo de arquivo WAV, MP3 ou OGG compatíveis');
  }

  const base64 = body.audioBase64;
  if (typeof base64 !== 'string' || base64 === '') {
    throw new HttpError(400, 'Informe o áudio em audioBase64');
  }
  if (base64.length % 4 !== 0 || base64.trim() !== base64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    throw new HttpError(400, 'Base64 inválido');
  }

  const audio = Buffer.from(base64, 'base64');
  if (audio.length > maxAudioBytes) throw new HttpError(400, 'O áudio pode ter até 10 MiB');
  return { fileName, mimeType, audio };
}

export async function create({ request, response }) {
  const { userId } = await requireSession(request, response);
  const body = await readJson(request, maxBodyBytes);
  const meetingId = readId(body.meetingId);
  await checkMeetingOwner(meetingId, userId);
  const id = await recording.create(meetingId, readRecording(body));
  response.setHeader('Location', '/recordings/' + id);
  sendJson(response, 201, await getRecording(id));
}

export async function update({ request, response, id }) {
  const row = await getOwnedRecording(request, response, id);
  const body = await readJson(request, maxBodyBytes);
  if (body.meetingId !== undefined && body.meetingId !== row.meetingId) {
    throw new HttpError(400, 'A gravação não pode mudar de reunião');
  }
  await recording.update(row.id, readRecording(body));
  sendJson(response, 200, await getRecording(row.id));
}

export async function remove({ request, response, id }) {
  const row = await getOwnedRecording(request, response, id);
  if (!await recording.remove(row.id)) throw new HttpError(404, 'Gravação não encontrada');
  sendJson(response, 200, { message: 'Gravação excluída' });
}
