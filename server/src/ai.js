function required(env, name) {
  const value = env[name]?.trim();
  if (!value) throw new Error(`${name} is required for the selected AI provider.`);
  return value;
}

function endpoint(value, variable, path, httpsOnly) {
  let url;
  try { url = new URL(value); } catch { throw new Error(`${variable} must be a valid URL.`); }
  if (url.username || url.password || url.search || url.hash ||
      !(httpsOnly ? ['https:'] : ['https:', 'http:']).includes(url.protocol)) {
    throw new Error(`${variable} must be an ${httpsOnly ? 'HTTPS' : 'HTTP(S)'} URL without credentials, query or fragment.`);
  }
  const base = url.pathname.replace(/\/+$/, '');
  url.pathname = base.endsWith(path) ? base : base + path;
  return url.href;
}

// Only trusted server configuration can choose the destination or set credentials.
export function createAI(env = process.env, send = fetch) {
  const production = env.NODE_ENV === 'production';
  const provider = env.AI_PROVIDER?.trim().toLowerCase() || (production ? 'disabled' : 'ollama');
  if (provider === 'disabled') return { enabled: false };
  if (!['ollama', 'openai'].includes(provider)) {
    throw new Error('AI_PROVIDER must be ollama, openai, or disabled.');
  }

  const hosted = provider === 'openai';
  const timeoutOverride = env.AI_TIMEOUT_MS === undefined ? undefined : Number(env.AI_TIMEOUT_MS);
  if (timeoutOverride !== undefined && (!Number.isInteger(timeoutOverride) || timeoutOverride < 1000 || timeoutOverride > 240000)) {
    throw new Error('AI_TIMEOUT_MS must be between 1000 and 240000.');
  }
  const threads = env.OLLAMA_NUM_THREADS === undefined ? undefined : Number(env.OLLAMA_NUM_THREADS);
  if (threads !== undefined && (!Number.isInteger(threads) || threads < 1 || threads > 128)) {
    throw new Error('OLLAMA_NUM_THREADS must be between 1 and 128.');
  }
  const model = hosted ? required(env, 'AI_MODEL') : env.OLLAMA_MODEL?.trim() || 'qwen3:1.7b';
  const url = hosted
    ? endpoint(required(env, 'AI_BASE_URL'), 'AI_BASE_URL', '/chat/completions', true)
    : endpoint(production ? required(env, 'OLLAMA_BASE_URL') : env.OLLAMA_BASE_URL?.trim() || 'http://localhost:11434',
      'OLLAMA_BASE_URL', '/api/generate', false);
  const headers = { 'Content-Type': 'application/json' };
  if (hosted) headers.Authorization = `Bearer ${required(env, 'AI_API_KEY')}`;

  async function generate(prompt, { json = false, temperature = 0.2, tokens = 40, timeout = 25000 } = {}) {
    const body = hosted ? {
      model, messages: [{ role: 'user', content: prompt }], stream: false, temperature,
      max_tokens: tokens,
      ...(json && { response_format: { type: 'json_object' } }),
    } : {
      model, prompt, stream: false, think: false,
      options: { temperature, num_predict: tokens, num_ctx: 512, ...(threads && { num_thread: threads }) },
      ...(json && { format: 'json' }),
    };
    const response = await send(url, {
      method: 'POST', headers, body: JSON.stringify(body),
      redirect: 'error', signal: AbortSignal.timeout(timeoutOverride ?? (hosted ? timeout : Math.max(timeout, 120000))),
    });
    if (!response.ok) throw new Error(`AI provider returned HTTP ${response.status}.`);
    const result = await response.json();
    const text = hosted ? result?.choices?.[0]?.message?.content : result?.response;
    if (typeof text !== 'string' || !text.trim()) throw new Error('AI provider returned no text.');
    if (!json) return text.trim();
    try { return JSON.parse(text); } catch { throw new Error('AI provider returned invalid JSON.'); }
  }

  return { enabled: true, generate };
}
