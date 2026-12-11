const router = require('express').Router();
const c = require('../controllers/employeeController');
const { authenticate, requireRole } = require('../middleware/auth');
router.use(authenticate, requireRole('hr'));
router.get('/', c.list);
router.post('/', c.create);
module.exports = router;
