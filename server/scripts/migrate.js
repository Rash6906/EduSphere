// Upgrades an EXISTING student_management_db (the one you made in XAMPP) to the v2 layout:
//   - adds students.password_hash (so students can log in)
//   - creates teachers, subjects, attendance and marks tables
// It never deletes or changes your existing rows. Safe to run more than once.
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function runUpgrade(conn) {
  const dbName = process.env.DB_NAME || 'student_management_db';
  // upgrade.sql starts with a hard-coded USE line; replace it with the database name from .env
  const sql = fs.readFileSync(path.join(__dirname, '..', '..', 'database', 'upgrade.sql'), 'utf8').replace(/^USE .*;$/m, '');
  await conn.query(`USE \`${dbName}\``);
  await conn.query(sql);

  const [cols] = await conn.query(
    `SELECT COLUMN_NAME FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'students' AND COLUMN_NAME = 'password_hash'`,
    [dbName]
  );
  if (!cols.length) {
    await conn.query(`ALTER TABLE \`${dbName}\`.students ADD COLUMN password_hash VARCHAR(255) NULL AFTER profile_photo`);
    console.log('Added students.password_hash');
  }
  console.log('Upgrade finished: teachers, subjects, attendance, marks are ready.');
}

module.exports = { runUpgrade };

if (require.main === module) {
  (async () => {
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 3306, ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true,
    });
    try {
      await runUpgrade(conn);
      console.log('Next: npm run seed:admin   (and optionally npm run seed:demo)');
    } catch (err) {
      console.error('Upgrade failed:', err.message);
      process.exitCode = 1;
    } finally {
      await conn.end();
    }
  })();
}
