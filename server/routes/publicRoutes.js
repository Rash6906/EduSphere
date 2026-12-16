const router = require('express').Router();
const { param } = require('express-validator');
const validate = require('../middleware/validateMiddleware');
const c = require('../controllers/publicController');

router.get('/verify/:studentId', param('studentId').matches(/^[A-Za-z0-9-]{4,30}$/).withMessage('Invalid ID'), validate, c.verifyStudent);

module.exports = router;
