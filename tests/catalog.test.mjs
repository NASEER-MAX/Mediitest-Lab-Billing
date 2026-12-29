import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstValueFrom, of, throwError, NEVER } from 'rxjs';
import { loadCatalog } from '../src/app/catalog-loader.ts';
const fallback = [{id: 1, name: 'CBC', mrp: 400, b2b: 280}];
const remote = [{id: 2, name: 'Example', mrp: 200, b2b: 100}];
test('uses a valid API catalog', async () => {
  assert.deepEqual(await firstValueFrom(loadCatalog(of(remote), fallback)), {tests: remote, source: 'api'});
});
test('uses constants for invalid, failed and timed-out requests', async () => {
  for (const request of [of([]), of({}), throwError(() => new Error('unavailable')), NEVER]) {
    assert.deepEqual(await firstValueFrom(loadCatalog(request, fallback, 10)), {tests: fallback, source: 'local'});
  }
});
