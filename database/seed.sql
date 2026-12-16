USE student_management_db;

-- Sample departments (INSERT IGNORE makes this safe to re-run)
INSERT IGNORE INTO departments (id, department_name, department_code, description) VALUES
(1, 'Computer Science & Engineering', 'CSE', 'Software, algorithms, AI and systems engineering'),
(2, 'Electronics & Communication', 'ECE', 'Circuits, embedded systems and communication networks'),
(3, 'Mechanical Engineering', 'MECH', 'Design, thermodynamics and manufacturing'),
(4, 'Civil Engineering', 'CIVIL', 'Structures, construction and environmental engineering'),
(5, 'Business Administration', 'MBA', 'Management, finance and entrepreneurship'),
(6, 'Information Technology', 'IT', 'Web, cloud, data and information systems');

-- Sample students (fictional data)
INSERT IGNORE INTO students
 (id, student_id, full_name, email, phone, date_of_birth, gender, address, department_id, course, year_of_study, admission_date, status) VALUES
(1, 'STU20230001', 'Divya Pillai', 'divya.pillai@student.edusphere.local', '+91 9162275869', '2000-06-19', 'Female', '5, Gandhi Street, Tirunelveli, Tamil Nadu', 6, 'B.Tech Information Technology', 4, '2023-07-03', 'Active'),
(2, 'STU20260002', 'Priya Iyer', 'priya.iyer@student.edusphere.local', '+91 9773701293', '2000-04-21', 'Female', '74, Periyar Street, Tirunelveli, Tamil Nadu', 1, 'B.E. Computer Science', 1, '2026-01-02', 'Active'),
(3, 'STU20240003', 'Vikram Kumar', 'vikram.kumar@student.edusphere.local', '+91 9226478448', '2005-03-18', 'Male', '72, Nehru Street, Chennai, Tamil Nadu', 5, 'MBA Finance', 3, '2024-06-10', 'Active'),
(4, 'STU20230004', 'Sanjay Raman', 'sanjay.raman@student.edusphere.local', '+91 9633021001', '1999-10-07', 'Male', '100, Anna Street, Dindigul, Tamil Nadu', 5, 'MBA Finance', 4, '2023-08-19', 'Active'),
(5, 'STU20240005', 'Lakshmi Nair', 'lakshmi.nair@student.edusphere.local', '+91 9422390037', '2002-02-19', 'Female', '113, Anna Street, Dindigul, Tamil Nadu', 2, 'M.E. VLSI Design', 3, '2024-07-23', 'Active'),
(6, 'STU20260006', 'Revathi Raman', 'revathi.raman@student.edusphere.local', '+91 9552795162', '2004-03-16', 'Female', '86, Gandhi Street, Theni, Tamil Nadu', 1, 'B.E. Computer Science', 1, '2026-01-06', 'Active'),
(7, 'STU20260007', 'Deepika Reddy', 'deepika.reddy@student.edusphere.local', '+91 9200497933', '2006-02-27', 'Female', '61, Gandhi Street, Madurai, Tamil Nadu', 5, 'MBA Finance', 1, '2026-07-19', 'Inactive'),
(8, 'STU20260008', 'Swathi Krishnan', 'swathi.krishnan@student.edusphere.local', '+91 9124226753', '2005-11-12', 'Female', '46, Nehru Street, Chennai, Tamil Nadu', 6, 'B.Sc Data Science', 1, '2026-06-10', 'Active'),
(9, 'STU20240009', 'Ananya Iyer', 'ananya.iyer@student.edusphere.local', '+91 9633120015', '2002-07-13', 'Female', '22, Bharathi Street, Tirunelveli, Tamil Nadu', 3, 'B.E. Mechanical', 3, '2024-06-24', 'Active'),
(10, 'STU20260010', 'Ishita Nair', 'ishita.nair@student.edusphere.local', '+91 9189104138', '2005-04-05', 'Female', '20, Nehru Street, Trichy, Tamil Nadu', 6, 'B.Tech Information Technology', 1, '2026-01-12', 'Active'),
(11, 'STU20250011', 'Harish Krishnan', 'harish.krishnan@student.edusphere.local', '+91 9674012672', '1999-03-14', 'Male', '79, Periyar Street, Theni, Tamil Nadu', 2, 'M.E. VLSI Design', 2, '2025-01-10', 'Active'),
(12, 'STU20230012', 'Pranav Murugan', 'pranav.murugan@student.edusphere.local', '+91 9523183147', '2005-07-13', 'Male', '62, Bharathi Street, Madurai, Tamil Nadu', 5, 'BBA', 4, '2023-07-15', 'Active'),
(13, 'STU20240013', 'Karthik Iyer', 'karthik.iyer@student.edusphere.local', '+91 9209929256', '2004-10-02', 'Male', '73, Nehru Street, Chennai, Tamil Nadu', 4, 'B.E. Civil', 3, '2024-07-04', 'Active'),
(14, 'STU20240014', 'Revathi Kumar', 'revathi.kumar@student.edusphere.local', '+91 9370859703', '2005-03-21', 'Female', '78, Anna Street, Dindigul, Tamil Nadu', 1, 'M.Tech Artificial Intelligence', 3, '2024-08-20', 'Inactive'),
(15, 'STU20260015', 'Karthik Sharma', 'karthik.sharma@student.edusphere.local', '+91 9209723116', '2003-02-05', 'Male', '95, Anna Street, Dindigul, Tamil Nadu', 4, 'M.E. Structural Engineering', 1, '2026-07-16', 'Active'),
(16, 'STU20250016', 'Dinesh Kumar', 'dinesh.kumar@student.edusphere.local', '+91 9790326952', '1999-09-10', 'Male', '90, Anna Street, Theni, Tamil Nadu', 2, 'B.E. Electronics & Communication', 2, '2025-08-05', 'Active'),
(17, 'STU20250017', 'Sanjay Iyer', 'sanjay.iyer@student.edusphere.local', '+91 9946537260', '2002-10-26', 'Male', '104, Nehru Street, Tirunelveli, Tamil Nadu', 5, 'BBA', 2, '2025-07-21', 'Active'),
(18, 'STU20250018', 'Vikram Murugan', 'vikram.murugan@student.edusphere.local', '+91 9400023374', '1999-01-26', 'Male', '34, Nehru Street, Theni, Tamil Nadu', 4, 'M.E. Structural Engineering', 2, '2025-08-24', 'Active'),
(19, 'STU20240019', 'Lakshmi Raman', 'lakshmi.raman@student.edusphere.local', '+91 9319444228', '2006-04-11', 'Female', '80, Periyar Street, Madurai, Tamil Nadu', 2, 'M.E. VLSI Design', 3, '2024-01-08', 'Active'),
(20, 'STU20230020', 'Swathi Reddy', 'swathi.reddy@student.edusphere.local', '+91 9863959772', '2000-07-26', 'Female', '62, Nehru Street, Tirunelveli, Tamil Nadu', 6, 'B.Tech Information Technology', 4, '2023-08-22', 'Active'),
(21, 'STU20260021', 'Priya Das', 'priya.das@student.edusphere.local', '+91 9282540039', '2000-12-06', 'Female', '4, Nehru Street, Dindigul, Tamil Nadu', 4, 'B.E. Civil', 1, '2026-06-13', 'Inactive'),
(22, 'STU20250022', 'Revathi Krishnan', 'revathi.krishnan@student.edusphere.local', '+91 9958303050', '2001-01-01', 'Female', '68, Nehru Street, Tirunelveli, Tamil Nadu', 4, 'B.E. Civil', 2, '2025-08-05', 'Active'),
(23, 'STU20240023', 'Aditya Iyer', 'aditya.iyer@student.edusphere.local', '+91 9549911297', '2004-05-18', 'Male', '8, Anna Street, Dindigul, Tamil Nadu', 3, 'B.E. Mechanical', 3, '2024-09-25', 'Active'),
(24, 'STU20240024', 'Ishita Subramanian', 'ishita.subramanian@student.edusphere.local', '+91 9296610599', '1999-08-25', 'Female', '100, Nehru Street, Coimbatore, Tamil Nadu', 5, 'BBA', 3, '2024-06-17', 'Active'),
(25, 'STU20230025', 'Pranav Raman', 'pranav.raman@student.edusphere.local', '+91 9161012773', '2006-02-18', 'Male', '25, Anna Street, Madurai, Tamil Nadu', 5, 'BBA', 4, '2023-07-11', 'Active'),
(26, 'STU20230026', 'Dinesh Sharma', 'dinesh.sharma@student.edusphere.local', '+91 9757696806', '2000-08-11', 'Male', '89, Anna Street, Dindigul, Tamil Nadu', 5, 'BBA', 4, '2023-06-25', 'Active'),
(27, 'STU20250027', 'Ishita Iyer', 'ishita.iyer@student.edusphere.local', '+91 9547360632', '2002-08-05', 'Female', '51, Bharathi Street, Theni, Tamil Nadu', 6, 'B.Tech Information Technology', 2, '2025-01-18', 'Active'),
(28, 'STU20230028', 'Suresh Iyer', 'suresh.iyer@student.edusphere.local', '+91 9265835798', '2003-02-25', 'Male', '19, Anna Street, Coimbatore, Tamil Nadu', 4, 'M.E. Structural Engineering', 4, '2023-08-07', 'Inactive'),
(29, 'STU20250029', 'Meera Das', 'meera.das@student.edusphere.local', '+91 9340209114', '2001-11-27', 'Female', '91, Bharathi Street, Tirunelveli, Tamil Nadu', 1, 'B.E. Computer Science', 2, '2025-09-16', 'Active'),
(30, 'STU20250030', 'Sneha Iyer', 'sneha.iyer@student.edusphere.local', '+91 9694906926', '2004-01-11', 'Female', '57, Gandhi Street, Tirunelveli, Tamil Nadu', 3, 'M.E. Thermal Engineering', 2, '2025-07-03', 'Active');
