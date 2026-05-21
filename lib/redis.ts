import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL;

interface GlobalRedis {
  redisClient: Redis | null;
  isRedisAvailable: boolean;
}

const globalForRedis = globalThis as unknown as {
  redisConfig?: GlobalRedis;
};

if (!globalForRedis.redisConfig) {
  globalForRedis.redisConfig = {
    redisClient: null,
    isRedisAvailable: false,
  };
}

const config = globalForRedis.redisConfig;

if (REDIS_URL && !config.redisClient) {
  try {
    const client = new Redis(REDIS_URL, {
      maxRetriesPerRequest: 1,
      connectTimeout: 2000,
      lazyConnect: true,
    });

    client.on("error", (err) => {
      console.warn("Redis Client Error:", err.message);
      config.isRedisAvailable = false;
    });

    client.on("connect", () => {
      console.log("Successfully connected to Redis server.");
      config.isRedisAvailable = true;
    });

    client.on("end", () => {
      config.isRedisAvailable = false;
    });

    config.redisClient = client;

    // Connect asynchronously
    client.connect().catch((err) => {
      console.warn("Redis Connection failed asynchronously:", err.message);
      config.isRedisAvailable = false;
    });
  } catch (error) {
    console.warn("Failed to initialize Redis client:", error);
    config.redisClient = null;
    config.isRedisAvailable = false;
  }
} else if (!REDIS_URL) {
  console.warn("REDIS_URL is not set. Caching is disabled. Falling back to direct database queries.");
}

export async function redisGet(key: string): Promise<string | null> {
  const client = config.redisClient;
  if (!client || !config.isRedisAvailable) return null;
  try {
    return await client.get(key);
  } catch (err) {
    console.warn(`Redis GET failed for key "${key}":`, err);
    return null;
  }
}

export async function redisSet(key: string, value: string, ttlSeconds?: number): Promise<void> {
  const client = config.redisClient;
  if (!client || !config.isRedisAvailable) return;
  try {
    if (ttlSeconds) {
      await client.set(key, value, "EX", ttlSeconds);
    } else {
      await client.set(key, value);
    }
  } catch (err) {
    console.warn(`Redis SET failed for key "${key}":`, err);
  }
}

export async function redisDel(key: string): Promise<void> {
  const client = config.redisClient;
  if (!client || !config.isRedisAvailable) return;
  try {
    await client.del(key);
  } catch (err) {
    console.warn(`Redis DEL failed for key "${key}":`, err);
  }
}
