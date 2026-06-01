// 聊天消息存储与读取
import { redis } from './_redis.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-User-Id');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(400).json({ error: 'X-User-Id header required' });

  // 保存消息
  if (req.method === 'POST') {
    const { botId, messages } = req.body;
    if (!botId || !messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'botId and messages[] required' });
    }

    const key = `msg:${userId}:${botId}`;
    const timestamp = Date.now();

    // 每条消息带时间戳存入 sorted set
    const pipelineCmds = [];
    for (let i = 0; i < messages.length; i++) {
      const m = messages[i];
      const score = timestamp + i;
      const value = JSON.stringify({ role: m.role, content: m.content, time: new Date().toISOString() });
      pipelineCmds.push(['zadd', key, score, value]);
    }

    // 保留最近 200 条
    pipelineCmds.push(['zremrangebyrank', key, 0, -201]);

    // 更新用户最后活跃时间
    pipelineCmds.push(['hset', `user:${userId}`, 'lastActive', new Date().toISOString()]);

    await redis(pipelineCmds);

    return res.json({ ok: true, saved: messages.length });
  }

  // 读取消息
  if (req.method === 'GET') {
    const { botId, limit } = req.query;
    if (!botId) return res.status(400).json({ error: 'botId required' });

    const key = `msg:${userId}:${botId}`;
    const count = parseInt(limit) || 100;
    const raw = await redis('zrange', key, -count, -1);

    const messages = (raw || []).map(item => {
      try { return typeof item === 'string' ? JSON.parse(item) : item; }
      catch { return null; }
    }).filter(Boolean);

    return res.json({ messages });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
