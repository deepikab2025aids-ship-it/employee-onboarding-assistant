const router = require('express').Router();
const c = require('../controllers/aiController');
const { authenticate } = require('../middleware/auth');
const limit = require('../services/rateLimit');
router.post('/chat', authenticate, limit, c.chat);
module.exports = router;
