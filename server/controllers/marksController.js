const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { getAllowedSubject, getRoster } = require('../utils/access');

const EXAM_TYPES = ['Internal 1', 'Internal 2', 'Assignment', 'Model Exam', 'Semester'];
const bad = (res, message, status = 422) => res.status(status).json({ success: false, message });

exports.EXAM_TYPES = EXAM_TYPES;

// GET /api/marks?subject_id=&exam_type=
exports.getSheet = asyncHandler(async (req, res) => {
  const subject = await getAllowedSubject(req.user, req.query.subject_id);
  if (!subject) return bad(res, 'Subject not found or not assigned to you', 403);
  const examType = req.query.exam_type;
  if (!EXAM_TYPES.includes(examType)) return bad(res, 'Choose a valid exam type');

  const roster = await getRoster(subject);
  const [saved] = await pool.query(
    'SELECT student_id, marks_obtained, max_marks FROM marks WHERE subject_id = ? AND exam_type = ?', [subject.id, examType]
  );
  const byStudent = new Map(saved.map((r) => [r.student_id, r]));
  res.json({
    success: true,
    data: {
      subject,
      exam_type: examType,
      max_marks: saved.length ? Number(saved[0].max_marks) : null,
      students: roster.map((s) => {
        const m = byStudent.get(s.id);
        return { ...s, marks_obtained: m ? Number(m.marks_obtained) : null };
      }),
    },
  });
});

// POST /api/marks { subject_id, exam_type, max_marks, records: [{ student_id, marks_obtained }] }
// A blank mark removes the stored mark for that student.
exports.saveSheet = asyncHandler(async (req, res) => {
  const { subject_id, exam_type, records } = req.body;
  const max = Number(req.body.max_marks);
  const subject = await getAllowedSubject(req.user, subject_id);
  if (!subject) return bad(res, 'Subject not found or not assigned to you', 403);
  if (!EXAM_TYPES.includes(exam_type)) return bad(res, 'Choose a valid exam type');
  if (!Number.isFinite(max) || max <= 0 || max > 1000) return bad(res, 'Maximum marks must be between 1 and 1000');
  if (!Array.isArray(records)) return bad(res, 'No marks were sent');

  const roster = new Set((await getRoster(subject)).map((s) => s.id));
  const upserts = [];
  const removals = [];
  for (const r of records) {
    const sid = parseInt(r.student_id, 10);
    if (!roster.has(sid)) return bad(res, 'One of the students does not belong to this class');
    if (r.marks_obtained === '' || r.marks_obtained === null || r.marks_obtained === undefined) { removals.push(sid); continue; }
    const m = Number(r.marks_obtained);
    if (!Number.isFinite(m) || m < 0 || m > max) return bad(res, `Marks must be between 0 and ${max}`);
    upserts.push([subject.id, sid, exam_type, Math.round(m * 100) / 100, max, req.user.role, req.user.id]);
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    if (upserts.length) {
      await conn.query(
        `INSERT INTO marks (subject_id, student_id, exam_type, marks_obtained, max_marks, entered_by_role, entered_by) VALUES ?
         ON DUPLICATE KEY UPDATE marks_obtained = VALUES(marks_obtained), max_marks = VALUES(max_marks),
           entered_by_role = VALUES(entered_by_role), entered_by = VALUES(entered_by)`,
        [upserts]
      );
    }
    if (removals.length) {
      await conn.query('DELETE FROM marks WHERE subject_id = ? AND exam_type = ? AND student_id IN (?)', [subject.id, exam_type, removals]);
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
  res.json({ success: true, message: `Marks saved for ${upserts.length} students` });
});
