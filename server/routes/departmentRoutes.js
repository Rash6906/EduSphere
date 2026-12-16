const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const allow = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const { idParam, departmentRules } = require('../utils/validators');
const c = require('../controllers/departmentController');

router.use(auth, allow('admin'));

router.get('/', c.getDepartments);
router.post('/', departmentRules, validate, c.createDepartment);
router.put('/:id', idParam, departmentRules, validate, c.updateDepartment);
router.delete('/:id', idParam, validate, c.deleteDepartment);

module.exports = router;
