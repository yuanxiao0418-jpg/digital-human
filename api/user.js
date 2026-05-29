// 用户注册 / 查询
import { redis } from './_redis.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-User-Id');
  if (req.method === 'OPTIONS') return res.status(200).end();

  // 注册新用户
  if (req.method === 'POST') {
    const { userId } = req.body;
    if (!userId || typeof userId !== 'string' || userId.length < 4) {
      return res.status(400).json({ error: 'userId required (min 4 chars)' });
    }

    const key = `user:${userId}`;
    const exists = await redis('exists', key);

    if (exists) {
      // 用户已存在，返回信息
      const data = await redis('hgetall', key);
      return res.json({ userId, nickname: data.nickname || userId, createdAt: data.createdAt, exists: true });
    }

    // 创建新用户
    const now = new Date().toISOString();
    await redis('hset', key, {
      userId,
      nickname: userId,
      createdAt: now,
      lastActive: now
    });
    await redis('sadd', 'users', userId);

    return res.json({ userId, nickname: userId, createdAt: now, exists: false });
  }

  // 查询用户信息
  if (req.method === 'GET') {
    const userId = req.headers['x-user-id'];
    if (!userId) return res.status(400).json({ error: 'X-User-Id header required' });

    const key = `user:${userId}`;
    const exists = await redis('exists', key);
    if (!exists) return res.status(404).json({ error: 'User not found' });

    const data = await redis('hgetall', key);
    return res.json(data);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
