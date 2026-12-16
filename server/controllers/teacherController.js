const bcrypt = require('bcrypt');
const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { generatePassword } = require('../utils/password');

const SELECT = `
  SELECT t.id, t.teacher_id, t.full_name, t.email, t.phone, t.department_id, t.designation, t.status, t.created_at,
         d.department_name, d.department_code,
         (SELECT COUNT(*) FROM subjects s WHERE s.teacher_id = t.id) AS subject_count
  FROM teachers t JOIN departments d ON d.id = t.department_id`;

const findById = async (id) => (await pool.query(`${SELECT} WHERE t.id = ?`, [id]))[0][0];

exports.getTeachers = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(`${SELECT} ORDER BY t.full_name ASC`);
  res.json({ success: true, data: rows.map((r) => ({ ...r, subject_count: Number(r.subject_count) })) });
});

exports.createTeacher = asyncHandler(async (req, res) => {
  const b = req.body;
  const tempPassword = generatePassword();
  const hash = await bcrypt.hash(tempPassword, 12);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO teachers (teacher_id, full_name, email, phone, department_id, designation, status, password_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [`TMP${Date.now()}${Math.floor(Math.random() * 1000)}`, b.full_name, b.email, b.phone, b.department_id, b.designation || null, b.status || 'Active', hash]
    );
    const teacherId = `TCH${new Date().getFullYear()}${String(result.insertId).padStart(3, '0')}`;
    await conn.query('UPDATE teachers SET teacher_id = ? WHERE id = ?', [teacherId, result.insertId]);
    await conn.commit();
    res.status(201).json({ success: true, message: 'Teacher added', data: await findById(result.insertId), temporary_password: tempPassword });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

exports.updateTeacher = asyncHandler(async (req, res) => {
  if (!(await findById(req.params.id))) return res.status(404).json({ success: false, message: 'Teacher not found' });
  const b = req.body;
  await pool.query(
    `UPDATE teachers SET full_name = ?, email = ?, phone = ?, department_id = ?, designation = ?, status = ? WHERE id = ?`,
    [b.full_name, b.email, b.phone, b.department_id, b.designation || null, b.status || 'Active', req.params.id]
  );
  res.json({ success: true, message: 'Teacher updated', data: await findById(req.params.id) });
});

exports.deleteTeacher = asyncHandler(async (req, res) => {
  if (!(await findById(req.params.id))) return res.status(404).json({ success: false, message: 'Teacher not found' });
  await pool.query('DELETE FROM teachers WHERE id = ?', [req.params.id]); // their subjects become "unassigned"
  res.json({ success: true, message: 'Teacher deleted' });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const t = await findById(req.params.id);
  if (!t) return res.status(404).json({ success: false, message: 'Teacher not found' });
  const tempPassword = generatePassword();
  await pool.query('UPDATE teachers SET password_hash = ? WHERE id = ?', [await bcrypt.hash(tempPassword, 12), req.params.id]);
  res.json({ success: true, message: 'Login password reset', data: { email: t.email, temporary_password: tempPassword } });
});
