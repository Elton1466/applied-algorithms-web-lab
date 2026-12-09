const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

const API_BASE_URL =
  env.VITE_API_URL || (env.DEV ? 'http://localhost:8000/api' : '/api');

const DEFAULT_TIMEOUT_MS = 8000;
const SOLVE_TIMEOUT_MS = 15000;

/**
 * Extract a human-readable message from FastAPI string or Pydantic 422 array errors.
 */
export function formatApiError(errBody, fallback) {
  if (!errBody || errBody.detail === undefined || errBody.detail === null) {
    return fallback;
  }
  const { detail } = errBody;
  if (typeof detail === 'string') {
    return detail.trim() || fallback;
  }
  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object') {
          const loc = Array.isArray(item.loc)
            ? item.loc.filter((part) => part !== 'body').join('.')
            : '';
          const msg = item.msg || JSON.stringify(item);
          return loc ? `${loc}: ${msg}` : msg;
        }
        return String(item);
      })
      .filter(Boolean);
    return messages.length > 0 ? messages.join('; ') : fallback;
  }
  if (typeof detail === 'object') {
    return detail.message || JSON.stringify(detail);
  }
  return String(detail);
}

export async function requestJson(path, options = {}, { timeoutMs = DEFAULT_TIMEOUT_MS, fetchImpl = fetch } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetchImpl(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
      signal: controller.signal,
    });
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error(`Request timed out after ${Math.round(timeoutMs / 1000)}s.`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const fallback = `API Error (${response.status})`;
    let detail = fallback;
    try {
      const errBody = await response.json();
      detail = formatApiError(errBody, fallback);
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(detail);
  }

  return response.json();
}

export async function checkHealth(fetchImpl = fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetchImpl(`${API_BASE_URL}/health`, { signal: controller.signal });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export function fetchPlagiarismPresets() {
  return requestJson('/plagiarism/presets');
}

export function analyzePlagiarism(payload) {
  return requestJson('/plagiarism/analyze', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchTspPresets() {
  return requestJson('/tsp/presets');
}

export function parseTspCsv(csvText) {
  return requestJson('/tsp/parse-csv', {
    method: 'POST',
    body: JSON.stringify({ csv_text: csvText }),
  });
}

export function solveTsp(payload) {
  return requestJson(
    '/tsp/solve',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    { timeoutMs: SOLVE_TIMEOUT_MS }
  );
}
