// Automated API check. Start the server first (npm run dev), then run: npm run test:smoke
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 5000}`;
let cookie = '';
let passed = 0;
let failed = 0;

const call = async (method, url, body) => {
  const res = await fetch(BASE + url, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const set = res.headers.get('set-cookie');
  if (set && set.startsWith('edusphere_token=') && !set.startsWith('edusphere_token=;')) cookie = set.split(';')[0];
  let json = null;
  try { json = await res.json(); } catch (e) { /* no body */ }
  return { status: res.status, json };
};

const check = (name, cond, extra = '') => {
  if (cond) { passed++; console.log(`  PASS  ${name}`); }
  else { failed++; console.log(`  FAIL  ${name} ${extra}`); }
};

const stamp = Date.now();
const student = {
  full_name: 'Smoke Test Student', email: `smoke.${stamp}@test.local`, phone: '+91 9876543210',
  date_of_birth: '2003-04-15', gender: 'Female', address: '12 Test Street, Madurai',
  department_id: 1, course: 'B.E. Computer Science', year_of_study: 2, admission_date: '2024-07-01', status: 'Active',
};

(async () => {
  console.log(`Testing ${BASE}\n`);

  console.log('Health & auth');
  let r = await call('GET', '/api/health');
  check('GET /api/health returns 200 and database connected', r.status === 200 && r.json.database === 'connected');
  r = await call('GET', '/api/students');
  check('Protected route without login returns 401', r.status === 401);
  r = await call('POST', '/api/auth/login', { email: process.env.ADMIN_EMAIL, password: 'wrong-password-1' });
  check('Login with wrong password returns 401', r.status === 401);
  r = await call('POST', '/api/auth/login', { email: 'not-an-email', password: '' });
  check('Login with invalid input returns 422', r.status === 422);
  r = await call('POST', '/api/auth/login', { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
  check('Login with correct credentials returns 200', r.status === 200, JSON.stringify(r.json));
  r = await call('GET', '/api/auth/me');
  check('GET /api/auth/me returns the admin', r.status === 200 && r.json.data.user.email === process.env.ADMIN_EMAIL.toLowerCase());

  console.log('\nStudents CRUD');
  r = await call('POST', '/api/students', { ...student, email: 'bad-email', phone: 'abc' });
  check('Create with invalid email/phone returns 422', r.status === 422 && r.json.errors.email && r.json.errors.phone);
  r = await call('POST', '/api/students', student);
  check('Create student returns 201', r.status === 201, JSON.stringify(r.json));
  const id = r.json && r.json.data && r.json.data.id;
  check('Student ID auto-generated', !!(r.json.data && /^STU2024\d{4}$/.test(r.json.data.student_id)));
  r = await call('POST', '/api/students', student);
  check('Duplicate email returns 409', r.status === 409);
  r = await call('GET', `/api/students/${id}`);
  check('Read student returns 200', r.status === 200 && r.json.data.email === student.email);
  r = await call('PUT', `/api/students/${id}`, { ...student, full_name: 'Smoke Test Updated', status: 'Inactive' });
  check('Update student returns 200', r.status === 200 && r.json.data.full_name === 'Smoke Test Updated' && r.json.data.status === 'Inactive');
  r = await call('GET', '/api/students/99999999');
  check('Unknown student returns 404', r.status === 404);

  console.log('\nSearch, filter, sort, pagination');
  r = await call('GET', `/api/students?search=${encodeURIComponent('Smoke Test Updated')}`);
  check('Search finds the student', r.status === 200 && r.json.data.some((s) => s.id === id));
  r = await call('GET', '/api/students?status=Inactive&department=1&year=2');
  check('Filters work', r.status === 200 && r.json.data.every((s) => s.status === 'Inactive' && s.department_id === 1 && s.year_of_study === 2));
  r = await call('GET', '/api/students?page=1&limit=5&sortBy=full_name&order=asc');
  check('Pagination returns at most 5 rows with metadata', r.status === 200 && r.json.data.length <= 5 && r.json.pagination.limit === 5);
  r = await call('GET', `/api/students?search=${encodeURIComponent("' OR 1=1 --")}`);
  check('SQL injection attempt returns no rows', r.status === 200 && r.json.data.length === 0);

  console.log('\nDepartments');
  r = await call('GET', '/api/departments');
  check('List departments returns student_count', r.status === 200 && r.json.data.length > 0 && 'student_count' in r.json.data[0]);
  r = await call('POST', '/api/departments', { department_name: `Test Dept ${stamp}`, department_code: `T${String(stamp).slice(-6)}`, description: 'Temporary' });
  check('Create department returns 201', r.status === 201, JSON.stringify(r.json));
  const deptId = r.json && r.json.data && r.json.data.id;
  r = await call('PUT', `/api/departments/${deptId}`, { department_name: `Test Dept ${stamp} B`, department_code: `T${String(stamp).slice(-6)}`, description: 'Edited' });
  check('Update department returns 200', r.status === 200);
  r = await call('DELETE', '/api/departments/1');
  check('Deleting a department that has students is blocked (409)', r.status === 409);
  r = await call('DELETE', `/api/departments/${deptId}`);
  check('Deleting an empty department returns 200', r.status === 200);

  console.log('\nDashboard');
  for (const p of ['stats', 'department-stats', 'gender-stats', 'year-stats', 'admission-trends', 'recent-students']) {
    r = await call('GET', `/api/dashboard/${p}`);
    check(`GET /api/dashboard/${p}`, r.status === 200 && r.json.success === true);
  }

  console.log('\nCleanup & logout');
  r = await call('DELETE', `/api/students/${id}`);
  check('Delete student returns 200', r.status === 200);
  r = await call('GET', `/api/students/${id}`);
  check('Deleted student returns 404', r.status === 404);
  r = await call('POST', '/api/auth/logout');
  check('Logout returns 200', r.status === 200);
  cookie = '';
  r = await call('GET', '/api/auth/me');
  check('After logout /me returns 401', r.status === 401);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('Smoke test crashed (is the server running?):', e.message); process.exit(1); });
