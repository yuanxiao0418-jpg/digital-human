// Upstash Redis REST client
// 环境变量: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN

export async function redis(...commands) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    throw new Error('Redis not configured. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel.');
  }

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(commands.length === 1 ? commands[0] : commands)
  });

  if (!resp.ok) {
    const err = await resp.text();
    throw new Error(`Redis error: ${err}`);
  }

  const data = await resp.json();
  return data.result;
}
