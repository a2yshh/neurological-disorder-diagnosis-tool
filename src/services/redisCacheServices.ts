// Redis-like date-indexed caching layer (frontend demo)

type CacheEntry = {
  value: any;
  expiresAt: number;
};

class RedisLikeCache {
  private store = new Map<string, CacheEntry>();

  private getDateKey() {
    return new Date().toISOString().split("T")[0]; // YYYY-MM-DD
  }

  private buildKey(namespace: string, id: string) {
    const date = this.getDateKey();
    return `${namespace}:${date}:${id}`;
  }

  set(namespace: string, id: string, value: any, ttlSeconds = 600) {
    const key = this.buildKey(namespace, id);
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
    return key;
  }

  get(namespace: string, id: string) {
    const key = this.buildKey(namespace, id);
    const entry = this.store.get(key);

    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return entry.value;
  }

  getAllForToday(namespace: string) {
    const date = this.getDateKey();
    const prefix = `${namespace}:${date}`;
    const results: any[] = [];

    this.store.forEach((entry, key) => {
      if (key.startsWith(prefix) && Date.now() < entry.expiresAt) {
        results.push(entry.value);
      }
    });

    return results;
  }
}

export const redisLikeCache = new RedisLikeCache();
