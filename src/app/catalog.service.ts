import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DEFAULT_TESTS } from './catalog.constants';
import { loadCatalog } from './catalog-loader';

export const CATALOG_URL = '/api/tests';
@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);
  load() {
    return loadCatalog(this.http.get<unknown>(CATALOG_URL), DEFAULT_TESTS);
  }
}
