// Upstash Redis REST client
// 环境变量: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN

export async function redis(...commands) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    throw new Error('Redis not configured. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel.');
  }

  // Upstash REST API: 单条命令用 /command/args，多条用 pipeline
  // 如果传入的是 pipeline（多条命令），用 /pipeline 端点
  const isPipeline = commands.length > 1 || (commands.length === 1 && Array.isArray(commands[0]) && Array.isArray(commands[0][0]));

  let endpoint, body;
  if (isPipeline) {
    // pipeline 模式: 接收 [[cmd, ...args], [cmd, ...args]]
    const pipelineCmds = commands.length === 1 && Array.isArray(commands[0]) ? commands : [commands];
    endpoint = url + '/pipeline';
    body = JSON.stringify(pipelineCmds);
  } else {
    // 单条命令模式: 接收 [cmd, arg1, arg2]
    const cmd = commands[0];
    endpoint = url + '/' + cmd.join('/');
    body = undefined;
  }

  try {
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      ...(body ? { body } : {})
    });

    if (!resp.ok) {
      const err = await resp.text();
      console.error('[Redis] Error:', resp.status, err);
      throw new Error(`Redis error ${resp.status}: ${err}`);
    }

    const data = await resp.json();

    // pipeline 返回数组 [{result, error}, ...]，提取 result
    if (isPipeline && Array.isArray(data)) {
      return data.map(item => item.result ?? item);
    }
    return data.result;
  } catch (err) {
    if (err.message.startsWith('Redis error')) throw err;
    console.error('[Redis] Connection failed:', err.message);
    throw new Error('Redis connection failed: ' + err.message);
  }
}
