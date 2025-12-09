const redis = require("redis");

const redisClient = redis.createClient({
    url: process.env.REDIS_URL
});

redisClient.connect()
    .then(() => console.log("Redis connected"))
    .catch(err => console.error("Redis error:", err));

redisClient.on("error", (err) => {
    console.error("Redis Client Error", err);
});


exports.setKey = async (key, value, expireInSec = null) => {
    if (expireInSec) {
        await redisClient.set(key, value);
        await redisClient.expire(key, expireInSec);
    } else {
        await redisClient.set(key, value);
    }
}

exports.getKey = async (key) => {
    return await redisClient.get(key);
}

exports.updateKey = async (key, value) => {
    const exists = await redisClient.get(key);
    if (exists) {
        await redisClient.set(key, value);
    } else {
        await redisClient.set(key, value);
        await redisClient.expire(key, 3600);
    }
}