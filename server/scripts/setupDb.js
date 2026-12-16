// Creates the database, tables and sample data by running database/schema.sql and database/seed.sql
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { runUpgrade } = require('./migrate');

(async () => {
  const withSeed = !process.argv.includes('--no-seed');
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306, ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });
  try {
    const dir = path.join(__dirname, '..', '..', 'database');
    await conn.query(fs.readFileSync(path.join(dir, 'schema.sql'), 'utf8'));
    console.log('Schema created (database: student_management_db)');
    if (withSeed) {
      await conn.query(fs.readFileSync(path.join(dir, 'seed.sql'), 'utf8'));
      console.log('Sample departments and students inserted');
    }
    await runUpgrade(conn);
    console.log('Next step: npm run seed:admin');
  } catch (err) {
    console.error('Database setup failed:', err.message);
    process.exitCode = 1;
  } finally {
    await conn.end();
  }
})();
