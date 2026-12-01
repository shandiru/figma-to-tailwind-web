import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveApiBase } from '../src/services/apiConfig.js';

test('production supports a configured API subdomain as well as the same-origin proxy', () => {
  assert.equal(resolveApiBase({ production: true, configured: 'https://figmatocodeapi.directstack.tech/api/' }), 'https://figmatocodeapi.directstack.tech/api');
  assert.equal(resolveApiBase({ production: true }), '/api');
});
test('development supports the Vite proxy and a configured local backend', () => {
  assert.equal(resolveApiBase({ production: false }), '/api');
  assert.equal(resolveApiBase({ production: false, configured: '  http://localhost:5000/api/  ' }), 'http://localhost:5000/api');
});
