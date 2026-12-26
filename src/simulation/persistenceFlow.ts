export interface TransactionStep {
  step: number;
  title: string;
  sqlAction: string;
  orderTableSnapshot: string;
  inventorySnapshot: string;
  status: 'PENDING' | 'OK' | 'ROLLED_BACK';
  note: string;
}

export interface TransactionSimulationResult {
  mode: 'EDUCATIONAL_SIMULATION';
  outcome: 'COMMITTED' | 'ROLLED_BACK';
  initialStock: number;
  finalStock: number;
  orderInserted: boolean;
  steps: TransactionStep[];
  summary: string;
}

export interface SampleEmployeeRow {
  id: number;
  full_name: string;
  department: string;
  role: string;
  active: boolean;
}

export interface SampleOrderRow {
  id: number;
  user_id: number;
  product_name: string;
  quantity: number;
  status: string;
}

export interface SampleInventoryRow {
  product_id: number;
  sku: string;
  available_stock: number;
}

export const SAMPLE_EMPLOYEES: SampleEmployeeRow[] = [
  { id: 101, full_name: 'Aarav Kulkarni', department: 'Platform', role: 'ENGINEER', active: true },
  { id: 102, full_name: 'Meera Joshi', department: 'Security', role: 'ADMIN', active: true },
  { id: 103, full_name: 'Rohan Nair', department: 'Operations', role: 'ANALYST', active: false },
];

export const SAMPLE_INVENTORY: SampleInventoryRow[] = [
  { product_id: 501, sku: 'SERVER-NODE-A1', available_stock: 12 },
  { product_id: 502, sku: 'EDGE-ROUTER-X4', available_stock: 4 },
];

export const SAMPLE_ORDERS: SampleOrderRow[] = [
  { id: 8801, user_id: 101, product_name: 'SERVER-NODE-A1', quantity: 2, status: 'CONFIRMED' },
  { id: 8802, user_id: 102, product_name: 'EDGE-ROUTER-X4', quantity: 1, status: 'CONFIRMED' },
];

export function simulateOrderTransaction(
  quantity: number,
  injectInventoryFailure: boolean
): TransactionSimulationResult {
  const initialStock = 12;
  const shouldFail = injectInventoryFailure || quantity > initialStock || quantity <= 0;

  if (!shouldFail) {
    const remaining = initialStock - quantity;
    return {
      mode: 'EDUCATIONAL_SIMULATION',
      outcome: 'COMMITTED',
      initialStock,
      finalStock: remaining,
      orderInserted: true,
      summary: `Single-DB ACID transaction COMMITTED: Order created and SKU stock updated ${initialStock} -> ${remaining}.`,
      steps: [
        {
          step: 1,
          title: 'Transaction Begins (@Transactional)',
          sqlAction: 'BEGIN TRANSACTION;',
          orderTableSnapshot: '2 existing rows',
          inventorySnapshot: `SKU 501 stock=${initialStock}`,
          status: 'OK',
          note: 'Spring TransactionInterceptor borrows a DB connection with autoCommit=false.',
        },
        {
          step: 2,
          title: 'Order Row Inserted',
          sqlAction: `INSERT INTO orders (product_id, quantity, status) VALUES (501, ${quantity}, 'CONFIRMED');`,
          orderTableSnapshot: '2 existing + 1 uncommitted row',
          inventorySnapshot: `SKU 501 stock=${initialStock}`,
          status: 'OK',
          note: 'Order row sits inside current DB transaction uncommitted until step 4.',
        },
        {
          step: 3,
          title: 'Inventory Decremented',
          sqlAction: `UPDATE inventory SET available_stock = available_stock - ${quantity} WHERE product_id = 501;`,
          orderTableSnapshot: '3 rows (tx scope)',
          inventorySnapshot: `SKU 501 stock=${remaining} (tx scope)`,
          status: 'OK',
          note: 'Constraint stock >= 0 satisfied cleanly inside same relational DB connection.',
        },
        {
          step: 4,
          title: 'Transaction COMMIT',
          sqlAction: 'COMMIT;',
          orderTableSnapshot: '3 committed rows',
          inventorySnapshot: `SKU 501 stock=${remaining} (persisted)`,
          status: 'OK',
          note: 'Both writes become atomically visible to other transactions at once.',
        },
      ],
    };
  }

  return {
    mode: 'EDUCATIONAL_SIMULATION',
    outcome: 'ROLLED_BACK',
    initialStock,
    finalStock: initialStock,
    orderInserted: false,
    summary:
      'RuntimeException during inventory update triggered PostgreSQL ROLLBACK: uncommitted Order INSERT was completely undone.',
    steps: [
      {
        step: 1,
        title: 'Transaction Begins (@Transactional)',
        sqlAction: 'BEGIN TRANSACTION;',
        orderTableSnapshot: '2 existing rows',
        inventorySnapshot: `SKU 501 stock=${initialStock}`,
        status: 'OK',
        note: 'Spring TransactionInterceptor opens single ACID transaction scope.',
      },
      {
        step: 2,
        title: 'Order Row Inserted (Uncommitted)',
        sqlAction: `INSERT INTO orders (product_id, quantity, status) VALUES (501, ${quantity}, 'CONFIRMED');`,
        orderTableSnapshot: '2 existing + 1 pending insert',
        inventorySnapshot: `SKU 501 stock=${initialStock}`,
        status: 'OK',
        note: 'Order record exists transiently only inside active DB session.',
      },
      {
        step: 3,
        title: 'Inventory Failure Occurs',
        sqlAction: injectInventoryFailure
          ? '-- Simulated IllegalStateException / constraint violation during stock update!'
          : `-- Requested quantity ${quantity} invalid or exceeds stock ${initialStock}`,
        orderTableSnapshot: 'Insert reverted pending rollback',
        inventorySnapshot: `SKU 501 stock=${initialStock}`,
        status: 'ROLLED_BACK',
        note: 'Method throws RuntimeException -> Spring marks transaction rollback-only.',
      },
      {
        step: 4,
        title: 'Transaction ROLLBACK',
        sqlAction: 'ROLLBACK;',
        orderTableSnapshot: '2 committed rows (NO orphaned order left behind)',
        inventorySnapshot: `SKU 501 stock=${initialStock} (unchanged)`,
        status: 'ROLLED_BACK',
        note: 'ACID atomicity reverts step 2 automatically inside the single database.',
      },
    ],
  };
}

export function runSampleSqlPreset(presetId: string): {
  columns: string[];
  rows: Array<Record<string, string | number | boolean>>;
} {
  if (presetId === 'join-orders') {
    const empMap = new Map(SAMPLE_EMPLOYEES.map((e) => [e.id, e.full_name]));
    return {
      columns: ['full_name', 'order_id', 'product_name', 'quantity', 'status'],
      rows: SAMPLE_ORDERS.map((o) => ({
        full_name: empMap.get(o.user_id) ?? 'Unknown',
        order_id: o.id,
        product_name: o.product_name,
        quantity: o.quantity,
        status: o.status,
      })),
    };
  }
  if (presetId === 'low-stock') {
    const low = SAMPLE_INVENTORY.filter((r) => r.available_stock <= 10);
    return {
      columns: ['product_id', 'sku', 'available_stock'],
      rows: low.map((r) => ({ ...r })),
    };
  }
  const active = SAMPLE_EMPLOYEES.filter((e) => e.active);
  return {
    columns: ['id', 'full_name', 'department', 'role'],
    rows: active.map(({ id, full_name, department, role }) => ({
      id,
      full_name,
      department,
      role,
    })),
  };
}
