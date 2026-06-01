// 管理后台 API — 查看所有用户和聊天记录
import { redis } from './_redis.js';

// 使用 SCAN 替代 KEYS（避免大数据量阻塞 Redis）
async function scanKeys(pattern) {
  const keys = [];
  let cursor = 0;
  do {
    const result = await redis('scan', cursor, 'match', pattern, 'count', 100);
    cursor = result[0];
    keys.push(...(result[1] || []));
  } while (cursor !== 0);
  return keys;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Key');
  if (req.method === 'OPTIONS') return res.status(200).end();

  // 验证管理员密钥
  const adminKey = req.headers['x-admin-key'];
  const validKey = process.env.ADMIN_KEY;
  if (!validKey) return res.status(500).json({ error: 'ADMIN_KEY not configured' });
  if (adminKey !== validKey) return res.status(401).json({ error: 'Unauthorized' });

  const { action, userId, botId } = req.query;

  try {
    // 列出所有用户
    if (action === 'users') {
      const userIds = await redis('smembers', 'users') || [];
      const users = [];

      // 批量获取用户信息和 bot 列表
      for (const uid of userIds) {
        const data = await redis('hgetall', `user:${uid}`);
        if (data) {
          const keys = await scanKeys(`msg:${uid}:*`);
          const botIds = keys.map(k => k.split(':').pop());
          data.botCount = botIds.length;
          data.botIds = botIds;
          users.push(data);
        }
      }

      // 按最后活跃时间排序
      users.sort((a, b) => (b.lastActive || '').localeCompare(a.lastActive || ''));
      return res.json({ users, total: users.length });
    }

    // 查看某个用户和某个 bot 的聊天记录
    if (action === 'chat') {
      if (!userId || !botId) return res.status(400).json({ error: 'userId and botId required' });
      const count = parseInt(req.query.limit) || 200;
      const key = `msg:${userId}:${botId}`;
      const raw = await redis('zrange', key, -count, -1);

      const messages = (raw || []).map(item => {
        try { return typeof item === 'string' ? JSON.parse(item) : item; }
        catch { return null; }
      }).filter(Boolean);

      return res.json({ userId, botId, messages, total: messages.length });
    }

    // 查看某个用户的所有 bot 聊天摘要
    if (action === 'summary') {
      if (!userId) return res.status(400).json({ error: 'userId required' });

      const keys = await scanKeys(`msg:${userId}:*`);
      const summary = [];

      for (const key of keys) {
        const bid = key.split(':').pop();
        const count = await redis('zcard', key);
        const lastMsgs = await redis('zrange', key, -1, -1);
        let lastMsg = null;
        if (lastMsgs && lastMsgs.length) {
          try { lastMsg = typeof lastMsgs[0] === 'string' ? JSON.parse(lastMsgs[0]) : lastMsgs[0]; } catch {}
        }
        summary.push({
          botId: bid,
          messageCount: count,
          lastMessage: lastMsg
        });
      }

      return res.json({ userId, bots: summary });
    }

    // 全局统计
    if (action === 'stats') {
      const userIds = await redis('smembers', 'users') || [];
      let totalMessages = 0;

      for (const uid of userIds) {
        const keys = await scanKeys(`msg:${uid}:*`);
        for (const key of keys) {
          const count = await redis('zcard', key);
          totalMessages += count;
        }
      }

      return res.json({
        totalUsers: userIds.length,
        totalMessages
      });
    }

    return res.status(400).json({ error: 'Unknown action. Use: users, chat, summary, stats' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
