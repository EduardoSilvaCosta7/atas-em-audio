import { pool } from '../config/db.js';

// O LEFT JOIN DEIXA APARECER REUNIAO SEM AUDIO
const summary = `
  SELECT m.id, m.owner_id AS ownerId, u.name AS ownerName,
         m.title, m.description, m.meeting_date AS meetingDate,
         COUNT(r.id) AS recordingCount
  FROM meetings m
  JOIN users u ON u.id = m.owner_id
  LEFT JOIN recordings r ON r.meeting_id = m.id
`;

const grouping = ' GROUP BY m.id, m.owner_id, u.name, m.title, m.description, m.meeting_date';

export async function list(ownerId) {
  const filtered = ownerId !== null;
  const filter = filtered ? ' WHERE m.owner_id = ?' : '';
  const params = filtered ? [ownerId] : [];
  const [rows] = await pool.execute(summary + filter + grouping + ' ORDER BY m.id', params);
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.execute(summary + ' WHERE m.id = ?' + grouping, [id]);
  return rows[0];
}

export async function create(ownerId, data) {
  const [result] = await pool.execute(
    'INSERT INTO meetings (owner_id, title, description, meeting_date) VALUES (?, ?, ?, ?)',
    [ownerId, data.title, data.description, data.meetingDate]
  );
  return result.insertId;
}

export async function update(id, data) {
  const [result] = await pool.execute(
    'UPDATE meetings SET title = ?, description = ?, meeting_date = ? WHERE id = ?',
    [data.title, data.description, data.meetingDate, id]
  );
  return result.affectedRows;
}

export async function remove(id) {
  const [result] = await pool.execute('DELETE FROM meetings WHERE id = ?', [id]);
  return result.affectedRows;
}
