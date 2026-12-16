const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const allow = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const { idParam, subjectRules } = require('../utils/validators');
const c = require('../controllers/subjectController');

router.use(auth);
router.get('/', allow('admin', 'teacher'), c.getSubjects);
router.post('/', allow('admin'), subjectRules, validate, c.createSubject);
router.put('/:id', allow('admin'), idParam, subjectRules, validate, c.updateSubject);
router.delete('/:id', allow('admin'), idParam, validate, c.deleteSubject);

module.exports = router;
