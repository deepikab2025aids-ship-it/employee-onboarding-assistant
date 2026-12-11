const Redis = require('ioredis');
let redis = null;
function getRedis() {
  if (!redis && process.env.REDIS_URL) {
    redis = new Redis(process.env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 1 });
    redis.on('error', () => {}); // Redis is an optimization; API remains available if it is down.
    redis.connect().catch(() => {});
  }
  return redis;
}
module.exports = { getRedis };
