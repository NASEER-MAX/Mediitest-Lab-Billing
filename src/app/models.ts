export interface LabTest {
  id: number;
  name: string;
  mrp: number;
  b2b: number;
}
export interface BillItem {
  test: LabTest;
  price: number;
}

