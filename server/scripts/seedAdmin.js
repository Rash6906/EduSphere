// Creates (or resets) the first administrator using ADMIN_* values from server/.env
// The password is hashed with bcrypt – it is never stored in plain text.
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcrypt');
const pool = require('../config/db');

(async () => {
  const name = process.env.ADMIN_NAME || 'Administrator';
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!email || password.length < 8) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 characters) in server/.env first.');
    process.exit(1);
  }

  try {
    const hash = await bcrypt.hash(password, 12);
    await pool.query(
      `INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash)`,
      [name, email, hash]
    );
    console.log(`Administrator ready: ${email}`);
    console.log('You can now remove ADMIN_PASSWORD from .env and sign in from the app.');
  } catch (err) {
    console.error('Could not create administrator:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
