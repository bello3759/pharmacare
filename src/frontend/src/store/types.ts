// PharmaCare Data Types

export type Medicine = {
  id: number;
  name: string;
  category: string;
  price: number; // selling price
  costPrice: number;
  quantity: number;
  reorderLevel: number;
  expiryDate: string; // YYYY-MM-DD
};

export type SaleItem = {
  medicineId: number;
  medicineName: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
};

export type Sale = {
  id: number;
  customerId?: number;
  customerName: string;
  date: string; // YYYY-MM-DD
  items: SaleItem[];
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
};

export type Customer = {
  id: number;
  name: string;
  phone: string;
  creditBalance: number; // positive = owes money
};

export type Payment = {
  id: number;
  customerId: number;
  date: string;
  amount: number; // positive = debt added, negative = payment made
  note: string;
};

export type Supplier = {
  id: number;
  name: string;
  contactPerson: string;
  phone: string;
  address: string;
};

export type PurchaseItem = {
  medicineId: number;
  medicineName: string;
  quantity: number;
  unitCost: number;
};

export type Purchase = {
  id: number;
  supplierId: number;
  supplierName: string;
  date: string;
  items: PurchaseItem[];
  totalCost: number;
};

export type AuthConfig = {
  username: string;
  password: string;
};

export type SessionData = {
  loggedIn: boolean;
  username: string;
};
