// LocalStorage-based data store for all modules

export interface Token {
  id: string;
  number: number;
  patientName: string;
  type: 'opd' | 'service';
  doctorOrService: string;
  status: 'waiting' | 'in-progress' | 'completed' | 'cancelled';
  createdAt: string;
  completedAt?: string;
}

export interface Medicine {
  id: string;
  name: string;
  nameUrdu?: string;
  genericName: string;
  category: string;
  batchNo: string;
  expiryDate: string;
  unitPrice: number;
  stock: number;
  warehouseId: string;
  reorderLevel: number;
}

export interface SaleItem {
  medicineId: string;
  medicineName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Sale {
  id: string;
  counter: number;
  items: SaleItem[];
  total: number;
  discount: number;
  netTotal: number;
  patientName?: string;
  tokenNumber?: number;
  createdAt: string;
}

export interface Warehouse {
  id: string;
  name: string;
  nameUrdu: string;
  type: 'main' | 'small' | 'opd-cabinet';
}

export interface StockTransfer {
  id: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  medicineId: string;
  medicineName: string;
  quantity: number;
  createdAt: string;
  status: 'pending' | 'completed';
}

// Helper to get/set localStorage
function getStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setStore<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// Default warehouses
const defaultWarehouses: Warehouse[] = [
  { id: 'wh-main', name: 'Main Warehouse', nameUrdu: 'مرکزی گودام', type: 'main' },
  { id: 'wh-room1', name: 'Store Room 1', nameUrdu: 'اسٹور روم ١', type: 'small' },
  { id: 'wh-room2', name: 'Store Room 2', nameUrdu: 'اسٹور روم ٢', type: 'small' },
  { id: 'wh-room3', name: 'Store Room 3', nameUrdu: 'اسٹور روم ٣', type: 'small' },
  { id: 'wh-opd', name: 'OPD Cabinet', nameUrdu: 'او پی ڈی کیبنٹ', type: 'opd-cabinet' },
];

// Default medicines (sample)
const defaultMedicines: Medicine[] = [
  { id: 'm1', name: 'Paracetamol 500mg', genericName: 'Acetaminophen', category: 'Analgesic', batchNo: 'B2024-001', expiryDate: '2026-06-15', unitPrice: 5, stock: 500, warehouseId: 'wh-main', reorderLevel: 100 },
  { id: 'm2', name: 'Amoxicillin 250mg', genericName: 'Amoxicillin', category: 'Antibiotic', batchNo: 'B2024-002', expiryDate: '2025-12-20', unitPrice: 15, stock: 300, warehouseId: 'wh-main', reorderLevel: 50 },
  { id: 'm3', name: 'Omeprazole 20mg', genericName: 'Omeprazole', category: 'Gastro', batchNo: 'B2024-003', expiryDate: '2026-03-10', unitPrice: 12, stock: 200, warehouseId: 'wh-main', reorderLevel: 40 },
  { id: 'm4', name: 'Metformin 500mg', genericName: 'Metformin', category: 'Diabetic', batchNo: 'B2024-004', expiryDate: '2026-08-01', unitPrice: 8, stock: 400, warehouseId: 'wh-main', reorderLevel: 80 },
  { id: 'm5', name: 'Amlodipine 5mg', genericName: 'Amlodipine', category: 'Cardiac', batchNo: 'B2024-005', expiryDate: '2026-01-30', unitPrice: 10, stock: 250, warehouseId: 'wh-main', reorderLevel: 60 },
  { id: 'm6', name: 'Ciprofloxacin 500mg', genericName: 'Ciprofloxacin', category: 'Antibiotic', batchNo: 'B2024-006', expiryDate: '2025-09-15', unitPrice: 20, stock: 150, warehouseId: 'wh-room1', reorderLevel: 30 },
  { id: 'm7', name: 'Diclofenac 50mg', genericName: 'Diclofenac', category: 'NSAID', batchNo: 'B2024-007', expiryDate: '2026-11-20', unitPrice: 7, stock: 350, warehouseId: 'wh-room1', reorderLevel: 70 },
  { id: 'm8', name: 'Ranitidine 150mg', genericName: 'Ranitidine', category: 'Gastro', batchNo: 'B2024-008', expiryDate: '2026-04-05', unitPrice: 9, stock: 180, warehouseId: 'wh-room2', reorderLevel: 40 },
  { id: 'm9', name: 'Cetirizine 10mg', genericName: 'Cetirizine', category: 'Antihistamine', batchNo: 'B2024-009', expiryDate: '2027-02-28', unitPrice: 6, stock: 600, warehouseId: 'wh-opd', reorderLevel: 100 },
  { id: 'm10', name: 'Ibuprofen 400mg', genericName: 'Ibuprofen', category: 'NSAID', batchNo: 'B2024-010', expiryDate: '2026-07-15', unitPrice: 8, stock: 280, warehouseId: 'wh-opd', reorderLevel: 50 },
];

const doctors = ['Dr. Ahmed Khan', 'Dr. Fatima Noor', 'Dr. Usman Ali'];
const services = ['Laboratory', 'X-Ray', 'Ultrasound', 'ECG', 'Dental'];

// ─── TOKEN OPERATIONS ───
export function getTokens(): Token[] {
  return getStore<Token[]>('tokens', []);
}

export function getTodayTokens(): Token[] {
  const today = new Date().toISOString().split('T')[0];
  return getTokens().filter(t => t.createdAt.startsWith(today));
}

export function createToken(patientName: string, type: 'opd' | 'service', doctorOrService: string): Token {
  const tokens = getTokens();
  const todayTokens = getTodayTokens();
  const number = todayTokens.length + 1;
  const token: Token = {
    id: `tk-${Date.now()}`,
    number,
    patientName,
    type,
    doctorOrService,
    status: 'waiting',
    createdAt: new Date().toISOString(),
  };
  tokens.push(token);
  setStore('tokens', tokens);
  return token;
}

export function updateTokenStatus(id: string, status: Token['status']): void {
  const tokens = getTokens();
  const idx = tokens.findIndex(t => t.id === id);
  if (idx >= 0) {
    tokens[idx].status = status;
    if (status === 'completed') tokens[idx].completedAt = new Date().toISOString();
    setStore('tokens', tokens);
  }
}

export function getDoctors() { return doctors; }
export function getServices() { return services; }

// ─── MEDICINE OPERATIONS ───
export function getMedicines(): Medicine[] {
  const stored = getStore<Medicine[] | null>('medicines', null);
  if (!stored) {
    setStore('medicines', defaultMedicines);
    return defaultMedicines;
  }
  return stored;
}

export function updateMedicineStock(id: string, quantityChange: number): void {
  const meds = getMedicines();
  const idx = meds.findIndex(m => m.id === id);
  if (idx >= 0) {
    meds[idx].stock += quantityChange;
    setStore('medicines', meds);
  }
}

export function addMedicine(med: Omit<Medicine, 'id'>): Medicine {
  const meds = getMedicines();
  const newMed = { ...med, id: `m-${Date.now()}` };
  meds.push(newMed);
  setStore('medicines', meds);
  return newMed;
}

// ─── SALE OPERATIONS ───
export function getSales(): Sale[] {
  return getStore<Sale[]>('sales', []);
}

export function getTodaySales(): Sale[] {
  const today = new Date().toISOString().split('T')[0];
  return getSales().filter(s => s.createdAt.startsWith(today));
}

export function createSale(sale: Omit<Sale, 'id' | 'createdAt'>): Sale {
  const sales = getSales();
  const newSale: Sale = { ...sale, id: `s-${Date.now()}`, createdAt: new Date().toISOString() };
  sales.push(newSale);
  setStore('sales', sales);
  // Deduct stock
  sale.items.forEach(item => updateMedicineStock(item.medicineId, -item.quantity));
  return newSale;
}

// ─── WAREHOUSE OPERATIONS ───
export function getWarehouses(): Warehouse[] {
  const stored = getStore<Warehouse[] | null>('warehouses', null);
  if (!stored) {
    setStore('warehouses', defaultWarehouses);
    return defaultWarehouses;
  }
  return stored;
}

export function getStockTransfers(): StockTransfer[] {
  return getStore<StockTransfer[]>('stockTransfers', []);
}

export function createStockTransfer(transfer: Omit<StockTransfer, 'id' | 'createdAt' | 'status'>): StockTransfer {
  const transfers = getStockTransfers();
  const newTransfer: StockTransfer = { ...transfer, id: `st-${Date.now()}`, createdAt: new Date().toISOString(), status: 'completed' };
  transfers.push(newTransfer);
  setStore('stockTransfers', transfers);
  // Move stock
  const meds = getMedicines();
  const fromIdx = meds.findIndex(m => m.id === transfer.medicineId && m.warehouseId === transfer.fromWarehouseId);
  if (fromIdx >= 0) {
    meds[fromIdx].stock -= transfer.quantity;
    // Check if medicine exists in target warehouse
    const toIdx = meds.findIndex(m => m.genericName === meds[fromIdx].genericName && m.warehouseId === transfer.toWarehouseId);
    if (toIdx >= 0) {
      meds[toIdx].stock += transfer.quantity;
    } else {
      meds.push({
        ...meds[fromIdx],
        id: `m-${Date.now()}`,
        warehouseId: transfer.toWarehouseId,
        stock: transfer.quantity,
      });
    }
    setStore('medicines', meds);
  }
  return newTransfer;
}

// ─── STATS ───
export function getDashboardStats() {
  const todayTokens = getTodayTokens();
  const todaySales = getTodaySales();
  const medicines = getMedicines();
  const lowStock = medicines.filter(m => m.stock <= m.reorderLevel);
  const expiringSoon = medicines.filter(m => {
    const expDate = new Date(m.expiryDate);
    const threeMonths = new Date();
    threeMonths.setMonth(threeMonths.getMonth() + 3);
    return expDate <= threeMonths;
  });

  return {
    totalTokensToday: todayTokens.length,
    waitingTokens: todayTokens.filter(t => t.status === 'waiting').length,
    inProgressTokens: todayTokens.filter(t => t.status === 'in-progress').length,
    completedTokens: todayTokens.filter(t => t.status === 'completed').length,
    totalSalesToday: todaySales.length,
    totalRevenueToday: todaySales.reduce((s, sale) => s + sale.netTotal, 0),
    lowStockCount: lowStock.length,
    expiringSoonCount: expiringSoon.length,
    lowStockItems: lowStock,
    expiringSoonItems: expiringSoon,
  };
}
