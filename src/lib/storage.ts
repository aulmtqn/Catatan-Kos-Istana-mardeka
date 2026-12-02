import { getTodayYmd, shiftMonth } from "./format";
import type { AppData, KosSettings, PaymentRecord, Tenant, UiPreferences } from "./types";

export const STORAGE_KEY = "catatan-kos-data-v1";
export const UI_PREFS_KEY = "catatan-kos-ui-prefs";

export const DEFAULT_SETTINGS: KosSettings = {
  kosName: "Catatan Kos",
  ownerName: "",
  bankInfo: "",
  defaultDueDay: 5,
  defaultRent: 0,
};

export const DEFAULT_UI_PREFS: UiPreferences = {
  theme: "light",
  textScale: "normal",
};

export function createEmptyAppData(): AppData {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    tenants: [],
    payments: [],
  };
}

export function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function validateAppData(raw: unknown): { ok: true; data: AppData } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Format file tidak valid (harus berupa objek JSON)." };
  }
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.tenants) || !Array.isArray(obj.payments)) {
    return { ok: false, error: "Struktur cadangan tidak lengkap (data penghuni atau pembayaran tidak ditemukan)." };
  }

  const rawSettings = (obj.settings && typeof obj.settings === "object" ? obj.settings : {}) as Record<string, unknown>;
  const settings: KosSettings = {
    kosName: typeof rawSettings.kosName === "string" && rawSettings.kosName.trim() ? rawSettings.kosName : DEFAULT_SETTINGS.kosName,
    ownerName: typeof rawSettings.ownerName === "string" ? rawSettings.ownerName : "",
    bankInfo: typeof rawSettings.bankInfo === "string" ? rawSettings.bankInfo : "",
    defaultDueDay:
      typeof rawSettings.defaultDueDay === "number" && rawSettings.defaultDueDay >= 1 && rawSettings.defaultDueDay <= 31
        ? Math.round(rawSettings.defaultDueDay)
        : 5,
    defaultRent:
      typeof rawSettings.defaultRent === "number" && rawSettings.defaultRent >= 0
        ? Math.round(rawSettings.defaultRent)
        : 0,
  };

  const tenants: Tenant[] = [];
  for (const item of obj.tenants) {
    if (!item || typeof item !== "object") continue;
    const t = item as Record<string, unknown>;
    if (typeof t.id !== "string" || typeof t.name !== "string" || typeof t.room !== "string") {
      return { ok: false, error: "Ada data penghuni yang rusak atau tidak memiliki nama dan kamar." };
    }
    tenants.push({
      id: t.id,
      name: t.name,
      room: t.room,
      phone: typeof t.phone === "string" ? t.phone : "",
      monthlyRent: typeof t.monthlyRent === "number" && t.monthlyRent >= 0 ? Math.round(t.monthlyRent) : 0,
      dueDay: typeof t.dueDay === "number" && t.dueDay >= 1 && t.dueDay <= 31 ? Math.round(t.dueDay) : 5,
      startDate: typeof t.startDate === "string" ? t.startDate : getTodayYmd(),
      active: typeof t.active === "boolean" ? t.active : true,
      notes: typeof t.notes === "string" ? t.notes : "",
      isDemo: Boolean(t.isDemo),
      createdAt: typeof t.createdAt === "string" ? t.createdAt : new Date().toISOString(),
    });
  }

  const payments: PaymentRecord[] = [];
  for (const item of obj.payments) {
    if (!item || typeof item !== "object") continue;
    const p = item as Record<string, unknown>;
    if (typeof p.id !== "string" || typeof p.tenantId !== "string" || typeof p.month !== "string") {
      return { ok: false, error: "Ada catatan pembayaran yang rusak atau tidak memiliki bulan tagihan." };
    }
    const method = p.method === "Tunai" || p.method === "Transfer" || p.method === "QRIS" ? p.method : "Tunai";
    payments.push({
      id: p.id,
      tenantId: p.tenantId,
      month: p.month,
      amountPaid: typeof p.amountPaid === "number" && p.amountPaid >= 0 ? Math.round(p.amountPaid) : 0,
      paidAt: typeof p.paidAt === "string" ? p.paidAt : getTodayYmd(),
      method,
      note: typeof p.note === "string" ? p.note : "",
      isDemo: Boolean(p.isDemo),
      updatedAt: typeof p.updatedAt === "string" ? p.updatedAt : new Date().toISOString(),
    });
  }

  return {
    ok: true,
    data: {
      version: 1,
      settings,
      tenants,
      payments,
    },
  };
}

export function loadAppDataFromStorage(): { ok: true; data: AppData } | { ok: false; error: string } {
  try {
    if (typeof window === "undefined") {
      return { ok: true, data: createEmptyAppData() };
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ok: true, data: createEmptyAppData() };
    }
    const parsed = JSON.parse(raw) as unknown;
    return validateAppData(parsed);
  } catch {
    return {
      ok: false,
      error: "Penyimpanan browser gagal dibaca atau format datanya rusak.",
    };
  }
}

export function saveAppDataToStorage(data: AppData): boolean {
  try {
    if (typeof window === "undefined") return true;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function loadUiPreferences(): UiPreferences {
  try {
    if (typeof window === "undefined") return DEFAULT_UI_PREFS;
    const raw = window.localStorage.getItem(UI_PREFS_KEY);
    if (!raw) return DEFAULT_UI_PREFS;
    const parsed = JSON.parse(raw) as Partial<UiPreferences>;
    return {
      theme: parsed.theme === "dark" ? "dark" : "light",
      textScale: parsed.textScale === "large" ? "large" : "normal",
    };
  } catch {
    return DEFAULT_UI_PREFS;
  }
}

export function saveUiPreferences(prefs: UiPreferences): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(UI_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota failure on visual preference
  }
}

export function createDemoDataset(currentMonth: string, todayYmd: string): {
  tenants: Tenant[];
  payments: PaymentRecord[];
} {
  const dayOfMonth = Number.parseInt(todayYmd.split("-")[2] ?? "10", 10);
  const pastDueDay = dayOfMonth > 3 ? dayOfMonth - 3 : 1;
  const upcomingDueDay = dayOfMonth < 26 ? dayOfMonth + 4 : 28;
  const prevMonth = shiftMonth(currentMonth, -1);
  const twoMonthsAgo = shiftMonth(currentMonth, -2);
  const startMonth = shiftMonth(currentMonth, -3);
  const nowIso = new Date().toISOString();

  const tenants: Tenant[] = [
    {
      id: "demo_t1",
      name: "Penghuni Contoh 1",
      room: "01",
      phone: "",
      monthlyRent: 850000,
      dueDay: pastDueDay,
      startDate: `${startMonth}-01`,
      active: true,
      notes: "Data simulasi status terlambat",
      isDemo: true,
      createdAt: nowIso,
    },
    {
      id: "demo_t2",
      name: "Penghuni Contoh 2",
      room: "02",
      phone: "",
      monthlyRent: 900000,
      dueDay: upcomingDueDay,
      startDate: `${startMonth}-01`,
      active: true,
      notes: "Data simulasi status belum bayar",
      isDemo: true,
      createdAt: nowIso,
    },
    {
      id: "demo_t3",
      name: "Penghuni Contoh 3",
      room: "03",
      phone: "",
      monthlyRent: 1000000,
      dueDay: pastDueDay,
      startDate: `${startMonth}-01`,
      active: true,
      notes: "Data simulasi status cicil sebagian",
      isDemo: true,
      createdAt: nowIso,
    },
    {
      id: "demo_t4",
      name: "Penghuni Contoh 4",
      room: "04",
      phone: "",
      monthlyRent: 850000,
      dueDay: 5,
      startDate: `${startMonth}-01`,
      active: true,
      notes: "Data simulasi status lunas transfer",
      isDemo: true,
      createdAt: nowIso,
    },
    {
      id: "demo_t5",
      name: "Penghuni Contoh 5",
      room: "05",
      phone: "",
      monthlyRent: 950000,
      dueDay: 10,
      startDate: `${startMonth}-01`,
      active: true,
      notes: "Data simulasi status lunas tunai",
      isDemo: true,
      createdAt: nowIso,
    },
  ];

  const payments: PaymentRecord[] = [
    {
      id: "demo_p1",
      tenantId: "demo_t3",
      month: currentMonth,
      amountPaid: 500000,
      paidAt: todayYmd,
      method: "Tunai",
      note: "Titip setengah dulu (simulasi)",
      isDemo: true,
      updatedAt: nowIso,
    },
    {
      id: "demo_p2",
      tenantId: "demo_t4",
      month: currentMonth,
      amountPaid: 850000,
      paidAt: todayYmd,
      method: "Transfer",
      note: "Lunas transfer (simulasi)",
      isDemo: true,
      updatedAt: nowIso,
    },
    {
      id: "demo_p3",
      tenantId: "demo_t5",
      month: currentMonth,
      amountPaid: 950000,
      paidAt: todayYmd,
      method: "QRIS",
      note: "Lunas QRIS (simulasi)",
      isDemo: true,
      updatedAt: nowIso,
    },
    {
      id: "demo_p4",
      tenantId: "demo_t4",
      month: prevMonth,
      amountPaid: 850000,
      paidAt: `${prevMonth}-04`,
      method: "Transfer",
      note: "Lunas bulan lalu (simulasi)",
      isDemo: true,
      updatedAt: nowIso,
    },
    {
      id: "demo_p5",
      tenantId: "demo_t5",
      month: prevMonth,
      amountPaid: 950000,
      paidAt: `${prevMonth}-09`,
      method: "Tunai",
      note: "Lunas bulan lalu (simulasi)",
      isDemo: true,
      updatedAt: nowIso,
    },
    {
      id: "demo_p6",
      tenantId: "demo_t2",
      month: prevMonth,
      amountPaid: 900000,
      paidAt: `${prevMonth}-11`,
      method: "Transfer",
      note: "Lunas bulan lalu (simulasi)",
      isDemo: true,
      updatedAt: nowIso,
    },
    {
      id: "demo_p7",
      tenantId: "demo_t4",
      month: twoMonthsAgo,
      amountPaid: 850000,
      paidAt: `${twoMonthsAgo}-05`,
      method: "Transfer",
      note: "Lunas 2 bulan lalu (simulasi)",
      isDemo: true,
      updatedAt: nowIso,
    },
    {
      id: "demo_p8",
      tenantId: "demo_t5",
      month: twoMonthsAgo,
      amountPaid: 950000,
      paidAt: `${twoMonthsAgo}-08`,
      method: "Tunai",
      note: "Lunas 2 bulan lalu (simulasi)",
      isDemo: true,
      updatedAt: nowIso,
    },
  ];

  return { tenants, payments };
}
