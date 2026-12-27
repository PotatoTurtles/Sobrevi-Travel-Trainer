import test from 'node:test';
import assert from 'node:assert/strict';
import { createAI } from '../src/ai.js';

const hosted = {
  NODE_ENV: 'production', AI_PROVIDER: 'openai', AI_BASE_URL: 'https://example.invalid/v1/',
  AI_MODEL: 'mock-model', AI_API_KEY: 'test-only',
};

test('production disables generation by default and rejects incomplete or unsafe configurations', () => {
  assert.equal(createAI({ NODE_ENV: 'production' }).enabled, false);
  assert.throws(() => createAI({ AI_PROVIDER: 'unknown' }), /AI_PROVIDER/);
  assert.throws(() => createAI({ NODE_ENV: 'production', AI_PROVIDER: 'ollama' }), /OLLAMA_BASE_URL/);
  for (const name of ['AI_BASE_URL', 'AI_MODEL', 'AI_API_KEY']) {
    assert.throws(() => createAI({ ...hosted, [name]: ' ' }), new RegExp(name));
  }
  for (const url of ['http://example.invalid/v1', 'https://user:pass@example.invalid', 'https://example.invalid/?secret']) {
    assert.throws(() => createAI({ ...hosted, AI_BASE_URL: url }), /AI_BASE_URL/);
  }
});

test('development uses Ollama with its native request format and no provider credentials', async () => {
  const ai = createAI({ AI_API_KEY: 'unused' }, async (url, options) => {
    assert.equal(url, 'http://localhost:11434/api/generate');
    assert.equal(options.headers.Authorization, undefined);
    const body = JSON.parse(options.body);
    assert.equal(body.model, 'qwen3:1.7b');
    assert.equal(body.prompt, 'Test');
    assert.equal(body.think, false);
    assert.equal(body.format, 'json');
    assert.equal(body.options.num_predict, 100);
    return Response.json({ response: '{"ok":true}' });
  });
  assert.deepEqual(await ai.generate('Test', { json: true, tokens: 100 }), { ok: true });
});

test('hosted model returns trimmed text and JSON from chat completions', async () => {
  const ai = createAI(hosted, async (url, options) => {
    assert.equal(url, 'https://example.invalid/v1/chat/completions');
    assert.equal(options.headers.Authorization, 'Bearer test-only');
    assert.equal(options.redirect, 'error');
    const body = JSON.parse(options.body);
    assert.equal(body.model, 'mock-model');
    assert.deepEqual(body.messages, [{ role: 'user', content: 'Test' }]);
    const content = body.response_format?.type === 'json_object' ? '{"gists":["Coffee"]}' : '  Café. ';
    return Response.json({ choices: [{ message: { content } }] });
  });
  assert.equal(await ai.generate('Test'), 'Café.');
  assert.deepEqual(await ai.generate('Test', { json: true }), { gists: ['Coffee'] });
});

test('provider failures do not expose response bodies', async () => {
  const ai = createAI(hosted, async () => new Response('sensitive', { status: 429 }));
  await assert.rejects(ai.generate('Test'), { message: 'AI provider returned HTTP 429.' });
  const invalid = createAI({}, async () => Response.json({ response: 'malformed' }));
  await assert.rejects(invalid.generate('Test', { json: true }), /invalid JSON/);
});

test('Ollama gets time to warm up and respects server keep-alive', async t => {
  const deadlines = [];
  t.mock.method(AbortSignal, 'timeout', ms => { deadlines.push(ms); return new AbortController().signal; });
  const ai = createAI({ OLLAMA_NUM_THREADS: '2' }, async (_url, options) => {
    const body = JSON.parse(options.body);
    assert.equal(body.options.num_thread, 2);
    assert.equal('keep_alive' in body, false);
    return Response.json({ response: 'Bonjour.' });
  });
  await ai.generate('Test', { timeout: 30000 });
  assert.deepEqual(deadlines, [120000]);
  const override = createAI({ AI_TIMEOUT_MS: '180000' }, async () => Response.json({ response: 'Bonjour.' }));
  await override.generate('Test');
  assert.equal(deadlines.at(-1), 180000);
  assert.throws(() => createAI({ OLLAMA_NUM_THREADS: '0' }), /OLLAMA_NUM_THREADS/);
  assert.throws(() => createAI({ AI_TIMEOUT_MS: 'bad' }), /AI_TIMEOUT_MS/);
});
