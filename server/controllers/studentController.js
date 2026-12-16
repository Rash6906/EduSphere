const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const bcrypt = require('bcrypt');
const { removePhoto } = require('../utils/files');
const { generatePassword } = require('../utils/password');

// Explicit column list: password_hash must never leave the server
const SELECT = `
  SELECT s.id, s.student_id, s.full_name, s.email, s.phone, s.date_of_birth, s.gender, s.address,
         s.department_id, s.course, s.year_of_study, s.admission_date, s.status, s.profile_photo,
         s.created_at, s.updated_at, (s.password_hash IS NOT NULL) AS has_login,
         d.department_name, d.department_code
  FROM students s
  JOIN departments d ON d.id = s.department_id`;

// Whitelist of sortable columns (never interpolate user input directly into SQL)
const SORT_COLUMNS = {
  student_id: 's.student_id',
  full_name: 's.full_name',
  email: 's.email',
  phone: 's.phone',
  gender: 's.gender',
  department: 'd.department_name',
  year_of_study: 's.year_of_study',
  admission_date: 's.admission_date',
  status: 's.status',
  created_at: 's.created_at',
};

const FIELDS = [
  'full_name', 'email', 'phone', 'date_of_birth', 'gender', 'address',
  'department_id', 'course', 'year_of_study', 'admission_date', 'status',
];

const findById = async (id) => {
  const [rows] = await pool.query(`${SELECT} WHERE s.id = ?`, [id]);
  return rows[0];
};

const escapeLike = (v) => v.replace(/[\\%_]/g, (c) => `\\${c}`);

exports.getStudents = asyncHandler(async (req, res) => {
  const { search, department, year, status, gender } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const sortCol = SORT_COLUMNS[req.query.sortBy] || SORT_COLUMNS.created_at;
  const order = String(req.query.order).toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const where = [];
  const params = [];

  if (search && String(search).trim()) {
    const like = `%${escapeLike(String(search).trim())}%`;
    where.push('(s.full_name LIKE ? OR s.email LIKE ? OR s.student_id LIKE ? OR s.phone LIKE ?)');
    params.push(like, like, like, like);
  }
  if (department) { where.push('s.department_id = ?'); params.push(parseInt(department, 10) || 0); }
  if (year) { where.push('s.year_of_study = ?'); params.push(parseInt(year, 10) || 0); }
  if (status && ['Active', 'Inactive'].includes(status)) { where.push('s.status = ?'); params.push(status); }
  if (gender && ['Male', 'Female', 'Other'].includes(gender)) { where.push('s.gender = ?'); params.push(gender); }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM students s JOIN departments d ON d.id = s.department_id ${whereSql}`,
    params
  );

  const [rows] = await pool.query(
    `${SELECT} ${whereSql} ORDER BY ${sortCol} ${order}, s.id DESC LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit]
  );

  res.json({
    success: true,
    data: rows,
    pagination: { page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) },
  });
});

exports.getStudent = asyncHandler(async (req, res) => {
  const student = await findById(req.params.id);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
  res.json({ success: true, data: student });
});

exports.createStudent = asyncHandler(async (req, res) => {
  const b = req.body;
  const photo = req.file ? `/uploads/${req.file.filename}` : null;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const tempPassword = generatePassword();
    const passwordHash = await bcrypt.hash(tempPassword, 12);
    const tempId = `TMP${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const [result] = await conn.query(
      `INSERT INTO students
        (student_id, full_name, email, phone, date_of_birth, gender, address, department_id,
         course, year_of_study, admission_date, status, profile_photo, password_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [tempId, b.full_name, b.email, b.phone, b.date_of_birth, b.gender, b.address, b.department_id,
        b.course, b.year_of_study, b.admission_date, b.status, photo, passwordHash]
    );
    const studentId = `STU${b.admission_date.slice(0, 4)}${String(result.insertId).padStart(4, '0')}`;
    await conn.query('UPDATE students SET student_id = ? WHERE id = ?', [studentId, result.insertId]);
    await conn.commit();

    const student = await findById(result.insertId);
    res.status(201).json({ success: true, message: 'Student added successfully', data: student, temporary_password: tempPassword });
  } catch (err) {
    await conn.rollback();
    if (photo) removePhoto(photo);
    throw err;
  } finally {
    conn.release();
  }
});

exports.updateStudent = asyncHandler(async (req, res) => {
  const existing = await findById(req.params.id);
  if (!existing) {
    if (req.file) removePhoto(`/uploads/${req.file.filename}`);
    return res.status(404).json({ success: false, message: 'Student not found' });
  }

  const b = req.body;
  let photo = existing.profile_photo;
  const newPhoto = req.file ? `/uploads/${req.file.filename}` : null;
  if (newPhoto) photo = newPhoto;
  else if (b.remove_photo === 'true') photo = null;

  try {
    await pool.query(
      `UPDATE students SET ${FIELDS.map((f) => `${f} = ?`).join(', ')}, profile_photo = ? WHERE id = ?`,
      [...FIELDS.map((f) => b[f]), photo, req.params.id]
    );
  } catch (err) {
    if (newPhoto) removePhoto(newPhoto);
    throw err;
  }

  if (photo !== existing.profile_photo) removePhoto(existing.profile_photo);
  const student = await findById(req.params.id);
  res.json({ success: true, message: 'Student updated successfully', data: student });
});

exports.deleteStudent = asyncHandler(async (req, res) => {
  const existing = await findById(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Student not found' });
  await pool.query('DELETE FROM students WHERE id = ?', [req.params.id]);
  removePhoto(existing.profile_photo);
  res.json({ success: true, message: 'Student deleted' });
});

// Admin sets a new random login password for a student (shown once, never stored in plain text)
exports.resetPassword = asyncHandler(async (req, res) => {
  const existing = await findById(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Student not found' });
  const tempPassword = generatePassword();
  await pool.query('UPDATE students SET password_hash = ? WHERE id = ?', [await bcrypt.hash(tempPassword, 12), req.params.id]);
  res.json({ success: true, message: 'Login password reset', data: { email: existing.email, temporary_password: tempPassword } });
});
