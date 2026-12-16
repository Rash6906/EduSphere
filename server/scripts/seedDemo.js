// OPTIONAL demo data so you can try every role straight away:
//   3 teachers, 8 subjects, a login for every student, 2 weeks of attendance and some marks.
// Run after: npm run db:upgrade  and  npm run seed:admin
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcrypt');
const pool = require('../config/db');

const TEACHER_PASSWORD = 'Teacher@123';
const STUDENT_PASSWORD = 'Student@123';

const TEACHERS = [
  { tid: 'TCH2020001', name: 'Dr. Meenakshi Sundaram', email: 'teacher.cse@edusphere.local', phone: '+91 9840011122', dept: 'CSE', designation: 'Associate Professor' },
  { tid: 'TCH2021002', name: 'Prof. Anand Kumar', email: 'teacher.it@edusphere.local', phone: '+91 9840033344', dept: 'IT', designation: 'Assistant Professor' },
  { tid: 'TCH2019003', name: 'Dr. Kavitha Rajan', email: 'teacher.ece@edusphere.local', phone: '+91 9840055566', dept: 'ECE', designation: 'Professor' },
];

const SUBJECTS = [
  ['CS101', 'Programming in C', 'CSE', 1, 'teacher.cse@edusphere.local'],
  ['CS201', 'Data Structures', 'CSE', 2, 'teacher.cse@edusphere.local'],
  ['IT101', 'Web Technologies', 'IT', 1, 'teacher.it@edusphere.local'],
  ['IT201', 'Database Systems', 'IT', 2, 'teacher.it@edusphere.local'],
  ['IT401', 'Cloud Computing', 'IT', 4, 'teacher.it@edusphere.local'],
  ['EC301', 'VLSI Design', 'ECE', 3, 'teacher.ece@edusphere.local'],
  ['EC201', 'Digital Electronics', 'ECE', 2, 'teacher.ece@edusphere.local'],
  ['ME301', 'Thermodynamics', 'MECH', 3, null],
];

const lastWeekdays = (n) => {
  const out = [];
  const d = new Date();
  while (out.length < n) {
    d.setDate(d.getDate() - 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) out.push(d.toISOString().slice(0, 10));
  }
  return out;
};

(async () => {
  try {
    const [depts] = await pool.query('SELECT id, department_code FROM departments');
    const dept = Object.fromEntries(depts.map((d) => [d.department_code, d.id]));

    const tHash = await bcrypt.hash(TEACHER_PASSWORD, 12);
    for (const t of TEACHERS) {
      if (!dept[t.dept]) { console.log(`Skipping ${t.email}: department ${t.dept} not found`); continue; }
      await pool.query(
        `INSERT IGNORE INTO teachers (teacher_id, full_name, email, phone, department_id, designation, password_hash)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [t.tid, t.name, t.email, t.phone, dept[t.dept], t.designation, tHash]
      );
    }
    const [teachers] = await pool.query('SELECT id, email FROM teachers');
    const teacherId = Object.fromEntries(teachers.map((t) => [t.email, t.id]));

    for (const [code, name, dcode, year, temail] of SUBJECTS) {
      if (!dept[dcode]) continue;
      await pool.query(
        'INSERT IGNORE INTO subjects (subject_code, subject_name, department_id, year_of_study, teacher_id) VALUES (?, ?, ?, ?, ?)',
        [code, name, dept[dcode], year, temail ? teacherId[temail] || null : null]
      );
    }

    const [{ affectedRows }] = await pool.query('UPDATE students SET password_hash = ? WHERE password_hash IS NULL', [await bcrypt.hash(STUDENT_PASSWORD, 12)]);

    const [subjects] = await pool.query('SELECT id, department_id, year_of_study, teacher_id FROM subjects');
    const days = lastWeekdays(10);
    let attRows = 0;
    let markRows = 0;
    for (const sub of subjects) {
      const [roster] = await pool.query(
        "SELECT id FROM students WHERE department_id = ? AND year_of_study = ? AND status = 'Active'",
        [sub.department_id, sub.year_of_study]
      );
      const att = [];
      const marks = [];
      for (const s of roster) {
        const skill = 0.45 + Math.random() * 0.5; // each student gets a rough "level"
        for (const day of days) {
          const r = Math.random();
          att.push([sub.id, s.id, day, r < 0.06 ? 'Late' : r < skill + 0.1 ? 'Present' : 'Absent', sub.teacher_id ? 'teacher' : 'admin', sub.teacher_id]);
        }
        marks.push([sub.id, s.id, 'Internal 1', Math.round(skill * 50 * 10) / 10, 50, 'admin', null]);
        marks.push([sub.id, s.id, 'Assignment', Math.min(25, Math.round(skill * 25 + Math.random() * 3)), 25, 'admin', null]);
      }
      if (att.length) { await pool.query('INSERT IGNORE INTO attendance (subject_id, student_id, attendance_date, status, marked_by_role, marked_by) VALUES ?', [att]); attRows += att.length; }
      if (marks.length) { await pool.query('INSERT IGNORE INTO marks (subject_id, student_id, exam_type, marks_obtained, max_marks, entered_by_role, entered_by) VALUES ?', [marks]); markRows += marks.length; }
    }

    console.log('Demo data ready.');
    console.log(`  Teachers : ${TEACHERS.map((t) => t.email).join(', ')}  /  password ${TEACHER_PASSWORD}`);
    console.log(`  Students : login with their own email (see Students page)  /  password ${STUDENT_PASSWORD}  (set for ${affectedRows} students who had none)`);
    console.log(`  Attendance rows tried: ${attRows}, marks rows tried: ${markRows}`);
    console.log('Change these demo passwords before using the site for real.');
  } catch (err) {
    console.error('Demo seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
