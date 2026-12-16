-- EduSphere sample academic data
-- 1) Run the server setup/migrations first:
--      npm run db:setup
--      npm run db:upgrade
-- 2) Run `npm run seed:demo` from the server folder to create demo teachers
--    with properly bcrypt-hashed login passwords and the starter subject list.
-- 3) The statements below are optional extra subjects. They are idempotent.
USE student_management_db;

INSERT IGNORE INTO subjects (subject_code, subject_name, department_id, year_of_study, teacher_id)
SELECT 'CS301', 'Database Management Systems', d.id, 3, t.id
FROM departments d
JOIN teachers t ON t.email = 'teacher.cse@edusphere.local'
WHERE d.department_code = 'CSE';

INSERT IGNORE INTO subjects (subject_code, subject_name, department_id, year_of_study, teacher_id)
SELECT 'CS401', 'Artificial Intelligence', d.id, 4, t.id
FROM departments d
JOIN teachers t ON t.email = 'teacher.cse@edusphere.local'
WHERE d.department_code = 'CSE';

INSERT IGNORE INTO subjects (subject_code, subject_name, department_id, year_of_study, teacher_id)
SELECT 'IT301', 'Software Engineering', d.id, 3, t.id
FROM departments d
JOIN teachers t ON t.email = 'teacher.it@edusphere.local'
WHERE d.department_code = 'IT';

-- Verify records shown by the Teachers and Subjects pages:
SELECT t.teacher_id, t.full_name, t.email, t.phone, d.department_code, t.designation, t.status
FROM teachers t JOIN departments d ON d.id = t.department_id
ORDER BY d.department_code, t.full_name;

SELECT s.subject_code, s.subject_name, d.department_code, s.year_of_study,
       COALESCE(t.full_name, 'Unassigned') AS assigned_teacher
FROM subjects s
JOIN departments d ON d.id = s.department_id
LEFT JOIN teachers t ON t.id = s.teacher_id
ORDER BY d.department_code, s.year_of_study, s.subject_code;
