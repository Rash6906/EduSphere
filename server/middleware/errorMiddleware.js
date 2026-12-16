const notFound = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Multer (file upload) errors
  if (err.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Profile photo must be 2 MB or smaller' : err.message;
    return res.status(422).json({ success: false, message, errors: { profile_photo: message } });
  }
  if (err.field === 'profile_photo') {
    return res.status(422).json({ success: false, message: err.message, errors: { profile_photo: err.message } });
  }

  // MySQL errors
  if (err.code === 'ER_DUP_ENTRY') {
    const m = err.sqlMessage || '';
    let field = 'email';
    let message = 'A student with this email already exists';
    if (m.includes('department_code')) { field = 'department_code'; message = 'This department code is already in use'; }
    else if (m.includes('department_name')) { field = 'department_name'; message = 'This department name is already in use'; }
    else if (m.includes('student_id')) { field = 'student_id'; message = 'Student ID already exists'; }
    else if (m.includes('uq_teachers_tid')) { field = 'teacher_id'; message = 'Teacher ID already exists'; }
    else if (m.includes('teachers')) { message = 'A teacher with this email already exists'; }
    else if (m.includes('uq_subjects_code')) { field = 'subject_code'; message = 'This subject code is already in use'; }
    else if (m.includes('admins')) { message = 'An administrator with this email already exists'; }
    return res.status(409).json({ success: false, message, errors: { [field]: message } });
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    const isTeacher = (err.sqlMessage || '').includes('teacher_id');
    const message = isTeacher ? 'The selected teacher does not exist' : 'The selected department does not exist';
    return res.status(422).json({ success: false, message, errors: { [isTeacher ? 'teacher_id' : 'department_id']: message } });
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ success: false, message: 'This department is still in use by students, teachers or subjects. Move or delete them first.' });
  }

  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON in request body' });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    success: false,
    message: status >= 500 ? 'Something went wrong on the server' : err.message,
  });
};

module.exports = { notFound, errorHandler };
