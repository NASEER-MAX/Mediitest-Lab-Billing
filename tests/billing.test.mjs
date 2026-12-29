import { test } from 'node:test';
import assert from 'node:assert/strict';
import { totals, validCatalog } from '../src/app/billing.ts';
const lab = { id: 1, name: 'CBC', mrp: 400, b2b: 280 };
test('validates catalog shape and unique IDs', () => {
  assert.equal(validCatalog([lab]), true);
  for (const value of [null, [], [lab, lab], [{...lab, mrp: -1}], [{...lab, name: ''}], [{...lab, b2b: NaN}]])
    assert.equal(validCatalog(value), false);
});
test('calculates discounts and rounds currency', () => {
  const result = totals([{test: lab, price: 350}], 10);
  assert.deepEqual(result, {mrp: 400, subtotal: 350, total: 315, discountAmount: 35});
});
test('clamps discount to valid range', () => {
  const items = [{test: lab, price: 400}];
  assert.equal(totals(items, 120).total, 0);
  assert.equal(totals(items, -5).total, 400);
  assert.equal(totals(items, NaN).total, 400);
});

