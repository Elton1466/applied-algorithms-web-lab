import test from 'node:test';
import assert from 'node:assert/strict';

import { checkHealth, formatApiError, requestJson } from '../src/services/api.js';

test('formatApiError formats FastAPI 422 array errors cleanly without [object Object]', () => {
  const err422 = {
    detail: [
      { loc: ['body', 'cities', 0, 'x'], msg: 'Input should be a finite number' },
      { loc: ['body', 'population_size'], msg: 'Input should be <= 300' },
    ],
  };
  const formatted = formatApiError(err422, 'Fallback');
  assert.equal(
    formatted,
    'cities.0.x: Input should be a finite number; population_size: Input should be <= 300'
  );
  assert.ok(!formatted.includes('[object Object]'));
});

test('formatApiError handles string details and fallbacks', () => {
  assert.equal(formatApiError({ detail: 'CSV invalid' }, 'Fallback'), 'CSV invalid');
  assert.equal(formatApiError({}, 'Fallback'), 'Fallback');
  assert.equal(formatApiError(null, 'Fallback'), 'Fallback');
});

test('requestJson surfaces structured 422 errors and enforces timeout', async () => {
  const mock422 = async () => ({
    ok: false,
    status: 422,
    json: async () => ({
      detail: [{ loc: ['body', 'documents', 0, 'text'], msg: 'Field must not be blank' }],
    }),
  });

  await assert.rejects(
    () => requestJson('/plagiarism/analyze', { method: 'POST' }, { fetchImpl: mock422 }),
    /documents\.0\.text: Field must not be blank/
  );

  const mockSlow = (_url, { signal }) =>
    new Promise((_resolve, reject) => {
      signal.addEventListener('abort', () => {
        const abortErr = new Error('aborted');
        abortErr.name = 'AbortError';
        reject(abortErr);
      });
    });

  await assert.rejects(
    () => requestJson('/tsp/solve', {}, { timeoutMs: 25, fetchImpl: mockSlow }),
    /Request timed out/
  );
});

test('checkHealth returns boolean based on response status', async () => {
  assert.equal(await checkHealth(async () => ({ ok: true })), true);
  assert.equal(await checkHealth(async () => ({ ok: false })), false);
  assert.equal(
    await checkHealth(async () => {
      throw new Error('offline');
    }),
    false
  );
});
