// Copyright 2026 Cloudsmith Ltd
'use strict';

const { spawnSync } = require('node:child_process');
const { publisher } = require('../../vss-extension.json');

const audience = 'marketplace.visualstudio.com';

// TFX accepts a session credential but has no --oidc flag. Follow Microsoft's
// exchange at https://github.com/microsoft/vscode-vsce/blob/main/src/oidc.ts.
async function requestToken(url, options, field, operation) {
  const response = await fetch(url, { ...options, redirect: 'error' });
  if (!response.ok) {
    throw new Error(`${operation} failed (HTTP ${response.status})`);
  }

  const result = await response.json().catch(() => null);
  const token = result?.[field];
  if (typeof token !== 'string' || !token || /\s/.test(token)) {
    throw new Error(`${operation} returned an invalid credential`);
  }
  console.log(`::add-mask::${token}`);
  return token;
}

async function publish(env, run = spawnSync) {
  const { ACTIONS_ID_TOKEN_REQUEST_URL, ACTIONS_ID_TOKEN_REQUEST_TOKEN, VSIX_FILE } = env;
  if (!ACTIONS_ID_TOKEN_REQUEST_URL || !ACTIONS_ID_TOKEN_REQUEST_TOKEN || !VSIX_FILE) {
    throw new Error('Publishing requires a VSIX and GitHub Actions OIDC with id-token: write');
  }

  const url = new URL(ACTIONS_ID_TOKEN_REQUEST_URL);
  url.searchParams.set('audience', audience);
  const identity = await requestToken(url, {
    headers: { Authorization: `Bearer ${ACTIONS_ID_TOKEN_REQUEST_TOKEN}` },
  }, 'value', 'GitHub OIDC request');

  const credential = await requestToken(`https://${audience}/_apis/gallery/token?api-version=7.2-preview.1`, {
    method: 'POST',
    headers: {
      Authorization: `FederatedToken ${identity}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ publisherName: publisher }),
  }, 'credential', 'Marketplace Trusted Publishing exchange');

  // Keep the credential out of workflow outputs and error messages.
  const result = run('pnpm', [
    'dlx', 'tfx-cli@0.24.2', 'extension', 'publish', '--vsix', VSIX_FILE, '--token', credential,
  ], { stdio: 'inherit' });
  if (result.status !== 0) {
    throw new Error('TFX failed to publish the VSIX');
  }
}

if (require.main === module) {
  publish(process.env).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = publish;
