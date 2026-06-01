// Vercel Serverless Function — MiMo API Proxy
// 环境变量 MIMO_API_KEY 需要在 Vercel Dashboard 设置

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { messages } = req.body;
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages array required' });
  }

  // 限制消息数量，防止 token 超限
  const trimmedMessages = messages.slice(-50);

  const apiKey = process.env.MIMO_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'MIMO_API_KEY not configured' });
  }

  // SSE streaming
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  // 超时保护：60 秒后强制结束
  const timeout = setTimeout(() => {
    try {
      res.write(`data: ${JSON.stringify({ text: '\n\n[回答超时，请重试]' })}\n\n`);
      res.write('data: [DONE]\n\n');
      res.end();
    } catch {}
  }, 60000);

  try {
    const resp = await fetch('https://api.xiaomimimo.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'mimo-v2-flash',
        messages: trimmedMessages,
        stream: true,
        max_tokens: 1024
      })
    });

    if (!resp.ok) {
      const errText = await resp.text();
      clearTimeout(timeout);
      res.write(`data: ${JSON.stringify({ error: `API 错误 (${resp.status}): ${errText.slice(0, 200)}` })}\n\n`);
      res.write('data: [DONE]\n\n');
      return res.end();
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data: ')) continue;
        const data = trimmed.slice(6);
        if (data === '[DONE]') {
          clearTimeout(timeout);
          res.write('data: [DONE]\n\n');
          res.end();
          return;
        }
        try {
          const parsed = JSON.parse(data);
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) {
            res.write(`data: ${JSON.stringify({ text: delta })}\n\n`);
          }
        } catch {}
      }
    }

    clearTimeout(timeout);
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    clearTimeout(timeout);
    res.write(`data: ${JSON.stringify({ error: '网络错误: ' + err.message })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
}
