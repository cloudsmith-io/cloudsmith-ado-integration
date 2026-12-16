'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const publish = require('../scripts/release/publish-marketplace');

const env = {
  ACTIONS_ID_TOKEN_REQUEST_URL: 'https://example.invalid/token?job=1',
  ACTIONS_ID_TOKEN_REQUEST_TOKEN: 'request-token',
  VSIX_FILE: 'dist/extension.vsix',
};

test('publishes the existing VSIX using a masked Marketplace session credential', async (t) => {
  const log = t.mock.method(console, 'log', () => {});
  const request = t.mock.method(global, 'fetch', async (url, options) => {
    assert.equal(options.redirect, 'error');
    if (url instanceof URL) {
      assert.equal(url.href, 'https://example.invalid/token?job=1&audience=marketplace.visualstudio.com');
      assert.equal(options.headers.Authorization, 'Bearer request-token');
      return Response.json({ value: 'identity' });
    }
    assert.equal(url, 'https://marketplace.visualstudio.com/_apis/gallery/token?api-version=7.2-preview.1');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.Authorization, 'FederatedToken identity');
    assert.deepEqual(JSON.parse(options.body), { publisherName: 'Cloudsmith' });
    return Response.json({ credential: 'session' });
  });
  const run = t.mock.fn(() => ({ status: 0 }));
  await publish(env, run);
  assert.equal(request.mock.callCount(), 2);
  assert.deepEqual(log.mock.calls.map(call => call.arguments[0]), ['::add-mask::identity', '::add-mask::session']);
  assert.equal(run.mock.callCount(), 1);
  assert.deepEqual(run.mock.calls[0].arguments.slice(0, 2), ['pnpm', [
    'dlx', 'tfx-cli@0.23.4', 'extension', 'publish', '--vsix', env.VSIX_FILE, '--token', 'session',
  ]]);
});

test('missing identity, rejected exchange and malformed credentials stop publication', async (t) => {
  t.mock.method(console, 'log', () => {});
  const run = t.mock.fn();
  const request = t.mock.method(global, 'fetch', async () => Response.json({ value: 'identity' }));
  await assert.rejects(publish({}, run), /id-token: write/);
  assert.equal(request.mock.callCount(), 0);

  for (const response of [new Response('denied', { status: 403 }), new Response('invalid'), Response.json({ credential: '' })]) {
    request.mock.mockImplementationOnce(async () => response, request.mock.callCount() + 1);
    await assert.rejects(publish(env, run), /Marketplace Trusted Publishing exchange/);
  }
  assert.equal(run.mock.callCount(), 0);
});
