import { pool } from './src/config/db.js';

try {
  const [[row]] = await pool.execute('SELECT DATABASE() AS database_name');
  console.log('Conectado ao banco', row.database_name);
} catch (error) {
  console.error('Falha na conexão:', error.code || error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
