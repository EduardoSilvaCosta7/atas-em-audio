import 'dotenv/config';
import mysql from 'mysql2/promise';

// O POOL REAPROVEITA AS CONEXOES COM O BANCO
export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  allowPublicKeyRetrieval: process.env.DB_HOST === '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  dateStrings: true,
  connectionLimit: 5,
  connectTimeout: 5000
});
