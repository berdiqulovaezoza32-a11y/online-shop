const mysql = require('mysql2/promise');

// Ulanish sozlamalari environment variables orqali olinadi
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'shop',
  waitForConnections: true,
  connectionLimit: 10,
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY === 'true'
});

module.exports = pool;
