const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const allow = require('../middleware/roleMiddleware');
const c = require('../controllers/dashboardController');

router.use(auth, allow('admin'));

router.get('/stats', c.getStats);
router.get('/department-stats', c.getDepartmentStats);
router.get('/gender-stats', c.getGenderStats);
router.get('/year-stats', c.getYearStats);
router.get('/admission-trends', c.getAdmissionTrends);
router.get('/recent-students', c.getRecentStudents);

module.exports = router;
