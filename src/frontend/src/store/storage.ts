import type {
  AuthConfig,
  Customer,
  Medicine,
  Payment,
  Purchase,
  Sale,
  SessionData,
  Supplier,
} from "./types";

export const KEYS = {
  auth: "pharma_auth",
  session: "pharma_session",
  medicines: "pharma_medicines",
  sales: "pharma_sales",
  customers: "pharma_customers",
  payments: "pharma_payments",
  suppliers: "pharma_suppliers",
  purchases: "pharma_purchases",
  seeded: "pharma_seeded",
} as const;

// Generic localStorage helpers
function getItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// Auth
export function getAuth(): AuthConfig {
  return getItem<AuthConfig>(KEYS.auth, {
    username: "admin",
    password: "admin123",
  });
}
export function setAuth(auth: AuthConfig): void {
  setItem(KEYS.auth, auth);
}

// Session
export function getSession(): SessionData {
  return getItem<SessionData>(KEYS.session, { loggedIn: false, username: "" });
}
export function setSession(session: SessionData): void {
  setItem(KEYS.session, session);
}
export function clearSession(): void {
  setItem(KEYS.session, { loggedIn: false, username: "" });
}

// Medicines
export function getMedicines(): Medicine[] {
  return getItem<Medicine[]>(KEYS.medicines, []);
}
export function setMedicines(medicines: Medicine[]): void {
  setItem(KEYS.medicines, medicines);
}
export function addMedicine(medicine: Omit<Medicine, "id">): Medicine {
  const medicines = getMedicines();
  const id =
    medicines.length > 0 ? Math.max(...medicines.map((m) => m.id)) + 1 : 1;
  const newMedicine = { ...medicine, id };
  setMedicines([...medicines, newMedicine]);
  return newMedicine;
}
export function updateMedicine(updated: Medicine): void {
  const medicines = getMedicines();
  setMedicines(medicines.map((m) => (m.id === updated.id ? updated : m)));
}
export function deleteMedicine(id: number): void {
  setMedicines(getMedicines().filter((m) => m.id !== id));
}

// Sales
export function getSales(): Sale[] {
  return getItem<Sale[]>(KEYS.sales, []);
}
export function setSales(sales: Sale[]): void {
  setItem(KEYS.sales, sales);
}
export function addSale(sale: Omit<Sale, "id">): Sale {
  const sales = getSales();
  const id = sales.length > 0 ? Math.max(...sales.map((s) => s.id)) + 1 : 1;
  const newSale = { ...sale, id };
  setSales([...sales, newSale]);
  // Deduct quantities
  const medicines = getMedicines();
  for (const item of sale.items) {
    const med = medicines.find((m) => m.id === item.medicineId);
    if (med) {
      med.quantity = Math.max(0, med.quantity - item.quantity);
    }
  }
  setMedicines(medicines);
  return newSale;
}
export function deleteSale(id: number): void {
  setSales(getSales().filter((s) => s.id !== id));
}

// Customers
export function getCustomers(): Customer[] {
  return getItem<Customer[]>(KEYS.customers, []);
}
export function setCustomers(customers: Customer[]): void {
  setItem(KEYS.customers, customers);
}
export function addCustomer(customer: Omit<Customer, "id">): Customer {
  const customers = getCustomers();
  const id =
    customers.length > 0 ? Math.max(...customers.map((c) => c.id)) + 1 : 1;
  const newCustomer = { ...customer, id };
  setCustomers([...customers, newCustomer]);
  return newCustomer;
}
export function updateCustomer(updated: Customer): void {
  setCustomers(getCustomers().map((c) => (c.id === updated.id ? updated : c)));
}
export function deleteCustomer(id: number): void {
  setCustomers(getCustomers().filter((c) => c.id !== id));
}

// Payments
export function getPayments(): Payment[] {
  return getItem<Payment[]>(KEYS.payments, []);
}
export function setPayments(payments: Payment[]): void {
  setItem(KEYS.payments, payments);
}
export function addPayment(payment: Omit<Payment, "id">): Payment {
  const payments = getPayments();
  const id =
    payments.length > 0 ? Math.max(...payments.map((p) => p.id)) + 1 : 1;
  const newPayment = { ...payment, id };
  setPayments([...payments, newPayment]);
  // Update customer credit balance
  const customers = getCustomers();
  const customer = customers.find((c) => c.id === payment.customerId);
  if (customer) {
    customer.creditBalance += payment.amount;
    setCustomers(customers);
  }
  return newPayment;
}

// Suppliers
export function getSuppliers(): Supplier[] {
  return getItem<Supplier[]>(KEYS.suppliers, []);
}
export function setSuppliers(suppliers: Supplier[]): void {
  setItem(KEYS.suppliers, suppliers);
}
export function addSupplier(supplier: Omit<Supplier, "id">): Supplier {
  const suppliers = getSuppliers();
  const id =
    suppliers.length > 0 ? Math.max(...suppliers.map((s) => s.id)) + 1 : 1;
  const newSupplier = { ...supplier, id };
  setSuppliers([...suppliers, newSupplier]);
  return newSupplier;
}
export function updateSupplier(updated: Supplier): void {
  setSuppliers(getSuppliers().map((s) => (s.id === updated.id ? updated : s)));
}
export function deleteSupplier(id: number): void {
  setSuppliers(getSuppliers().filter((s) => s.id !== id));
}

// Purchases
export function getPurchases(): Purchase[] {
  return getItem<Purchase[]>(KEYS.purchases, []);
}
export function setPurchases(purchases: Purchase[]): void {
  setItem(KEYS.purchases, purchases);
}
export function addPurchase(purchase: Omit<Purchase, "id">): Purchase {
  const purchases = getPurchases();
  const id =
    purchases.length > 0 ? Math.max(...purchases.map((p) => p.id)) + 1 : 1;
  const newPurchase = { ...purchase, id };
  setPurchases([...purchases, newPurchase]);
  // Update medicine stock
  const medicines = getMedicines();
  for (const item of purchase.items) {
    const med = medicines.find((m) => m.id === item.medicineId);
    if (med) {
      med.quantity += item.quantity;
      med.costPrice = item.unitCost; // Update cost price
    }
  }
  setMedicines(medicines);
  return newPurchase;
}

// Backup / Restore
export function exportAllData(): string {
  return JSON.stringify(
    {
      auth: getAuth(),
      medicines: getMedicines(),
      sales: getSales(),
      customers: getCustomers(),
      payments: getPayments(),
      suppliers: getSuppliers(),
      purchases: getPurchases(),
      exportedAt: new Date().toISOString(),
    },
    null,
    2,
  );
}

export function restoreAllData(jsonString: string): void {
  const data = JSON.parse(jsonString);
  if (data.auth) setAuth(data.auth);
  if (data.medicines) setMedicines(data.medicines);
  if (data.sales) setSales(data.sales);
  if (data.customers) setCustomers(data.customers);
  if (data.payments) setPayments(data.payments);
  if (data.suppliers) setSuppliers(data.suppliers);
  if (data.purchases) setPurchases(data.purchases);
}

// Helper: get date N days ago
function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

// Helper: date N days from now
function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split("T")[0];
}

// Seed initial data
export function seedDataIfNeeded(): void {
  const seeded = localStorage.getItem(KEYS.seeded);
  if (seeded) return;

  // Auth
  setAuth({ username: "admin", password: "admin123" });

  // Medicines
  const medicines: Medicine[] = [
    {
      id: 1,
      name: "Amoxicillin 500mg",
      category: "Antibiotics",
      price: 12.5,
      costPrice: 7.0,
      quantity: 150,
      reorderLevel: 30,
      expiryDate: daysFromNow(365),
    },
    {
      id: 2,
      name: "Ciprofloxacin 250mg",
      category: "Antibiotics",
      price: 18.0,
      costPrice: 10.5,
      quantity: 8,
      reorderLevel: 20,
      expiryDate: daysFromNow(180),
    },
    {
      id: 3,
      name: "Paracetamol 500mg",
      category: "Painkillers",
      price: 5.0,
      costPrice: 2.5,
      quantity: 500,
      reorderLevel: 100,
      expiryDate: daysFromNow(730),
    },
    {
      id: 4,
      name: "Ibuprofen 400mg",
      category: "Painkillers",
      price: 8.5,
      costPrice: 4.2,
      quantity: 12,
      reorderLevel: 50,
      expiryDate: daysFromNow(25),
    },
    {
      id: 5,
      name: "Vitamin C 1000mg",
      category: "Vitamins",
      price: 15.0,
      costPrice: 8.0,
      quantity: 200,
      reorderLevel: 40,
      expiryDate: daysFromNow(540),
    },
    {
      id: 6,
      name: "Vitamin D3 5000IU",
      category: "Vitamins",
      price: 22.0,
      costPrice: 12.0,
      quantity: 5,
      reorderLevel: 25,
      expiryDate: daysFromNow(20),
    },
    {
      id: 7,
      name: "Fluconazole 150mg",
      category: "Antifungals",
      price: 25.0,
      costPrice: 14.0,
      quantity: 60,
      reorderLevel: 15,
      expiryDate: daysFromNow(400),
    },
    {
      id: 8,
      name: "Clotrimazole Cream",
      category: "Antifungals",
      price: 11.0,
      costPrice: 5.5,
      quantity: 45,
      reorderLevel: 20,
      expiryDate: daysFromNow(15),
    },
    {
      id: 9,
      name: "Loratadine 10mg",
      category: "Antihistamines",
      price: 9.0,
      costPrice: 4.5,
      quantity: 3,
      reorderLevel: 30,
      expiryDate: daysFromNow(300),
    },
    {
      id: 10,
      name: "Cetirizine 10mg",
      category: "Antihistamines",
      price: 7.5,
      costPrice: 3.8,
      quantity: 120,
      reorderLevel: 30,
      expiryDate: daysFromNow(500),
    },
  ];
  setMedicines(medicines);

  // Customers
  const customers: Customer[] = [
    { id: 1, name: "Sarah Johnson", phone: "0712-345678", creditBalance: 0 },
    { id: 2, name: "Michael Osei", phone: "0245-678901", creditBalance: 45.5 },
    { id: 3, name: "Fatima Al-Hassan", phone: "0501-234567", creditBalance: 0 },
    {
      id: 4,
      name: "Emmanuel Mensah",
      phone: "0244-890123",
      creditBalance: 120.0,
    },
    { id: 5, name: "Grace Asante", phone: "0264-567890", creditBalance: 0 },
  ];
  setCustomers(customers);

  // Suppliers
  const suppliers: Supplier[] = [
    {
      id: 1,
      name: "PharmaMed Distributors",
      contactPerson: "David Quaye",
      phone: "0302-123456",
      address: "Industrial Area, Accra",
    },
    {
      id: 2,
      name: "HealthCare Supplies Ltd",
      contactPerson: "Abena Boateng",
      phone: "0244-987654",
      address: "Tema, Greater Accra",
    },
    {
      id: 3,
      name: "National Pharma Depot",
      contactPerson: "Kwame Asante",
      phone: "0322-456789",
      address: "Kumasi, Ashanti Region",
    },
  ];
  setSuppliers(suppliers);

  // Sales (last 30 days)
  const sales: Sale[] = [
    {
      id: 1,
      customerId: 1,
      customerName: "Sarah Johnson",
      date: daysAgo(28),
      items: [
        {
          medicineId: 3,
          medicineName: "Paracetamol 500mg",
          quantity: 2,
          unitPrice: 5.0,
          unitCost: 2.5,
        },
        {
          medicineId: 9,
          medicineName: "Loratadine 10mg",
          quantity: 1,
          unitPrice: 9.0,
          unitCost: 4.5,
        },
      ],
      totalRevenue: 19.0,
      totalCost: 9.5,
      totalProfit: 9.5,
    },
    {
      id: 2,
      customerId: 2,
      customerName: "Michael Osei",
      date: daysAgo(25),
      items: [
        {
          medicineId: 1,
          medicineName: "Amoxicillin 500mg",
          quantity: 1,
          unitPrice: 12.5,
          unitCost: 7.0,
        },
        {
          medicineId: 5,
          medicineName: "Vitamin C 1000mg",
          quantity: 2,
          unitPrice: 15.0,
          unitCost: 8.0,
        },
      ],
      totalRevenue: 42.5,
      totalCost: 23.0,
      totalProfit: 19.5,
    },
    {
      id: 3,
      customerId: undefined,
      customerName: "Walk-in Customer",
      date: daysAgo(22),
      items: [
        {
          medicineId: 7,
          medicineName: "Fluconazole 150mg",
          quantity: 1,
          unitPrice: 25.0,
          unitCost: 14.0,
        },
      ],
      totalRevenue: 25.0,
      totalCost: 14.0,
      totalProfit: 11.0,
    },
    {
      id: 4,
      customerId: 3,
      customerName: "Fatima Al-Hassan",
      date: daysAgo(19),
      items: [
        {
          medicineId: 4,
          medicineName: "Ibuprofen 400mg",
          quantity: 3,
          unitPrice: 8.5,
          unitCost: 4.2,
        },
        {
          medicineId: 6,
          medicineName: "Vitamin D3 5000IU",
          quantity: 1,
          unitPrice: 22.0,
          unitCost: 12.0,
        },
      ],
      totalRevenue: 47.5,
      totalCost: 24.6,
      totalProfit: 22.9,
    },
    {
      id: 5,
      customerId: 4,
      customerName: "Emmanuel Mensah",
      date: daysAgo(16),
      items: [
        {
          medicineId: 2,
          medicineName: "Ciprofloxacin 250mg",
          quantity: 2,
          unitPrice: 18.0,
          unitCost: 10.5,
        },
        {
          medicineId: 3,
          medicineName: "Paracetamol 500mg",
          quantity: 4,
          unitPrice: 5.0,
          unitCost: 2.5,
        },
      ],
      totalRevenue: 56.0,
      totalCost: 31.0,
      totalProfit: 25.0,
    },
    {
      id: 6,
      customerId: undefined,
      customerName: "Walk-in Customer",
      date: daysAgo(13),
      items: [
        {
          medicineId: 10,
          medicineName: "Cetirizine 10mg",
          quantity: 2,
          unitPrice: 7.5,
          unitCost: 3.8,
        },
        {
          medicineId: 8,
          medicineName: "Clotrimazole Cream",
          quantity: 1,
          unitPrice: 11.0,
          unitCost: 5.5,
        },
      ],
      totalRevenue: 26.0,
      totalCost: 13.1,
      totalProfit: 12.9,
    },
    {
      id: 7,
      customerId: 5,
      customerName: "Grace Asante",
      date: daysAgo(10),
      items: [
        {
          medicineId: 5,
          medicineName: "Vitamin C 1000mg",
          quantity: 3,
          unitPrice: 15.0,
          unitCost: 8.0,
        },
      ],
      totalRevenue: 45.0,
      totalCost: 24.0,
      totalProfit: 21.0,
    },
    {
      id: 8,
      customerId: 1,
      customerName: "Sarah Johnson",
      date: daysAgo(7),
      items: [
        {
          medicineId: 1,
          medicineName: "Amoxicillin 500mg",
          quantity: 2,
          unitPrice: 12.5,
          unitCost: 7.0,
        },
        {
          medicineId: 3,
          medicineName: "Paracetamol 500mg",
          quantity: 2,
          unitPrice: 5.0,
          unitCost: 2.5,
        },
      ],
      totalRevenue: 35.0,
      totalCost: 19.0,
      totalProfit: 16.0,
    },
    {
      id: 9,
      customerId: 2,
      customerName: "Michael Osei",
      date: daysAgo(4),
      items: [
        {
          medicineId: 7,
          medicineName: "Fluconazole 150mg",
          quantity: 2,
          unitPrice: 25.0,
          unitCost: 14.0,
        },
        {
          medicineId: 9,
          medicineName: "Loratadine 10mg",
          quantity: 1,
          unitPrice: 9.0,
          unitCost: 4.5,
        },
      ],
      totalRevenue: 59.0,
      totalCost: 32.5,
      totalProfit: 26.5,
    },
    {
      id: 10,
      customerId: 3,
      customerName: "Fatima Al-Hassan",
      date: daysAgo(1),
      items: [
        {
          medicineId: 4,
          medicineName: "Ibuprofen 400mg",
          quantity: 2,
          unitPrice: 8.5,
          unitCost: 4.2,
        },
        {
          medicineId: 10,
          medicineName: "Cetirizine 10mg",
          quantity: 3,
          unitPrice: 7.5,
          unitCost: 3.8,
        },
      ],
      totalRevenue: 39.5,
      totalCost: 19.8,
      totalProfit: 19.7,
    },
  ];
  setSales(sales);

  // Payments
  const payments: Payment[] = [
    {
      id: 1,
      customerId: 2,
      date: daysAgo(20),
      amount: 120.0,
      note: "Credit purchase of medicines",
    },
    {
      id: 2,
      customerId: 2,
      date: daysAgo(10),
      amount: -74.5,
      note: "Partial payment",
    },
    {
      id: 3,
      customerId: 4,
      date: daysAgo(14),
      amount: 150.0,
      note: "Credit for Ciprofloxacin course",
    },
    {
      id: 4,
      customerId: 4,
      date: daysAgo(5),
      amount: -30.0,
      note: "Cash payment",
    },
  ];
  setPayments(payments);

  // Purchases
  const purchases: Purchase[] = [
    {
      id: 1,
      supplierId: 1,
      supplierName: "PharmaMed Distributors",
      date: daysAgo(30),
      items: [
        {
          medicineId: 1,
          medicineName: "Amoxicillin 500mg",
          quantity: 200,
          unitCost: 7.0,
        },
        {
          medicineId: 3,
          medicineName: "Paracetamol 500mg",
          quantity: 500,
          unitCost: 2.5,
        },
      ],
      totalCost: 2650.0,
    },
    {
      id: 2,
      supplierId: 2,
      supplierName: "HealthCare Supplies Ltd",
      date: daysAgo(15),
      items: [
        {
          medicineId: 5,
          medicineName: "Vitamin C 1000mg",
          quantity: 300,
          unitCost: 8.0,
        },
        {
          medicineId: 6,
          medicineName: "Vitamin D3 5000IU",
          quantity: 50,
          unitCost: 12.0,
        },
      ],
      totalCost: 3000.0,
    },
  ];
  setPurchases(purchases);

  localStorage.setItem(KEYS.seeded, "true");
}
