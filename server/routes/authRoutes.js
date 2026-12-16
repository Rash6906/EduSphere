const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { loginRules, passwordRules } = require('../utils/validators');
const c = require('../controllers/authController');

router.post('/login', loginRules, validate, c.login);
router.get('/me', auth, c.me);
router.post('/logout', c.logout);
router.put('/password', auth, passwordRules, validate, c.changePassword);

module.exports = router;
