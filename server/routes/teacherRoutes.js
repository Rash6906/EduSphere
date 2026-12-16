const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const allow = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const { idParam, teacherRules } = require('../utils/validators');
const c = require('../controllers/teacherController');

router.use(auth, allow('admin'));

router.get('/', c.getTeachers);
router.post('/', teacherRules, validate, c.createTeacher);
router.put('/:id', idParam, teacherRules, validate, c.updateTeacher);
router.post('/:id/reset-password', idParam, validate, c.resetPassword);
router.delete('/:id', idParam, validate, c.deleteTeacher);

module.exports = router;
