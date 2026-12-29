import { catchError, map, of, timeout, type Observable } from 'rxjs';
import { validCatalog } from './billing.ts';
import type { LabTest } from './models';

export function loadCatalog(request: Observable<unknown>, fallback: readonly LabTest[], timeoutMs = 5000) {
  const local = { tests: [...fallback], source: 'local' as const };
  return request.pipe(
    timeout(timeoutMs),
    map(value => validCatalog(value) ? { tests: value, source: 'api' as const } : local),
    catchError(() => of(local))
  );
}
