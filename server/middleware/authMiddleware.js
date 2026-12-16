const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

const COOKIE_NAME = 'edusphere_token';

// One query per role. The token only stores { id, role }, everything else is read fresh from MySQL,
// so deactivating or deleting an account takes effect immediately.
const LOOKUP = {
  admin: 'SELECT id, name, email, created_at FROM admins WHERE id = ?',
  teacher: `SELECT id, teacher_id, full_name AS name, email, department_id, designation, status, created_at
            FROM teachers WHERE id = ?`,
  student: `SELECT id, student_id, full_name AS name, email, profile_photo, department_id, year_of_study, status, created_at
            FROM students WHERE id = ?`,
};

module.exports = asyncHandler(async (req, res, next) => {
  let token = req.cookies && req.cookies[COOKIE_NAME];
  const header = req.headers.authorization;
  if (!token && header && header.startsWith('Bearer ')) token = header.slice(7);

  if (!token) return res.status(401).json({ success: false, message: 'Authentication required' });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (e) {
    return res.status(401).json({ success: false, message: 'Session expired. Please sign in again.' });
  }

  const role = payload.role || 'admin'; // tokens issued before v2 belonged to administrators
  if (!LOOKUP[role]) return res.status(401).json({ success: false, message: 'Invalid session' });

  const [rows] = await pool.query(LOOKUP[role], [payload.id]);
  if (!rows.length) return res.status(401).json({ success: false, message: 'Account no longer exists' });
  if (rows[0].status === 'Inactive') return res.status(401).json({ success: false, message: 'This account is inactive' });

  req.user = { ...rows[0], role };
  next();
});

module.exports.COOKIE_NAME = COOKIE_NAME;
