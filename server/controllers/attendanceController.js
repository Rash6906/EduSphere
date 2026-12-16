const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { getAllowedSubject, getRoster, isISODate } = require('../utils/access');

const STATUSES = ['Present', 'Absent', 'Late'];
const today = () => new Date().toISOString().slice(0, 10);
const bad = (res, message, status = 422) => res.status(status).json({ success: false, message });

// GET /api/attendance?subject_id=&date=  -> students of the class with any status already saved for that day
exports.getSheet = asyncHandler(async (req, res) => {
  const subject = await getAllowedSubject(req.user, req.query.subject_id);
  if (!subject) return bad(res, 'Subject not found or not assigned to you', 403);
  const date = req.query.date || today();
  if (!isISODate(date)) return bad(res, 'Date must be YYYY-MM-DD');

  const roster = await getRoster(subject);
  const [saved] = await pool.query('SELECT student_id, status FROM attendance WHERE subject_id = ? AND attendance_date = ?', [subject.id, date]);
  const byStudent = new Map(saved.map((r) => [r.student_id, r.status]));
  res.json({
    success: true,
    data: {
      subject,
      date,
      already_marked: saved.length > 0,
      students: roster.map((s) => ({ ...s, status: byStudent.get(s.id) || null })),
    },
  });
});

// POST /api/attendance  { subject_id, date, records: [{ student_id, status }] }
exports.saveSheet = asyncHandler(async (req, res) => {
  const { subject_id, date, records } = req.body;
  const subject = await getAllowedSubject(req.user, subject_id);
  if (!subject) return bad(res, 'Subject not found or not assigned to you', 403);
  if (!isISODate(date)) return bad(res, 'Date must be YYYY-MM-DD');
  if (date > today()) return bad(res, 'You cannot mark attendance for a future date');
  if (!Array.isArray(records) || !records.length) return bad(res, 'No attendance records were sent');

  const roster = new Set((await getRoster(subject)).map((s) => s.id));
  const rows = [];
  for (const r of records) {
    const sid = parseInt(r.student_id, 10);
    if (!roster.has(sid)) return bad(res, 'One of the students does not belong to this class');
    if (!STATUSES.includes(r.status)) return bad(res, 'Each student needs a status: Present, Absent or Late');
    rows.push([subject.id, sid, date, r.status, req.user.role, req.user.id]);
  }

  await pool.query(
    `INSERT INTO attendance (subject_id, student_id, attendance_date, status, marked_by_role, marked_by) VALUES ?
     ON DUPLICATE KEY UPDATE status = VALUES(status), marked_by_role = VALUES(marked_by_role), marked_by = VALUES(marked_by)`,
    [rows]
  );
  res.json({ success: true, message: `Attendance saved for ${rows.length} students` });
});

// GET /api/attendance/summary?subject_id=  -> per-student totals ("Late" counts as attended)
exports.getSummary = asyncHandler(async (req, res) => {
  const subject = await getAllowedSubject(req.user, req.query.subject_id);
  if (!subject) return bad(res, 'Subject not found or not assigned to you', 403);

  const roster = await getRoster(subject);
  const [counts] = await pool.query(
    `SELECT student_id, COUNT(*) AS total,
            SUM(status = 'Present') AS present, SUM(status = 'Late') AS late, SUM(status = 'Absent') AS absent
     FROM attendance WHERE subject_id = ? GROUP BY student_id`,
    [subject.id]
  );
  const byStudent = new Map(counts.map((c) => [c.student_id, c]));
  const students = roster.map((s) => {
    const c = byStudent.get(s.id);
    const total = c ? Number(c.total) : 0;
    const present = c ? Number(c.present) : 0;
    const late = c ? Number(c.late) : 0;
    const absent = c ? Number(c.absent) : 0;
    return { ...s, total, present, late, absent, percent: total ? Math.round(((present + late) / total) * 1000) / 10 : null };
  });
  const [[{ sessions }]] = await pool.query('SELECT COUNT(DISTINCT attendance_date) AS sessions FROM attendance WHERE subject_id = ?', [subject.id]);
  res.json({ success: true, data: { subject, sessions: Number(sessions), students } });
});
