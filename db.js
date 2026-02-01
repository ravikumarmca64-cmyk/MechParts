const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10
});

// Auto-test connection
pool.getConnection()
    .then(conn => {
        console.log("✅ Database Connected to: " + process.env.DB_NAME);
        conn.release();
    })
    .catch(err => console.log("❌ DB Connection Error: ", err.message));

module.exports = pool;