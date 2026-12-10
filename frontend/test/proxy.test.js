import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import proxy from '../api/evento.js';

const previousBackend = process.env.BACKEND_URL;
const authorized = { Authorization: 'Bearer test-token' };
const endpoint = 'https://frontend.example.com/api/evento';

beforeEach(() => {
  process.env.BACKEND_URL = 'https://backend.example.com';
});

afterEach(() => {
  if (previousBackend === undefined) delete process.env.BACKEND_URL;
  else process.env.BACKEND_URL = previousBackend;
});

test('requires authentication and allows only event methods', async (t) => {
  const upstream = t.mock.method(globalThis, 'fetch');
  const unauthenticated = await proxy.fetch(new Request(endpoint));
  const unsupported = await proxy.fetch(new Request(endpoint, { method: 'PUT', headers: authorized }));

  assert.equal(unauthenticated.status, 401);
  assert.equal(unauthenticated.headers.get('www-authenticate'), 'Bearer');
  assert.equal(unsupported.status, 405);
  assert.equal(unsupported.headers.get('allow'), 'GET, POST, DELETE');
  assert.equal(upstream.mock.callCount(), 0);
});

test('forwards the bearer token and relays the authentication error from Spring', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.href, 'https://backend.example.com/evento');
    assert.equal(options.method, 'GET');
    assert.equal(options.headers.get('authorization'), authorized.Authorization);
    assert.equal(options.headers.has('cookie'), false);
    assert.equal(options.redirect, 'error');
    return new Response(null, { status: 401, headers: { 'WWW-Authenticate': 'Bearer error="invalid_token"' } });
  });

  const response = await proxy.fetch(new Request(endpoint, { headers: { ...authorized, Cookie: 'session=demo' } }));

  assert.equal(response.status, 401);
  assert.equal(response.headers.get('www-authenticate'), 'Bearer error="invalid_token"');
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('forwards the POST JSON and preserves the created event response', async (t) => {
  const event = { titulo: 'Reunião de teste' };
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.pathname, '/evento');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.get('content-type'), 'application/json');
    assert.deepEqual(JSON.parse(options.body), event);
    return Response.json({ id: 42, ...event }, { status: 201 });
  });

  const response = await proxy.fetch(new Request(endpoint, {
    method: 'POST', headers: { ...authorized, 'Content-Type': 'application/json' }, body: JSON.stringify(event),
  }));

  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { id: 42, ...event });
});

test('forwards the DELETE id and returns an empty 204 response', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.href, 'https://backend.example.com/evento?id=42');
    assert.equal(options.method, 'DELETE');
    assert.equal(options.body, undefined);
    return new Response(null, { status: 204 });
  });

  const response = await proxy.fetch(new Request(`${endpoint}?id=42`, { method: 'DELETE', headers: authorized }));

  assert.equal(response.status, 204);
  assert.equal(await response.text(), '');
});

test('reports invalid configuration and an unavailable backend', async (t) => {
  const upstream = t.mock.method(globalThis, 'fetch', async () => {
    throw new TypeError('Connection refused');
  });
  process.env.BACKEND_URL = 'http://backend.example.com';

  const request = new Request(endpoint, { headers: authorized });
  assert.equal((await proxy.fetch(request)).status, 503);
  assert.equal(upstream.mock.callCount(), 0);

  process.env.BACKEND_URL = 'https://backend.example.com';
  assert.equal((await proxy.fetch(request)).status, 502);
  assert.equal(upstream.mock.callCount(), 1);
});
