const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// Everything here is scoped to req.user.id, so a student can only ever read their own data.

exports.profile = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT s.id, s.student_id, s.full_name, s.email, s.phone, s.date_of_birth, s.gender, s.address,
            s.department_id, s.course, s.year_of_study, s.admission_date, s.status, s.profile_photo,
            d.department_name, d.department_code
     FROM students s JOIN departments d ON d.id = s.department_id WHERE s.id = ?`,
    [req.user.id]
  );
  res.json({ success: true, data: rows[0] });
});

exports.attendance = asyncHandler(async (req, res) => {
  const [subjects] = await pool.query(
    `SELECT sub.id, sub.subject_code, sub.subject_name, COUNT(a.id) AS total,
            COALESCE(SUM(a.status = 'Present'), 0) AS present, COALESCE(SUM(a.status = 'Late'), 0) AS late,
            COALESCE(SUM(a.status = 'Absent'), 0) AS absent
     FROM attendance a JOIN subjects sub ON sub.id = a.subject_id
     WHERE a.student_id = ? GROUP BY sub.id, sub.subject_code, sub.subject_name ORDER BY sub.subject_code`,
    [req.user.id]
  );
  const [recent] = await pool.query(
    `SELECT a.attendance_date, a.status, sub.subject_code, sub.subject_name
     FROM attendance a JOIN subjects sub ON sub.id = a.subject_id
     WHERE a.student_id = ? ORDER BY a.attendance_date DESC, sub.subject_code LIMIT 40`,
    [req.user.id]
  );
  const rows = subjects.map((s) => {
    const total = Number(s.total);
    const attended = Number(s.present) + Number(s.late);
    return { ...s, total, present: Number(s.present), late: Number(s.late), absent: Number(s.absent), percent: total ? Math.round((attended / total) * 1000) / 10 : null };
  });
  const total = rows.reduce((n, r) => n + r.total, 0);
  const attended = rows.reduce((n, r) => n + r.present + r.late, 0);
  res.json({ success: true, data: { overall: total ? Math.round((attended / total) * 1000) / 10 : null, total, subjects: rows, recent } });
});

exports.marks = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT m.id, sub.subject_code, sub.subject_name, m.exam_type, m.marks_obtained, m.max_marks, m.updated_at
     FROM marks m JOIN subjects sub ON sub.id = m.subject_id
     WHERE m.student_id = ? ORDER BY sub.subject_code, m.exam_type`,
    [req.user.id]
  );
  res.json({ success: true, data: rows.map((r) => ({ ...r, marks_obtained: Number(r.marks_obtained), max_marks: Number(r.max_marks) })) });
});
