# EduSphere UI fixes and sample data

## What changed
- Reworked the shared modal used by Teachers and Subjects. It now renders above the sticky app header, has a scrollable dialog body, and remains usable on short screens and mobile.
- Added subtle backdrop/dialog/page/table motion while respecting `prefers-reduced-motion`.
- Preserved the existing palette/theme variables and application workflows.

## Add sample teachers and subjects
The project already includes a safe demo-data script. It creates three sample teachers with bcrypt-hashed passwords and eight linked subjects, so the records can authenticate and display in the existing Teachers and Subjects pages.

From a terminal:
```bash
cd server
npm install
npm run db:setup
npm run db:upgrade
npm run seed:demo
```
Run `npm run seed:admin` first if the database does not yet have an administrator. The seed script expects the sample departments from `database/seed.sql` to exist.

Demo teacher login accounts (change these passwords before any public deployment):
- `teacher.cse@edusphere.local` / `Teacher@123`
- `teacher.it@edusphere.local` / `Teacher@123`
- `teacher.ece@edusphere.local` / `Teacher@123`

Optional extra subject rows and verification SELECT queries are in `database/sample_data.sql`. Import that file in phpMyAdmin after running `npm run seed:demo`.

## Important for deployment
- The local `server/.env` file is intentionally not included in this ZIP. Copy `server/.env.example` to `server/.env` for local development and fill in your own values.
- Do not upload `.env`, real student data, or demo credentials to a public repository.
- For a live deployment, set production database variables and a new random `JWT_SECRET` in the hosting provider's secret-variable settings.
- Demo records are fictional sample data. Remove them and change all passwords before using EduSphere with real students.
