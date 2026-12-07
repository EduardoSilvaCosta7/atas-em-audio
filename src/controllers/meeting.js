import * as meeting from '../models/meeting.js';
import { sendJson } from '../utils/http.js';
import { readId } from '../utils/validation.js';

export async function list({ response, query }) {
  const ownerId = query.has('ownerId') ? readId(query.get('ownerId')) : null;
  sendJson(response, 200, await meeting.list(ownerId));
}
