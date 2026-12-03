export type PaymentMethod = "Tunai" | "Transfer" | "QRIS";

export type BillStatus = "terlambat" | "cicil" | "belum_bayar" | "lunas";

export interface Tenant {
  id: string;
  name: string;
  room: string;
  phone: string;
  monthlyRent: number;
  dueDay: number; // 1 - 31
  startDate: string; // YYYY-MM-DD
  active: boolean;
  notes: string;
  isDemo?: boolean;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  tenantId: string;
  month: string; // YYYY-MM
  amountPaid: number;
  paidAt: string; // YYYY-MM-DD
  method: PaymentMethod;
  note: string;
  isDemo?: boolean;
  updatedAt: string;
}

export interface KosSettings {
  kosName: string;
  ownerName: string;
  bankInfo: string;
  defaultDueDay: number;
  defaultRent: number;
}

export interface AppData {
  version: number;
  seedVersion?: string;
  settings: KosSettings;
  tenants: Tenant[];
  payments: PaymentRecord[];
}

export interface UiPreferences {
  theme: "light" | "dark";
  textScale: "normal" | "large";
}

export interface MonthlyBillItem {
  tenant: Tenant;
  payment: PaymentRecord | null;
  month: string;
  dueDate: string; // YYYY-MM-DD
  expectedAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: BillStatus;
  daysLate: number;
}

export interface MonthSummary {
  totalTenants: number;
  paidCount: number;
  partialCount: number;
  unpaidCount: number; // belum_bayar + terlambat + cicil
  overdueCount: number;
  collectedAmount: number;
  remainingAmount: number;
  expectedAmount: number;
  byMethod: Record<PaymentMethod, number>;
}

export interface SixMonthPoint {
  month: string;
  shortLabel: string;
  fullLabel: string;
  totalTenants: number;
  paidCount: number;
  collectedAmount: number;
  remainingAmount: number;
  expectedAmount: number;
}

export interface TenantArrears {
  tenant: Tenant;
  unpaidMonths: MonthlyBillItem[];
  totalOwed: number;
}
