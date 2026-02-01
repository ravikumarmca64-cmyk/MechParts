require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

(async function() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  });
  const dbName = process.env.DB_NAME || 'mechparts';
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await conn.query(`USE \`${dbName}\``);

  const adminEmail = 'admin@kongu.edu';
  const adminPassword = 'admin123';
  const hashed = await bcrypt.hash(adminPassword, 10);

  const [rows] = await conn.query('SELECT * FROM users WHERE email = ?', [adminEmail]);
  if (rows.length === 0) {
    await conn.query('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)', ['Admin','admin@kongu.edu', hashed, 'admin']);
    console.log('Admin created with email admin@kongu.edu and password admin123 (change password after first login)');
  } else {
    console.log('Admin already exists');
  }
  process.exit(0);
})();
