const { body, param } = require('express-validator');

const PHONE = /^\+?[0-9\s\-()]{7,15}$/;
const isPast = (value) => new Date(value) < new Date();

const idParam = [param('id').isInt({ min: 1 }).withMessage('Invalid id').toInt()];

const loginRules = [
  body('role').optional().isIn(['admin', 'teacher', 'student']).withMessage('Choose a valid role'),
  body('email').trim().notEmpty().withMessage('Email is required').bail().isEmail().withMessage('Enter a valid email address'),
  body('password').notEmpty().withMessage('Password is required'),
];

const passwordRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
    .matches(/[A-Za-z]/).withMessage('New password must contain a letter')
    .matches(/\d/).withMessage('New password must contain a number')
    .custom((v, { req }) => v !== req.body.currentPassword).withMessage('New password must be different from the current one'),
];

const studentRules = [
  body('full_name').trim().notEmpty().withMessage('Full name is required').bail()
    .isLength({ min: 2, max: 120 }).withMessage('Full name must be 2–120 characters'),
  body('email').trim().toLowerCase().notEmpty().withMessage('Email is required').bail()
    .isEmail().withMessage('Enter a valid email address').isLength({ max: 150 }),
  body('phone').trim().notEmpty().withMessage('Phone number is required').bail()
    .matches(PHONE).withMessage('Enter a valid phone number (7–15 digits, optional +)'),
  body('date_of_birth').trim().notEmpty().withMessage('Date of birth is required').bail()
    .isISO8601({ strict: true, strictSeparator: true }).withMessage('Use the format YYYY-MM-DD').bail()
    .custom(isPast).withMessage('Date of birth must be in the past'),
  body('gender').trim().isIn(['Male', 'Female', 'Other']).withMessage('Select a gender'),
  body('address').trim().notEmpty().withMessage('Address is required').bail()
    .isLength({ max: 255 }).withMessage('Address must be at most 255 characters'),
  body('department_id').isInt({ min: 1 }).withMessage('Select a department').toInt(),
  body('course').trim().notEmpty().withMessage('Course is required').bail()
    .isLength({ max: 120 }).withMessage('Course must be at most 120 characters'),
  body('year_of_study').isInt({ min: 1, max: 6 }).withMessage('Year of study must be between 1 and 6').toInt(),
  body('admission_date').trim().notEmpty().withMessage('Admission date is required').bail()
    .isISO8601({ strict: true, strictSeparator: true }).withMessage('Use the format YYYY-MM-DD'),
  body('status').trim().isIn(['Active', 'Inactive']).withMessage('Status must be Active or Inactive'),
];

const departmentRules = [
  body('department_name').trim().notEmpty().withMessage('Department name is required').bail()
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
  body('department_code').trim().toUpperCase().notEmpty().withMessage('Department code is required').bail()
    .matches(/^[A-Z0-9]{2,10}$/).withMessage('Code must be 2–10 letters or digits'),
  body('description').optional({ values: 'falsy' }).trim().isLength({ max: 255 }).withMessage('Description must be at most 255 characters'),
];

const teacherRules = [
  body('full_name').trim().notEmpty().withMessage('Full name is required').bail()
    .isLength({ min: 2, max: 120 }).withMessage('Full name must be 2–120 characters'),
  body('email').trim().toLowerCase().notEmpty().withMessage('Email is required').bail()
    .isEmail().withMessage('Enter a valid email address').isLength({ max: 150 }),
  body('phone').trim().notEmpty().withMessage('Phone number is required').bail()
    .matches(PHONE).withMessage('Enter a valid phone number (7–15 digits, optional +)'),
  body('department_id').isInt({ min: 1 }).withMessage('Select a department').toInt(),
  body('designation').optional({ values: 'falsy' }).trim().isLength({ max: 80 }).withMessage('Designation must be at most 80 characters'),
  body('status').optional().trim().isIn(['Active', 'Inactive']).withMessage('Status must be Active or Inactive'),
];

const subjectRules = [
  body('subject_code').trim().toUpperCase().notEmpty().withMessage('Subject code is required').bail()
    .matches(/^[A-Z0-9-]{2,20}$/).withMessage('Code must be 2–20 letters, digits or dashes'),
  body('subject_name').trim().notEmpty().withMessage('Subject name is required').bail()
    .isLength({ min: 2, max: 120 }).withMessage('Name must be 2–120 characters'),
  body('department_id').isInt({ min: 1 }).withMessage('Select a department').toInt(),
  body('year_of_study').isInt({ min: 1, max: 6 }).withMessage('Year must be between 1 and 6').toInt(),
  body('teacher_id').optional({ values: 'falsy' }).isInt({ min: 1 }).withMessage('Select a valid teacher').toInt(),
];

module.exports = { idParam, loginRules, passwordRules, studentRules, departmentRules, teacherRules, subjectRules };
