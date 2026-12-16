-- =====================================================================
-- EduSphere v2 upgrade: teachers, subjects, attendance, marks
-- Safe to run many times (CREATE TABLE IF NOT EXISTS).
-- The students.password_hash column is added by server/scripts/migrate.js
-- =====================================================================
USE student_management_db;

CREATE TABLE IF NOT EXISTS teachers (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  teacher_id    VARCHAR(30)  NOT NULL,
  full_name     VARCHAR(120) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  phone         VARCHAR(20)  NOT NULL,
  department_id INT UNSIGNED NOT NULL,
  designation   VARCHAR(80)  NULL,
  status        ENUM('Active','Inactive') NOT NULL DEFAULT 'Active',
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_teachers_email (email),
  UNIQUE KEY uq_teachers_tid (teacher_id),
  KEY idx_teachers_department (department_id),
  CONSTRAINT fk_teachers_department FOREIGN KEY (department_id)
    REFERENCES departments (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS subjects (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  subject_code  VARCHAR(20)  NOT NULL,
  subject_name  VARCHAR(120) NOT NULL,
  department_id INT UNSIGNED NOT NULL,
  year_of_study TINYINT UNSIGNED NOT NULL,
  teacher_id    INT UNSIGNED NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_subjects_code (subject_code),
  KEY idx_subjects_department (department_id),
  KEY idx_subjects_teacher (teacher_id),
  CONSTRAINT fk_subjects_department FOREIGN KEY (department_id)
    REFERENCES departments (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_subjects_teacher FOREIGN KEY (teacher_id)
    REFERENCES teachers (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS attendance (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  subject_id      INT UNSIGNED NOT NULL,
  student_id      INT UNSIGNED NOT NULL,
  attendance_date DATE         NOT NULL,
  status          ENUM('Present','Absent','Late') NOT NULL,
  marked_by_role  ENUM('admin','teacher') NOT NULL,
  marked_by       INT UNSIGNED NULL,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_attendance (subject_id, student_id, attendance_date),
  KEY idx_attendance_student (student_id, attendance_date),
  CONSTRAINT fk_attendance_subject FOREIGN KEY (subject_id)
    REFERENCES subjects (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_attendance_student FOREIGN KEY (student_id)
    REFERENCES students (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS marks (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  subject_id     INT UNSIGNED NOT NULL,
  student_id     INT UNSIGNED NOT NULL,
  exam_type      ENUM('Internal 1','Internal 2','Assignment','Model Exam','Semester') NOT NULL,
  marks_obtained DECIMAL(6,2) NOT NULL,
  max_marks      DECIMAL(6,2) NOT NULL DEFAULT 100,
  entered_by_role ENUM('admin','teacher') NOT NULL,
  entered_by     INT UNSIGNED NULL,
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_marks (subject_id, student_id, exam_type),
  KEY idx_marks_student (student_id),
  CONSTRAINT fk_marks_subject FOREIGN KEY (subject_id)
    REFERENCES subjects (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_marks_student FOREIGN KEY (student_id)
    REFERENCES students (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
