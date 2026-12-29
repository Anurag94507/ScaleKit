export type Batch = {
  batch: string;
  expiry: string;
  qty: number;
  purchase: number;
};

export type Medicine = {
  id: string;
  name: string;
  generic: string;
  manufacturer: string;
  category: string;
  sku: string;
  barcode: string;
  form: string;
  pack: string;
  price: number;
  taxRate: number;
  rx: boolean;
  reorder: number;
  supplier: string;
  batches: Batch[];
  note: string;
};

export type OrderLine = {
  medicineId: string;
  name: string;
  qty: number;
  price: number;
  taxRate: number;
  batch: string;
};

export type PharmacyOrder = {
  id: string;
  customer: string;
  phone: string;
  address: string;
  lines: OrderLine[];
  subtotal: number;
  gst: number;
  total: number;
  status: 'new' | 'packing' | 'ready' | 'completed' | 'cancelled';
  payment: string;
  channel: 'Storefront' | 'POS';
  createdAt: string;
  invoiceNo?: string;
};

export type Prescription = {
  id: string;
  customer: string;
  note: string;
  status: 'pending' | 'approved' | 'query';
  createdAt: string;
};

export type AuditEntry = { id: string; at: string; action: string; detail: string };

export const categories = [
  'All',
  'Pain relief',
  'Cold & flu',
  'Gut health',
  'Vitamins',
  'Diabetes care',
  'Skin care',
  'First aid'
];

export const seedMedicines: Medicine[] = [
  {
    id: 'm1',
    name: 'Paracetamol 650',
    generic: 'Paracetamol 650 mg',
    manufacturer: 'Cipla',
    category: 'Pain relief',
    sku: 'MED-PAR-650',
    barcode: '8901234500011',
    form: 'Tablet',
    pack: '10 tablets',
    price: 42,
    taxRate: 12,
    rx: false,
    reorder: 40,
    supplier: 'Northline Distributors',
    note: 'Fever and mild pain relief.',
    batches: [
      { batch: 'P24A', expiry: '2027-04-30', qty: 86, purchase: 28 },
      { batch: 'P25C', expiry: '2028-02-28', qty: 120, purchase: 30 }
    ]
  },
  {
    id: 'm2',
    name: 'Amoxicillin 500',
    generic: 'Amoxicillin 500 mg',
    manufacturer: 'Sun Pharma',
    category: 'Cold & flu',
    sku: 'MED-AMX-500',
    barcode: '8901234500028',
    form: 'Capsule',
    pack: '10 capsules',
    price: 118,
    taxRate: 12,
    rx: true,
    reorder: 30,
    supplier: 'Northline Distributors',
    note: 'Prescription antibiotic. No substitution advice is given in this demo.',
    batches: [
      { batch: 'A23F', expiry: '2027-01-31', qty: 18, purchase: 82 },
      { batch: 'A24K', expiry: '2027-11-30', qty: 64, purchase: 85 }
    ]
  },
  {
    id: 'm3',
    name: 'Cetirizine 10',
    generic: 'Cetirizine hydrochloride 10 mg',
    manufacturer: 'Dr. Reddy’s',
    category: 'Cold & flu',
    sku: 'MED-CET-010',
    barcode: '8901234500035',
    form: 'Tablet',
    pack: '10 tablets',
    price: 36,
    taxRate: 12,
    rx: false,
    reorder: 50,
    supplier: 'Mediline Wholesale',
    note: 'Antihistamine for allergy symptoms.',
    batches: [{ batch: 'C25B', expiry: '2027-09-30', qty: 210, purchase: 22 }]
  },
  {
    id: 'm4',
    name: 'Pantoprazole 40',
    generic: 'Pantoprazole sodium 40 mg',
    manufacturer: 'Alkem',
    category: 'Gut health',
    sku: 'MED-PAN-040',
    barcode: '8901234500042',
    form: 'Tablet',
    pack: '15 tablets',
    price: 132,
    taxRate: 12,
    rx: true,
    reorder: 25,
    supplier: 'Mediline Wholesale',
    note: 'Acidity and reflux management.',
    batches: [
      { batch: 'D24X', expiry: '2026-12-31', qty: 12, purchase: 96 },
      { batch: 'D25M', expiry: '2027-08-31', qty: 72, purchase: 99 }
    ]
  },
  {
    id: 'm5',
    name: 'Metformin 500',
    generic: 'Metformin hydrochloride 500 mg',
    manufacturer: 'USV',
    category: 'Diabetes care',
    sku: 'MED-MET-500',
    barcode: '8901234500059',
    form: 'Tablet',
    pack: '20 tablets',
    price: 78,
    taxRate: 5,
    rx: true,
    reorder: 40,
    supplier: 'Apex Pharma Supply',
    note: 'Type 2 diabetes management.',
    batches: [{ batch: 'M24T', expiry: '2027-06-30', qty: 34, purchase: 54 }]
  },
  {
    id: 'm6',
    name: 'Vitamin D3 60K',
    generic: 'Cholecalciferol 60,000 IU',
    manufacturer: 'Mankind',
    category: 'Vitamins',
    sku: 'MED-VD3-60K',
    barcode: '8901234500066',
    form: 'Sachet',
    pack: '4 sachets',
    price: 96,
    taxRate: 12,
    rx: false,
    reorder: 30,
    supplier: 'Apex Pharma Supply',
    note: 'Weekly vitamin D supplement.',
    batches: [
      { batch: 'V24Q', expiry: '2027-03-31', qty: 58, purchase: 68 },
      { batch: 'V25R', expiry: '2028-03-31', qty: 90, purchase: 70 }
    ]
  },
  {
    id: 'm7',
    name: 'ORS electrolyte',
    generic: 'Oral rehydration salts',
    manufacturer: 'FDC',
    category: 'Gut health',
    sku: 'MED-ORS-200',
    barcode: '8901234500073',
    form: 'Powder',
    pack: '200 ml sachet',
    price: 22,
    taxRate: 5,
    rx: false,
    reorder: 60,
    supplier: 'Northline Distributors',
    note: 'Rehydration for dehydration from heat or illness.',
    batches: [{ batch: 'O25A', expiry: '2027-07-31', qty: 148, purchase: 14 }]
  },
  {
    id: 'm8',
    name: 'Salbutamol inhaler',
    generic: 'Salbutamol 100 mcg/dose',
    manufacturer: 'Cipla',
    category: 'Cold & flu',
    sku: 'MED-SAL-100',
    barcode: '8901234500080',
    form: 'Inhaler',
    pack: '200 doses',
    price: 248,
    taxRate: 12,
    rx: true,
    reorder: 15,
    supplier: 'Mediline Wholesale',
    note: 'Prescription inhaler. Demo only.',
    batches: [{ batch: 'S24L', expiry: '2027-02-28', qty: 22, purchase: 192 }]
  },
  {
    id: 'm9',
    name: 'Antiseptic cream',
    generic: 'Povidone iodine 5% w/w',
    manufacturer: 'Win Medicare',
    category: 'First aid',
    sku: 'MED-ANT-020',
    barcode: '8901234500097',
    form: 'Cream',
    pack: '20 g tube',
    price: 68,
    taxRate: 12,
    rx: false,
    reorder: 25,
    supplier: 'Apex Pharma Supply',
    note: 'Minor cuts and grazes.',
    batches: [{ batch: 'N25C', expiry: '2027-12-31', qty: 44, purchase: 46 }]
  },
  {
    id: 'm10',
    name: 'SPF 50 sunscreen',
    generic: 'Broad-spectrum sunscreen',
    manufacturer: 'Derma Lab',
    category: 'Skin care',
    sku: 'MED-SPF-050',
    barcode: '8901234500103',
    form: 'Lotion',
    pack: '50 ml',
    price: 395,
    taxRate: 18,
    rx: false,
    reorder: 12,
    supplier: 'Derma Lab Direct',
    note: 'Daily UV protection.',
    batches: [{ batch: 'U25D', expiry: '2027-10-31', qty: 9, purchase: 310 }]
  }
];

export const seedPrescriptions: Prescription[] = [
  {
    id: 'RX-2041',
    customer: 'Meera Iyer',
    note: 'Photo of a prescription for Amoxicillin 500, 10 capsules.',
    status: 'pending',
    createdAt: 'Today, 09:12'
  },
  {
    id: 'RX-2039',
    customer: 'Rohit Sen',
    note: 'Prescription for Metformin 500, 1 month supply.',
    status: 'pending',
    createdAt: 'Yesterday, 18:40'
  }
];

export const seedExpenses = [
  { id: 'EX-301', label: 'Supplier payment — Northline', amount: 24600, date: '02 Dec 2026' },
  { id: 'EX-302', label: 'Cold-chain electricity', amount: 8400, date: '04 Dec 2026' },
  { id: 'EX-303', label: 'Packaging and labels', amount: 3150, date: '08 Dec 2026' },
  { id: 'EX-304', label: 'Staff refreshments', amount: 1200, date: '11 Dec 2026' }
];

export const seedSuppliers = [
  { name: 'Northline Distributors', contact: 'orders@northline.example', lead: '2 days', terms: 'Net 21' },
  { name: 'Mediline Wholesale', contact: 'desk@mediline.example', lead: '1 day', terms: 'Net 15' },
  { name: 'Apex Pharma Supply', contact: 'supply@apexpharma.example', lead: '3 days', terms: 'Net 30' },
  { name: 'Derma Lab Direct', contact: 'hello@dermalab.example', lead: '5 days', terms: 'Prepaid' }
];

export const seedSalesHistory = [
  { label: 'Jul', value: 214000 },
  { label: 'Aug', value: 236500 },
  { label: 'Sep', value: 228400 },
  { label: 'Oct', value: 261800 },
  { label: 'Nov', value: 284300 },
  { label: 'Dec', value: 198600 }
];

export function stockOf(medicine: Medicine) {
  return medicine.batches.reduce((sum, batch) => sum + batch.qty, 0);
}

export function expiryRisk(medicine: Medicine) {
  const soon = new Date();
  soon.setDate(soon.getDate() + 120);
  return medicine.batches.some((batch) => new Date(batch.expiry) <= soon && batch.qty > 0);
}

export function daysToExpiry(expiry: string) {
  return Math.ceil((new Date(expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}
