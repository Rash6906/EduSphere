const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

exports.getStats = asyncHandler(async (req, res) => {
  const [[s]] = await pool.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(status = 'Active'), 0) AS active,
            COALESCE(SUM(status = 'Inactive'), 0) AS inactive
     FROM students`
  );
  const [[d]] = await pool.query('SELECT COUNT(*) AS total FROM departments');
  const [[t]] = await pool.query('SELECT COUNT(*) AS total FROM teachers');
  const [[sub]] = await pool.query('SELECT COUNT(*) AS total FROM subjects');
  res.json({
    success: true,
    data: {
      totalStudents: Number(s.total),
      activeStudents: Number(s.active),
      inactiveStudents: Number(s.inactive),
      totalDepartments: Number(d.total),
      totalTeachers: Number(t.total),
      totalSubjects: Number(sub.total),
    },
  });
});

exports.getDepartmentStats = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT d.id, d.department_name AS name, d.department_code AS code, COUNT(s.id) AS students
     FROM departments d LEFT JOIN students s ON s.department_id = d.id
     GROUP BY d.id, d.department_name, d.department_code
     ORDER BY students DESC, name ASC`
  );
  res.json({ success: true, data: rows.map((r) => ({ ...r, students: Number(r.students) })) });
});

exports.getGenderStats = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT gender AS name, COUNT(*) AS value FROM students GROUP BY gender ORDER BY gender');
  res.json({ success: true, data: rows.map((r) => ({ ...r, value: Number(r.value) })) });
});

exports.getYearStats = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT year_of_study AS year, COUNT(*) AS students FROM students GROUP BY year_of_study ORDER BY year_of_study'
  );
  res.json({ success: true, data: rows.map((r) => ({ year: `Year ${r.year}`, students: Number(r.students) })) });
});

exports.getAdmissionTrends = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT DATE_FORMAT(admission_date, '%Y-%m') AS month, COUNT(*) AS students
     FROM students
     GROUP BY DATE_FORMAT(admission_date, '%Y-%m')
     ORDER BY month DESC
     LIMIT 12`
  );
  res.json({ success: true, data: rows.reverse().map((r) => ({ month: r.month, students: Number(r.students) })) });
});

exports.getRecentStudents = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 6, 1), 20);
  const [rows] = await pool.query(
    `SELECT s.id, s.student_id, s.full_name, s.email, s.status, s.profile_photo, s.created_at,
            d.department_name
     FROM students s JOIN departments d ON d.id = s.department_id
     ORDER BY s.created_at DESC, s.id DESC LIMIT ?`,
    [limit]
  );
  res.json({ success: true, data: rows });
});
