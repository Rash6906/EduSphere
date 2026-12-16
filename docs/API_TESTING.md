# API Testing Guide (Postman / curl)

Base URL (local): `http://localhost:5000/api`

All responses use one shape:

```json
{ "success": true, "message": "optional", "data": {}, "pagination": {} }
{ "success": false, "message": "what went wrong", "errors": { "field": "message" } }
```

Authentication uses an **httpOnly cookie** named `edusphere_token`. Postman stores it automatically after you
call **Login**, and sends it with every later request in the same collection.

## 0. Quick automatic test

```bash
cd server
npm run dev          # terminal 1
npm run test:smoke   # terminal 2 – runs 32 checks against the live API
```

## 1. Import the Postman collection

Postman → **Import** → choose `docs/EduSphere.postman_collection.json`. Run **Auth → Login** first.

## 2. Requests and expected results

| # | Request | Body / query | Expected |
|---|---------|--------------|----------|
| 1 | `GET /health` | – | 200 `database: "connected"` |
| 2 | `GET /students` (not logged in) | – | **401** `Authentication required` |
| 3 | `POST /auth/login` | `{"email":"admin@edusphere.local","password":"<your password>"}` | 200 + `Set-Cookie: edusphere_token` |
| 4 | `POST /auth/login` wrong password | `{"email":"admin@edusphere.local","password":"nope1234"}` | **401** `Incorrect email or password` |
| 5 | `GET /auth/me` | – | 200 `data.admin` |
| 6 | `POST /students` | form-data (see below) | **201** with generated `student_id` like `STU20250033` |
| 7 | `POST /students` same email again | same | **409** `A student with this email already exists` |
| 8 | `POST /students` invalid email/phone | `email=abc`, `phone=xyz` | **422** with `errors.email`, `errors.phone` |
| 9 | `GET /students?search=ananya` | – | 200, only matching rows |
| 10 | `GET /students?department=1&year=2&status=Active` | – | 200, filtered rows |
| 11 | `GET /students?page=2&limit=5&sortBy=full_name&order=asc` | – | 200, `pagination.page = 2` |
| 12 | `GET /students/:id` | – | 200 / **404** if missing |
| 13 | `PUT /students/:id` | form-data (all fields) | 200 `Student updated successfully` |
| 14 | `DELETE /students/:id` | – | 200 `Student deleted` |
| 15 | `GET /departments` | – | 200 with `student_count` |
| 16 | `POST /departments` | `{"department_name":"Physics","department_code":"PHY","description":"..."}` | 201 |
| 17 | `DELETE /departments/1` (has students) | – | **409** `This department still has students...` |
| 18 | `GET /dashboard/stats` | – | 200 `totalStudents, activeStudents, inactiveStudents, totalDepartments` |
| 19 | `GET /dashboard/department-stats` | – | 200 array `{name, code, students}` |
| 20 | `GET /dashboard/admission-trends` | – | 200 array `{month: "2025-07", students}` |
| 21 | `GET /dashboard/recent-students?limit=6` | – | 200 newest first |
| 22 | `POST /auth/logout` then `GET /auth/me` | – | 200, then **401** |

### Create student – form-data fields (Body → form-data)

`full_name`, `email`, `phone`, `date_of_birth` (YYYY-MM-DD), `gender` (Male/Female/Other), `address`,
`department_id`, `course`, `year_of_study` (1-6), `admission_date`, `status` (Active/Inactive),
and optionally `profile_photo` (File: JPG/PNG/WEBP, max 2 MB).

### curl example

```bash
# login and keep the cookie in cookies.txt
curl -c cookies.txt -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@edusphere.local","password":"YOUR_PASSWORD"}'

# list students, page 1
curl -b cookies.txt "http://localhost:5000/api/students?page=1&limit=5"
```

## 3. Database checks (MySQL Workbench / phpMyAdmin)

```sql
USE student_management_db;
SELECT COUNT(*) FROM students;                       -- read
SELECT * FROM students WHERE email LIKE '%smoke%';   -- insert check after a test
DELETE FROM departments WHERE id = 1;                -- must FAIL: foreign key restriction
```

## 4. Frontend test checklist (manual)

- [ ] Login: empty form shows errors; wrong password shows server error; correct login opens Dashboard
- [ ] Sidebar: every link opens its page; active item highlighted; collapse button works; drawer works on mobile width
- [ ] Add Student: required-field errors, invalid email/phone errors, duplicate email error, success toast, row appears in list
- [ ] Edit Student: form is pre-filled, change a field, save, list shows the new value
- [ ] Delete: confirmation modal appears; Cancel keeps the record; Delete removes it
- [ ] Search: typing filters from the server (watch the Network tab: `/api/students?search=...`)
- [ ] Filters + sort + pagination + Clear filters
- [ ] Theme toggle: switches the whole app; refresh keeps the choice; no flash of the wrong theme
- [ ] Responsive: check 1440px, 1024px, 768px, 390px widths – no horizontal page scroll

---

## v2 role checklist (manual)

| # | Do this | Expect |
|---|---------|--------|
| 1 | Sign in as a **teacher**, open `/students` in the address bar | Redirected to the dashboard |
| 2 | As teacher, `GET /api/students` in the browser | `403 You do not have permission to do this` |
| 3 | As teacher, choose a subject on Attendance | Only subjects assigned to that teacher are listed |
| 4 | As teacher, `POST /api/attendance` with another teacher's `subject_id` | `403 Subject not found or not assigned to you` |
| 5 | Sign in as a **student**, open `/students` or `/teachers` | Redirected to the dashboard |
| 6 | As student, `GET /api/attendance` or `/api/marks` | `403` (students only use `/api/me/*`) |
| 7 | As student, `GET /api/me/attendance` | Only that student's rows |
| 8 | As admin, create a student | Login details modal shows the one-time password |
| 9 | Sign in as that student with the shown password (Student tab) | Works; wrong role tab gives "Incorrect email or password" |
| 10 | Mark a student Inactive, then reload their session | Signed out ("This account is inactive") |
| 11 | Scan / open `/verify/<student id>` while signed out | Shows name, department, course and Valid / not active |
