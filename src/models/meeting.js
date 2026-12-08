import { pool } from '../db.js';

// O LEFT JOIN inclui reuniões que ainda não têm gravação.
const baseQuery = `
  SELECT m.id, m.owner_id AS ownerId, u.name AS ownerName,
         m.title, m.description, m.meeting_date AS meetingDate,
         COUNT(r.id) AS recordingCount
  FROM meetings m
  JOIN users u ON u.id = m.owner_id
  LEFT JOIN recordings r ON r.meeting_id = m.id
`;

const groupBy = ' GROUP BY m.id, m.owner_id, u.name, m.title, m.description, m.meeting_date';

export async function list(ownerId) {
  const hasFilter = ownerId !== null;
  const filter = hasFilter ? ' WHERE m.owner_id = ?' : '';
  const params = hasFilter ? [ownerId] : [];
  const [rows] = await pool.execute(baseQuery + filter + groupBy + ' ORDER BY m.id', params);
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.execute(baseQuery + ' WHERE m.id = ?' + groupBy, [id]);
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
