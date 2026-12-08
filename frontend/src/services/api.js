const API_BASE_URL =
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000/api' : '/api');

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  if (!response.ok) {
    let detail = `Erro na API (${response.status})`;
    try {
      const err = await response.json();
      detail = err.detail || detail;
    } catch {
      // ignore non-JSON error
    }
    throw new Error(detail);
  }

  return response.json();
}

export async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    return res.ok;
  } catch {
    return false;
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
  return requestJson('/tsp/solve', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
