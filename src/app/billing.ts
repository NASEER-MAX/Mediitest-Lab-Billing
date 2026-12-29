import type { BillItem, LabTest } from './models';
export function validCatalog(value: unknown): value is LabTest[] {
  if (!Array.isArray(value) || value.length === 0) return false;
  const ids = new Set<number>();
  return value.every((t: unknown) => {
    if (!t || typeof t !== 'object') return false;
    const x = t as Record<string, unknown>;
    if (!Number.isSafeInteger(x['id']) || (x['id'] as number) <= 0 || ids.has(x['id'] as number)
      || typeof x['name'] !== 'string' || !x['name'].trim()
      || typeof x['mrp'] !== 'number' || !Number.isFinite(x['mrp']) || x['mrp'] < 0
      || typeof x['b2b'] !== 'number' || !Number.isFinite(x['b2b']) || x['b2b'] < 0) return false;
    ids.add(x['id'] as number);
    return true;
  });
}
export function totals(items: readonly BillItem[], discount: number) {
  const mrp = Math.round(items.reduce((sum, item) => sum + item.test.mrp, 0) * 100) / 100;
  const subtotal = Math.round(items.reduce((sum, item) => sum + item.price, 0) * 100) / 100;
  const percent = Number.isFinite(discount) ? Math.min(100, Math.max(0, discount)) : 0;
  const total = Math.round(subtotal * (1 - percent / 100) * 100) / 100;
  return { mrp, subtotal, total, discountAmount: Math.round((subtotal - total) * 100) / 100 };
}

