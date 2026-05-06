"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.disconnectRedis = exports.connectRedis = exports.redis = void 0;
const redis_1 = require("redis");
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
exports.redis = (0, redis_1.createClient)({
    url: redisUrl,
});
exports.redis.on('error', (err) => {
    console.error('Redis Client Error:', err);
});
exports.redis.on('connect', () => {
    console.log('Redis Client Connected');
});
const connectRedis = async () => {
    if (!exports.redis.isOpen) {
        await exports.redis.connect();
    }
};
exports.connectRedis = connectRedis;
const disconnectRedis = async () => {
    if (exports.redis.isOpen) {
        await exports.redis.disconnect();
    }
};
exports.disconnectRedis = disconnectRedis;
exports.default = exports.redis;
//# sourceMappingURL=redis.js.map