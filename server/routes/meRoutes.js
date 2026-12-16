const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const allow = require('../middleware/roleMiddleware');
const c = require('../controllers/meController');

router.use(auth, allow('student'));
router.get('/profile', c.profile);
router.get('/attendance', c.attendance);
router.get('/marks', c.marks);

module.exports = router;
