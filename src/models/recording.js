import { pool } from '../db.js';

const baseQuery = `
  SELECT r.id, r.meeting_id AS meetingId, m.title AS meetingTitle,
         r.file_name AS fileName, r.mime_type AS mimeType,
         OCTET_LENGTH(r.audio_data) AS sizeBytes
  FROM recordings r
  JOIN meetings m ON m.id = r.meeting_id
`;

export async function list(meetingId) {
  const hasFilter = meetingId !== null;
  const filter = hasFilter ? ' WHERE r.meeting_id = ?' : '';
  const [rows] = await pool.execute(baseQuery + filter + ' ORDER BY r.id', hasFilter ? [meetingId] : []);
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.execute(baseQuery + ' WHERE r.id = ?', [id]);
  return rows[0];
}

export async function findAudio(id) {
  const [rows] = await pool.execute('SELECT file_name AS fileName, mime_type AS mimeType, audio_data AS audio FROM recordings WHERE id = ?', [id]);
  return rows[0];
}

export async function create(meetingId, data) {
  const [result] = await pool.execute(
    'INSERT INTO recordings (meeting_id, file_name, mime_type, audio_data) VALUES (?, ?, ?, ?)',
    [meetingId, data.fileName, data.mimeType, data.audio]
  );
  return result.insertId;
}

export async function update(id, data) {
  const [result] = await pool.execute(
    'UPDATE recordings SET file_name = ?, mime_type = ?, audio_data = ? WHERE id = ?',
    [data.fileName, data.mimeType, data.audio, id]
  );
  return result.affectedRows;
}

export async function remove(id) {
  const [result] = await pool.execute('DELETE FROM recordings WHERE id = ?', [id]);
  return result.affectedRows;
}
