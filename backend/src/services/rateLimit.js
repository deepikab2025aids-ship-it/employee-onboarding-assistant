const { getRedis } = require('../config/redis');
const buckets = new Map();
function aiRateLimit(req, res, next) {
  const key = `ai-limit:${req.user._id}`;
  const redis = getRedis();
  if (redis) {
    redis.incr(key).then(async count => {
      if (count === 1) await redis.expire(key, 60);
      if (count > 10) return res.status(429).json({ message: 'AI limit reached. Try again in a minute.' });
      next();
    }).catch(() => fallback());
    return;
  }
  fallback();
  function fallback() {
    const now = Date.now();
    let entry = buckets.get(key);
    if (!entry || entry.until < now) entry = { count: 0, until: now + 60000 };
    entry.count += 1; buckets.set(key, entry);
    if (entry.count > 10) return res.status(429).json({ message: 'AI limit reached. Try again in a minute.' });
    next();
  }
}
module.exports = aiRateLimit;
