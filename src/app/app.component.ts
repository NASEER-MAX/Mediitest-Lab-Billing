import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CatalogService } from './catalog.service';
import { totals, validCatalog } from './billing';
import type { BillItem, LabTest } from './models';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html'
})
export class AppComponent {
  private readonly catalog = inject(CatalogService);
  readonly tests = signal<LabTest[]>([]);
  readonly source = signal<'loading' | 'api' | 'local'>('loading');
  readonly selected = signal<Set<number>>(new Set());
  readonly items = signal<BillItem[]>([]);
  readonly query = signal('');
  readonly limit = signal(10);
  readonly showMargin = signal(false);
  readonly editing = signal(false);
  readonly editQuery = signal('');
  readonly drafts = signal<LabTest[]>([]);
  readonly filtered = computed(() => this.tests().filter(t => t.name.toLowerCase().includes(this.query().trim().toLowerCase())));
  readonly visible = computed(() => this.filtered().slice(0, this.limit()));
  readonly selectedTests = computed(() => this.tests().filter(t => this.selected().has(t.id)));
  readonly selectedMrp = computed(() => this.selectedTests().reduce((s,t) => s+t.mrp,0));
  readonly margin = computed(() => this.selectedTests().reduce((s,t) => s+t.mrp-t.b2b,0));
  readonly editVisible = computed(() => this.drafts().filter(t => t.name.toLowerCase().includes(this.editQuery().toLowerCase())));
  discount = 0;
  patient = { name: '', mobile: '', age: null as number | null, gender: '', doctor: '' };
  readonly invoice = 'INV-' + Date.now().toString().slice(-9);
  readonly date = new Date();
  readonly currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
  constructor() { this.reload(); }
  reload() {
    this.source.set('loading');
    this.catalog.load().subscribe(result => {
      this.tests.set(result.tests.map(t => ({...t})));
      this.source.set(result.source);
      this.selected.set(new Set());
      this.limit.set(10);
    });
  }
  toggle(id: number) {
    this.selected.update(old => { const next = new Set(old); next.has(id) ? next.delete(id) : next.add(id); return next; });
  }
  clear() { this.selected.set(new Set()); }
  search(value: string) { this.query.set(value); this.limit.set(10); }
  add() {
    const chosen = this.selectedTests();
    this.items.update(old => [...old, ...chosen.filter(t => !old.some(i => i.test.id === t.id)).map(t => ({test: {...t}, price: t.mrp}))]);
    this.clear();
  }
  remove(id: number) { this.items.update(old => old.filter(i => i.test.id !== id)); }
  setPrice(id: number, value: number) {
    if (Number.isFinite(value) && value >= 0) this.items.update(old => old.map(i => i.test.id === id ? {...i, price: value} : i));
  }
  get summary() { return totals(this.items(), this.discount); }
  get billMargin() { return this.summary.total - this.items().reduce((s,i) => s+i.test.b2b,0); }
  openEdit() { this.drafts.set(this.tests().map(t => ({...t}))); this.editQuery.set(''); this.editing.set(true); }
  changeDraft(id: number, field: 'mrp' | 'b2b', value: number) {
    this.drafts.update(old => old.map(t => t.id === id ? {...t, [field]: value} : t));
  }
  draftsValid() { return validCatalog(this.drafts()); }
  saveDrafts() {
    if (!validCatalog(this.drafts())) return;
    this.tests.set(this.drafts().map(t => ({...t})));
    this.editing.set(false);
  }
  print() { window.print(); }
  download() {
    const s = this.summary;
    const lines = ['MEDITEST Diagnostics', this.invoice, this.date.toLocaleDateString('en-IN'),
      'Patient: ' + this.patient.name, 'Mobile: ' + this.patient.mobile,
      'Age: ' + (this.patient.age ?? ''), 'Gender: ' + this.patient.gender, 'Referred by: ' + this.patient.doctor,
      ...this.items().map(i => i.test.name + ' - ' + this.currency.format(i.price)),
      'Discount: ' + this.currency.format(s.discountAmount), 'Total: ' + this.currency.format(s.total)];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], {type:'text/plain;charset=utf-8'}));
    const a = document.createElement('a'); a.href = url; a.download = this.invoice + '.txt'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

