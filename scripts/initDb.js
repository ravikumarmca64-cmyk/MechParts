require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');

(async function(){
  try {
    const host = process.env.DB_HOST || 'localhost';
    const port = process.env.DB_PORT || 3306;
    const user = process.env.DB_USER || 'root';
    const password = process.env.DB_PASSWORD || '';

    const conn = await mysql.createConnection({ host, port, user, password, multipleStatements: true });
    console.log('Connected to MySQL server. Running schema...');

    const schema = fs.readFileSync('db/schema.sql', 'utf8');
    await conn.query(schema);
    console.log('Schema executed. Running seed...');

    const seed = fs.readFileSync('db/seed.sql', 'utf8');
    await conn.query(seed);
    console.log('Seed executed. Database initialized.');

    await conn.end();
    process.exit(0);
  } catch (err) {
    console.error('Error initializing DB:', err.message);
    process.exit(1);
  }
})();