import redisClient from "../config/redis.js";
import Logger from "../utils/logger.js";

class CacheService {
  constructor() {
    this.client = redisClient.getClient();
    this.hits = 0;
    this.misses = 0;
  }

  // ---------- GET ----------
  async get(key) {
    try {
      const data = await this.client.get(key);

      if (data) {
        this.hits++;
        Logger.info("Cache hit", { key });
        return JSON.parse(data);
      } else {
        this.misses++;
        return null;
      }
    } catch (error) {
      Logger.error("Cache GET failed", {
        key,
        error: error.message,
      });

      return null; // Fail silently
    }
  }

  // ---------- SET ----------
  async set(key, value, ttl = 60) {
    try {
      await this.client.set(key, JSON.stringify(value), { EX: ttl });

      Logger.info("Cache set", {
        key,
        ttl,
      });
    } catch (error) {
      Logger.error("Cache SET failed", {
        key,
        error: error.message,
      });
    }
  }

  // ---------- DELETE ----------
  async del(key) {
    try {
      await this.client.del(key);

      Logger.info("Cache invalidated", {
        key,
      });
    } catch (error) {
      Logger.error("Cache DEL failed", {
        key,
        error: error.message,
      });
    }
  }

  // ---------- CLEAR PATTERN ----------
  async clearPattern(pattern) {
    const keys = await this.client.keys(pattern);

    if (keys.length) {
      await this.client.del(keys);

      Logger.info("Cache cleared", {
        pattern,
      });
    }
  }

  getStats() {
    const total = this.hits + this.misses;

    return {
      hits: this.hits,
      misses: this.misses,
      hitRatio: total === 0 ? 0 : (this.hits / total) * 100,
    };
  }
}

export default new CacheService();
