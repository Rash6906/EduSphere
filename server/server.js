require('dotenv').config();

const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mysql = require('mysql2/promise');
const pool = require('./config/db');
const { runUpgrade } = require('./scripts/migrate');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error('Missing or too-short JWT_SECRET. Copy .env.example to .env and set a long random value.');
  process.exit(1);
}

const app = express();
app.disable('x-powered-by');

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((o) => o.trim());
app.use(
  cors({
    origin: (origin, cb) => {
      // Unknown origins simply get no CORS headers, so the browser blocks them
      return cb(null, !origin || allowedOrigins.includes(origin));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Uploaded profile photos (images only, random file names)
app.use(
  '/uploads',
  (req, res, next) => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  },
  express.static(path.join(__dirname, 'uploads'))
);

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ success: true, message: 'EduSphere API is running', database: 'connected' });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Database connection failed' });
  }
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/departments', require('./routes/departmentRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/teachers', require('./routes/teacherRoutes'));
app.use('/api/subjects', require('./routes/subjectRoutes'));
app.use('/api/attendance', require('./routes/attendanceRoutes'));
app.use('/api/marks', require('./routes/marksRoutes'));
app.use('/api/me', require('./routes/meRoutes'));
app.use('/api/public', require('./routes/publicRoutes'));

// Production convenience: if the React app has been built (client/dist), serve it from this same server.
// Frontend and API then share one origin, which keeps the login cookie simple and secure.
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(path.join(clientDist, 'index.html'))) {
  app.use(express.static(clientDist));
  app.get(/^\/(?!api\/|uploads\/).*/, (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await pool.query('SELECT 1');
    console.log('MySQL connected');
  } catch (err) {
    console.error('MySQL connection failed:', err.message);
    console.error('Check DB_HOST / DB_USER / DB_PASSWORD / DB_NAME in server/.env and run: npm run db:setup');
    process.exit(1);
  }
  // Make sure the v2 tables exist (teachers, subjects, attendance, marks). Safe to repeat, never touches existing rows.
  try {
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT) || 3306, ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
      user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '', multipleStatements: true,
    });
    try { await runUpgrade(conn); } finally { await conn.end(); }
  } catch (err) {
    console.error('Database upgrade failed:', err.message);
    process.exit(1);
  }
  app.listen(PORT, () => console.log(`EduSphere API listening on http://localhost:${PORT}`));
})();
