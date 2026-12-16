# Put EduSphere online (one free link)

This copy is already prepared: one Render service runs the API **and** the website together.

## 1. Export your data (XAMPP)
phpMyAdmin -> `student_management_db` -> Export -> Quick -> SQL -> Export.

## 2. Free cloud MySQL (TiDB Cloud Starter, MySQL-compatible, free quota)
(Aiven no longer offers a free MySQL plan, so use TiDB Cloud.)
Create a Starter instance, choose "MySQL Compatible", click Connect and generate the password.
Create a database named `student_management_db` (or use the default one and set DB_NAME to it).
Import the .sql file from step 1 with TiDB's Import page, MySQL Workbench or DBeaver.
Note host, port (4000), user (it has a prefix, e.g. abc123.root), password, database name.

## 3. Upload to GitHub
Create a new GitHub repo and upload everything in this folder (node_modules/.env are ignored).

## 4. Deploy on Render
Render -> New -> Blueprint (or Web Service) -> pick the repo. render.yaml fills most settings.
Set these 5 values when asked: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME.
(If you use a manual Web Service instead: Build `cd client && npm install && npm run build && cd ../server && npm install`, Start `cd server && npm start`, and add the env vars listed in render.yaml.)

## 5. Done
Your link is `https://<service-name>.onrender.com`. Log in with your existing admin/teacher/student accounts.
If your database has no admin, open Render -> Shell and run: `cd server && npm run seed:admin`
(set ADMIN_EMAIL / ADMIN_PASSWORD env vars first).

Notes
- Free Render sleeps after ~15 min idle; first load then takes 30-60 s. Open it before your demo.
- Uploaded student photos are lost on restart; re-upload after deploying.
- TiDB Starter scales to zero when idle and may take a few seconds on first use.
