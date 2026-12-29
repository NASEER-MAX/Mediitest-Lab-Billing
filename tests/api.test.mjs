import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { validCatalog } from '../src/app/billing.ts';

test('local REST endpoint returns a valid catalog', async () => {
  const child = spawn(process.execPath, ['api.mjs'], {env: {...process.env, PORT: '0'}, stdio: ['ignore', 'pipe', 'pipe']});
  try {
    const [chunk] = await once(child.stdout, 'data');
    const address = chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
    assert.ok(address);
    const response = await fetch(address + '/api/tests');
    assert.equal(response.status, 200);
    const catalog = await response.json();
    assert.equal(validCatalog(catalog), true);
    assert.equal(catalog.length, 904);
  } finally { child.kill(); }
});


