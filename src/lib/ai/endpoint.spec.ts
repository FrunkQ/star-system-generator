import { afterEach, describe, expect, it, vi } from 'vitest';
import { aiIsSetUp, isLocalAddress, requestCompletion } from './endpoint';

const SITE = 'https://star-system-generator.vercel.app/';
const OLLAMA = { apiKey: '', selectedModel: 'gemma4:12b', apiEndpoint: 'http://localhost:11434/v1' };

function stubFetch(impl: () => Promise<Response>) {
  const f = vi.fn((_url: string, _init: any) => impl());
  vi.stubGlobal('fetch', f);
  return f;
}
afterEach(() => vi.unstubAllGlobals());

describe('AI endpoint ([[B153]])', () => {
  it('offers the AI button for a local server with no key, but not for OpenRouter without one', () => {
    expect(aiIsSetUp(OLLAMA)).toBe(true);
    expect(aiIsSetUp({ apiKey: '', apiEndpoint: 'https://openrouter.ai/api/v1' })).toBe(false);
    expect(aiIsSetUp({})).toBe(false);
    expect(aiIsSetUp({ apiKey: 'sk-or-1', apiEndpoint: 'https://openrouter.ai/api/v1' })).toBe(true);
  });

  it('knows a local address from a public one', () => {
    for (const u of ['http://localhost:1234/v1', 'http://127.0.0.1:1', 'http://[::1]:11434/v1', 'http://192.168.1.9/v1', 'http://10.0.0.2', 'http://172.20.0.1', 'http://nas:11434', 'http://box.local/v1'])
      expect(isLocalAddress(u), u).toBe(true);
    for (const u of ['https://openrouter.ai/api/v1', 'https://api.example.com', 'http://172.32.0.1', 'http://8.8.8.8', 'https://fd.example.com', 'nonsense', ''])
      expect(isLocalAddress(u), u).toBe(false);
  });

  it('asks a local model straight from the browser, with no key header', async () => {
    const f = stubFetch(async () => new Response('data: [DONE]\n'));
    await requestCompletion(OLLAMA, 'Describe it', undefined, SITE);
    expect(f).toHaveBeenCalledTimes(1);
    const [url, init] = f.mock.calls[0];
    expect(url).toBe('http://localhost:11434/v1/chat/completions');
    expect(init.headers).not.toHaveProperty('Authorization');
    expect(JSON.parse(init.body)).toEqual({ model: 'gemma4:12b', messages: [{ role: 'user', content: 'Describe it' }], stream: true });
  });

  it('keeps hosted providers, and a locally run app, on the app server', async () => {
    const f = stubFetch(async () => new Response(''));
    await requestCompletion({ ...OLLAMA, apiKey: 'k', apiEndpoint: 'https://openrouter.ai/api/v1' }, 'p', undefined, SITE);
    await requestCompletion(OLLAMA, 'p', undefined, 'http://localhost:5173/');
    expect(f.mock.calls.map((c) => c[0])).toEqual(['/api/generate', '/api/generate']);
  });

  it('says what went wrong when the local server cannot be reached or refuses', async () => {
    stubFetch(async () => { throw new TypeError('Failed to fetch'); });
    await expect(requestCompletion(OLLAMA, 'p', undefined, SITE)).rejects.toThrow(/Could not reach your local AI server at http:\/\/localhost:11434\/v1/);
    stubFetch(async () => new Response('model not found', { status: 404 }));
    await expect(requestCompletion(OLLAMA, 'p', undefined, SITE)).rejects.toThrow(/404: model not found/);
  });

  it('passes a cancel through as a cancel', async () => {
    stubFetch(async () => { throw new DOMException('stop', 'AbortError'); });
    await expect(requestCompletion(OLLAMA, 'p', undefined, SITE)).rejects.toMatchObject({ name: 'AbortError' });
  });
});
