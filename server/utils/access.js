const pool = require('../config/db');

// Returns the subject if this user may work with it, otherwise null.
// Admin: any subject. Teacher: only subjects assigned to them.
exports.getAllowedSubject = async (user, subjectId) => {
  const id = parseInt(subjectId, 10);
  if (!id) return null;
  const [rows] = await pool.query(
    `SELECT s.*, d.department_code, d.department_name FROM subjects s
     JOIN departments d ON d.id = s.department_id WHERE s.id = ?`, [id]
  );
  const subject = rows[0];
  if (!subject) return null;
  if (user.role === 'teacher' && subject.teacher_id !== user.id) return null;
  return subject;
};

// Active students who belong to the subject's department and year
exports.getRoster = async (subject) => {
  const [rows] = await pool.query(
    `SELECT id, student_id, full_name, profile_photo FROM students
     WHERE department_id = ? AND year_of_study = ? AND status = 'Active'
     ORDER BY full_name ASC`,
    [subject.department_id, subject.year_of_study]
  );
  return rows;
};

exports.isISODate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v)) && !Number.isNaN(new Date(`${v}T00:00:00Z`).getTime());
