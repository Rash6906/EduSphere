const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// Opened by scanning the QR code on an ID card. Deliberately shows very little: no phone, DOB, address or photo.
exports.verifyStudent = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT s.student_id, s.full_name, s.course, s.year_of_study, s.status, d.department_name
     FROM students s JOIN departments d ON d.id = s.department_id WHERE s.student_id = ?`,
    [req.params.studentId]
  );
  if (!rows.length) return res.status(404).json({ success: false, message: 'No student found with this ID' });
  res.json({ success: true, data: { ...rows[0], valid: rows[0].status === 'Active' } });
});
