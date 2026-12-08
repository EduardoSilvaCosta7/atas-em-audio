import { pool } from '../db.js';

export async function createUser(name, email, passwordHash) {
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [name, email, passwordHash]
  );
  return { id: result.insertId, name, email };
}

export async function findUser(email) {
  const [rows] = await pool.execute(
    'SELECT id, name, email, password_hash AS passwordHash FROM users WHERE email = ?',
    [email]
  );
  return rows[0];
}

export async function createSession(userId, hash) {
  await pool.execute(
    'INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL 1 DAY)',
    [userId, hash]
  );
}

export async function findSession(hash) {
  const [rows] = await pool.execute(
    'SELECT user_id AS userId FROM sessions WHERE token_hash = ? AND expires_at > UTC_TIMESTAMP()',
    [hash]
  );
  return rows[0];
}

export async function deleteSession(hash) {
  await pool.execute('DELETE FROM sessions WHERE token_hash = ?', [hash]);
}
