const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const allow = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const upload = require('../utils/upload');
const { idParam, studentRules } = require('../utils/validators');
const c = require('../controllers/studentController');

router.use(auth, allow('admin'));

router.get('/', c.getStudents);
router.get('/:id', idParam, validate, c.getStudent);
// upload.single() runs first so multipart fields are available to the validators
router.post('/', upload.single('profile_photo'), studentRules, validate, c.createStudent);
router.put('/:id', upload.single('profile_photo'), idParam, studentRules, validate, c.updateStudent);
router.post('/:id/reset-password', idParam, validate, c.resetPassword);
router.delete('/:id', idParam, validate, c.deleteStudent);

module.exports = router;
