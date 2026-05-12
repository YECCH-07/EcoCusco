const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'software',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4_unicode_ci',
});

pool.getConnection((err, conn) => {
  if (err) {
    console.error('Error conectando a MySQL:', err.message);
    return;
  }
  conn.query('SELECT 1', () => conn.release());
  console.log('Conexión a MySQL establecida');
});

module.exports = pool;
