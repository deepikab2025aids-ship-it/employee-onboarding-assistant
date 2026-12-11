const router = require('express').Router();
const c = require('../controllers/taskController');
const { authenticate, requireRole } = require('../middleware/auth');
router.use(authenticate);
router.get('/', c.list);
router.post('/', requireRole('hr'), c.create);
router.patch('/:id', c.update);
module.exports = router;
