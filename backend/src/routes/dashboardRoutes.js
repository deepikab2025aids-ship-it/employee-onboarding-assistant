const router = require('express').Router();
const c = require('../controllers/dashboardController');
const { authenticate, requireRole } = require('../middleware/auth');
router.get('/stats', authenticate, requireRole('hr'), c.stats);
module.exports = router;
