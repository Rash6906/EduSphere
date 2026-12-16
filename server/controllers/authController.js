const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { COOKIE_NAME } = require('../middleware/authMiddleware');

const cookieOptions = () => {
  const sameSite = process.env.COOKIE_SAMESITE || 'lax';
  return {
    httpOnly: true, // JavaScript in the browser can never read the token
    secure: process.env.NODE_ENV === 'production' || sameSite === 'none',
    sameSite,
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  };
};

// Table names come from this whitelist only, never from user input
const ACCOUNTS = {
  admin: { table: 'admins', name: 'name' },
  teacher: { table: 'teachers', name: 'full_name' },
  student: { table: 'students', name: 'full_name' },
};

// A real hash used so unknown emails take the same time as wrong passwords
const DUMMY_HASH = bcrypt.hashSync('edusphere-dummy-password', 12);

const publicUser = (role, row) => ({
  id: row.id,
  role,
  name: row[ACCOUNTS[role].name],
  email: row.email,
  created_at: row.created_at,
  ...(role === 'teacher' ? { teacher_id: row.teacher_id, designation: row.designation } : {}),
  ...(role === 'student' ? { student_id: row.student_id, profile_photo: row.profile_photo } : {}),
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const role = ACCOUNTS[req.body.role] ? req.body.role : 'admin';
  const { table } = ACCOUNTS[role];

  const [rows] = await pool.query(`SELECT * FROM ${table} WHERE email = ?`, [email.toLowerCase()]);
  const account = rows[0];

  // Students created before v2 have no password yet (password_hash is NULL) and cannot sign in
  const hash = account && account.password_hash ? account.password_hash : DUMMY_HASH;
  const valid = await bcrypt.compare(password, hash);
  if (!account || !account.password_hash || !valid) {
    return res.status(401).json({ success: false, message: 'Incorrect email or password' });
  }
  if (account.status === 'Inactive') {
    return res.status(403).json({ success: false, message: 'This account is inactive. Please contact the administrator.' });
  }

  const token = jwt.sign({ id: account.id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
  res.cookie(COOKIE_NAME, token, cookieOptions());
  res.json({ success: true, message: 'Signed in successfully', data: { user: publicUser(role, account) } });
});

exports.me = (req, res) => {
  res.json({ success: true, data: { user: req.user } });
};

exports.logout = (req, res) => {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie(COOKIE_NAME, opts);
  res.json({ success: true, message: 'Signed out' });
};

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const { table } = ACCOUNTS[req.user.role];
  const [rows] = await pool.query(`SELECT password_hash FROM ${table} WHERE id = ?`, [req.user.id]);
  const ok = rows[0] && rows[0].password_hash && (await bcrypt.compare(currentPassword, rows[0].password_hash));
  if (!ok) {
    return res.status(422).json({
      success: false,
      message: 'Current password is incorrect',
      errors: { currentPassword: 'Current password is incorrect' },
    });
  }
  const hash = await bcrypt.hash(newPassword, 12);
  await pool.query(`UPDATE ${table} SET password_hash = ? WHERE id = ?`, [hash, req.user.id]);
  res.json({ success: true, message: 'Password updated' });
});
