const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const allow = require('../middleware/roleMiddleware');
const c = require('../controllers/marksController');

router.use(auth, allow('admin', 'teacher'));
router.get('/', c.getSheet);
router.post('/', c.saveSheet);

module.exports = router;
