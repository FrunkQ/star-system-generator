/**
 * Where an AI request goes, and whether the settings are enough to make one ([[B153]]).
 *
 * The one place that answers "does this endpoint need a key?" and "can the site's own server reach it?".
 * A model on the GM's own machine or network can only be reached from the GM's browser: the site's server
 * would look for `localhost` on itself.
 */

export interface AiSettings {
  apiKey?: string;
  selectedModel?: string;
  apiEndpoint?: string;
}

const DEFAULT_ENDPOINT = 'https://openrouter.ai/api/v1';

const endpointOf = (s: AiSettings) => (s.apiEndpoint || DEFAULT_ENDPOINT).trim().replace(/\/+$/, '');

/** OpenRouter always wants a key; a local server usually has none, and any other host says so itself. */
export function endpointNeedsKey(url: string | undefined): boolean {
  return /openrouter\.ai/i.test(url || DEFAULT_ENDPOINT);
}

/** Enough is set to offer the AI button. */
export function aiIsSetUp(s: AiSettings): boolean {
  return !!s.apiKey || !endpointNeedsKey(s.apiEndpoint);
}

/** Is this address on the user's own machine or private network? */
export function isLocalAddress(url: string): boolean {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase().replace(/^\[|\]$/g, '');
  } catch {
    return false;
  }
  if (host === '::1' || /^(fc|fd|fe80)[0-9a-f]*:/.test(host)) return true;
  if (host.includes(':')) return false;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    const [a, b] = host.split('.').map(Number);
    return a === 127 || a === 10 || a === 0 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31);
  }
  return !host.includes('.') || /\.(local|lan|localhost)$/.test(host);
}

/**
 * Ask the chosen model for a streamed completion. A local model is asked straight from the browser. Everything
 * else, and any model when the app itself is being run locally, goes through the app's own `/api/generate`.
 */
export async function requestCompletion(
  settings: AiSettings,
  prompt: string,
  signal?: AbortSignal,
  pageUrl: string = window.location.href,
): Promise<Response> {
  const endpoint = endpointOf(settings);
  if (!isLocalAddress(endpoint) || isLocalAddress(pageUrl)) {
    return fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings, fullPrompt: prompt }),
      signal,
    });
  }

  if (!settings.selectedModel) throw new Error('No LLM model selected in settings.');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (settings.apiKey) headers['Authorization'] = `Bearer ${settings.apiKey}`;
  let response: Response;
  try {
    response = await fetch(`${endpoint}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: settings.selectedModel,
        messages: [{ role: 'user', content: prompt }],
        stream: true,
      }),
      signal,
    });
  } catch (e: any) {
    if (e?.name === 'AbortError') throw e;
    throw new Error(`Could not reach your local AI server at ${endpoint}. Is it running, and does it allow requests from this site (CORS)?`);
  }
  if (!response.ok) {
    throw new Error(`Your local AI server answered ${response.status}: ${(await response.text()).slice(0, 300) || response.statusText}`);
  }
  return response;
}
