const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

const SELECT = `
  SELECT s.id, s.subject_code, s.subject_name, s.department_id, s.year_of_study, s.teacher_id,
         d.department_name, d.department_code, t.full_name AS teacher_name,
         (SELECT COUNT(*) FROM students st WHERE st.department_id = s.department_id
            AND st.year_of_study = s.year_of_study AND st.status = 'Active') AS student_count,
         (SELECT COUNT(DISTINCT a.attendance_date) FROM attendance a WHERE a.subject_id = s.id) AS sessions_taken,
         (SELECT COUNT(*) FROM attendance a WHERE a.subject_id = s.id AND a.attendance_date = CURDATE()) AS marked_today
  FROM subjects s
  JOIN departments d ON d.id = s.department_id
  LEFT JOIN teachers t ON t.id = s.teacher_id`;

const findById = async (id) => (await pool.query(`${SELECT} WHERE s.id = ?`, [id]))[0][0];
const num = (r) => ({ ...r, student_count: Number(r.student_count), sessions_taken: Number(r.sessions_taken), marked_today: Number(r.marked_today) });

// Admin sees every subject; a teacher sees only the subjects assigned to them
exports.getSubjects = asyncHandler(async (req, res) => {
  const teacherOnly = req.user.role === 'teacher';
  const [rows] = await pool.query(
    `${SELECT} ${teacherOnly ? 'WHERE s.teacher_id = ?' : ''} ORDER BY d.department_code, s.year_of_study, s.subject_code`,
    teacherOnly ? [req.user.id] : []
  );
  res.json({ success: true, data: rows.map(num) });
});

exports.createSubject = asyncHandler(async (req, res) => {
  const b = req.body;
  const [r] = await pool.query(
    'INSERT INTO subjects (subject_code, subject_name, department_id, year_of_study, teacher_id) VALUES (?, ?, ?, ?, ?)',
    [b.subject_code, b.subject_name, b.department_id, b.year_of_study, b.teacher_id || null]
  );
  res.status(201).json({ success: true, message: 'Subject created', data: num(await findById(r.insertId)) });
});

exports.updateSubject = asyncHandler(async (req, res) => {
  if (!(await findById(req.params.id))) return res.status(404).json({ success: false, message: 'Subject not found' });
  const b = req.body;
  await pool.query(
    'UPDATE subjects SET subject_code = ?, subject_name = ?, department_id = ?, year_of_study = ?, teacher_id = ? WHERE id = ?',
    [b.subject_code, b.subject_name, b.department_id, b.year_of_study, b.teacher_id || null, req.params.id]
  );
  res.json({ success: true, message: 'Subject updated', data: num(await findById(req.params.id)) });
});

exports.deleteSubject = asyncHandler(async (req, res) => {
  if (!(await findById(req.params.id))) return res.status(404).json({ success: false, message: 'Subject not found' });
  await pool.query('DELETE FROM subjects WHERE id = ?', [req.params.id]); // its attendance and marks are removed too
  res.json({ success: true, message: 'Subject deleted' });
});
