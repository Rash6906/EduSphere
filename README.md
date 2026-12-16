# EduSphere – Student Management System (v2)

React + Vite + Tailwind (client), Node.js + Express (server), MySQL/MariaDB (XAMPP database `student_management_db`).

## What is new in v2

- **Three roles** with separate logins (pick the role on the sign-in page)

| Role | Can do |
|------|--------|
| **Admin** | Everything: students, teachers, subjects, departments, attendance, marks, ID cards, reports |
| **Teacher** | **Only** take attendance and enter marks, and only for the subjects assigned to them |
| **Student** | **Only view their own** profile, attendance, marks and ID card |

- **ID card generation**: standard 85.6 × 54 mm card (front and back) with photo and QR code. Print one card, or select a whole class and print a sheet. Use the browser's *Save as PDF* to get a file. Scanning the QR opens a public page that says whether the card is valid.
- **Teachers and subjects**: admin creates teachers (a random password is shown once) and assigns them to subjects. A subject's class = active students of the same department and year.
- **Attendance**: Present / Late / Absent per student per day, class summary with percentages (Late counts as attended).
- **Marks**: per subject and exam (Internal 1, Internal 2, Assignment, Model Exam, Semester) with a "out of" value.
- **New look**: plain paper-and-ink theme, solid cards, one blue accent, light and dark mode. No gradients, glow or stock "AI" symbols.
- Permissions are enforced **on the server** (not only hidden in the menu), and password hashes are never sent to the browser.

---

## Run it on Windows with XAMPP – step by step

### 0. One-time installs
1. **XAMPP** (you already have it).
2. **Node.js LTS** from https://nodejs.org (check with `node -v` in a terminal, should print v18 or higher).

### 1. Start MySQL in XAMPP
Open the **XAMPP Control Panel** and click **Start** next to **MySQL** only. You do **not** need Apache. Your database `student_management_db` (with `admins`, `departments`, `students`) is already there. It is kept as it is: v2 only *adds* things.

### 2. Set up the server
Open a terminal (PowerShell) inside the project folder:
```powershell
cd edusphere\server
npm install
copy .env.example .env
```
Open `server\.env` in a text editor and set:

| Variable | Value |
|----------|-------|
| `DB_PASSWORD` | leave **empty** (XAMPP's root user has no password by default) |
| `DB_NAME` | `student_management_db` |
| `JWT_SECRET` | a long random text. Create one with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | the admin login you want (password at least 8 characters) |

### 3. Create the admin (skip if you already have one in the `admins` table)
```powershell
npm run seed:admin
```

### 4. (Optional) Add demo data to try all three roles quickly
```powershell
npm run seed:demo
```
This creates 3 teachers, 8 subjects, sets a login for every student that has none, and adds 2 weeks of sample attendance and marks.
Demo logins: teachers `teacher.cse@edusphere.local`, `teacher.it@edusphere.local`, `teacher.ece@edusphere.local` with password `Teacher@123`; every student signs in with their own email (see the Students page) and password `Student@123`. **Change or delete demo accounts before real use.**

### 5. Start the server (leave this window open)
```powershell
npm run dev
```
You should see `MySQL connected`, then `Upgrade finished: teachers, subjects, attendance, marks are ready.`, then `EduSphere API listening on http://localhost:5000`.
(The first start automatically adds the new tables and the `students.password_hash` column to your XAMPP database. You can also run `npm run db:upgrade` yourself.)

### 6. Start the website (second terminal)
```powershell
cd edusphere\client
npm install
npm run dev
```
Open **http://localhost:5173** and sign in.

### Next time
Start MySQL in XAMPP, then run `npm run dev` in `server` and in `client`.

---

## First steps as admin

1. **Departments** → check yours.
2. **Teachers** → *Add Teacher*. A login password is shown **once**; copy it to the teacher.
3. **Subjects** → *Add Subject* (code, name, department, year) and pick the teacher.
4. **Students** → existing students have **no login yet**. Open a student → **Create login** (password shown once). New students get one automatically when you add them.
5. **ID Cards** (sidebar) → choose department/year, untick anyone you do not want, **Print**. For one student use the card icon in the Students table.
6. Edit the institution name, address and phone printed on the cards in `client/src/config.js`.

## How the roles are separated

- Login: `POST /api/auth/login` with `role` = `admin` | `teacher` | `student`. The token holds only `{ id, role }`; the account is re-read from MySQL on every request, so an inactive or deleted account is locked out immediately.
- Admin-only API: `/api/students`, `/api/departments`, `/api/teachers`, `/api/dashboard`, and subject create/edit/delete.
- Teacher + admin: `/api/attendance`, `/api/marks`, `GET /api/subjects`. A teacher is refused (403) for any subject not assigned to them.
- Student: `/api/me/*` only. Every query is filtered by the signed-in student's own id.
- Public: `GET /api/public/verify/:studentId` (name, ID, department, course, status only).

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `ECONNREFUSED` / cannot connect | MySQL is not started in the XAMPP Control Panel. |
| `Access denied for user 'root'` | You set a root password in XAMPP: put it in `DB_PASSWORD`. |
| `Missing or too-short JWT_SECRET` | Fill `JWT_SECRET` in `server/.env`. |
| MySQL won't start in XAMPP (port 3306 busy) | Stop other MySQL services, or change the port in XAMPP and set `DB_PORT` in `.env`. |
| `npm install` fails on `bcrypt` | Use Node 18/20/22 LTS, delete `node_modules`, run `npm install` again. |
| "Incorrect email or password" for a student | The student has no login yet (admin: student profile → *Create login*), or the wrong role tab is selected. |
| Teacher sees an empty subject list | The admin has not assigned a subject to that teacher (Subjects page). |
| ID card QR does not open on a phone | On `localhost` phones cannot reach it. After deploying, set `VITE_PUBLIC_URL` in `client/.env` and rebuild. |
| ID card colours missing when printing | In the print window turn on **Background graphics** and set Scale to 100%. |
| Port 5000 used | Set `PORT=5001` in `server/.env` and change the proxy target in `client/vite.config.js`. |

## API test

`npm run test:smoke` (server running) still checks the admin API. Role rules above were added in v2 and are covered by the manual checklist in `docs/API_TESTING.md`.

## Deployment, security notes

Unchanged from v1: one Express service can serve `client/dist` after `npm run build` in `client`. Set `NODE_ENV=production`, a new `JWT_SECRET`, `CLIENT_URL`, and `VITE_PUBLIC_URL`. Before real use add `helmet` and `express-rate-limit` (login and the public verify route).

Sample data is fictional.

## Look and feel (v2.1)

- Two colour themes, **Purple gradient** (default) and **Fresh blue**, each with light and dark mode.
  Switch them with the round swatches in the top bar, or under Settings > Appearance. The choice is remembered in the browser.
- All colours live as CSS variables at the top of `client/src/index.css`. Change a variable there to re-colour the whole app.
- The ID card (`client/src/components/IdCard.jsx`) is a portrait 54 x 85.6 mm card with photo, roll number, department,
  batch, a Code 39 barcode (front) and a QR verification code (back). College name, tagline, phone and website come from `client/src/config.js`.
- After unzipping, run `npm install` in both `server` and `client` (node_modules are not included).
