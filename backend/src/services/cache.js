const { getRedis } = require('../config/redis');
const memory = new Map();
async function getOrSet(key, ttlSeconds, loader) {
  const redis = getRedis();
  if (redis) {
    try {
      const cached = await redis.get(key);
      if (cached) return JSON.parse(cached);
      const value = await loader();
      await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
      return value;
    } catch { /* fall through to database-backed loader */ }
  }
  const cached = memory.get(key);
  if (cached && cached.expires > Date.now()) return cached.value;
  const value = await loader();
  memory.set(key, { value, expires: Date.now() + ttlSeconds * 1000 });
  return value;
}
async function invalidate(key) {
  memory.delete(key);
  const redis = getRedis();
  if (redis) { try { await redis.del(key); } catch {} }
}
module.exports = { getOrSet, invalidate };
