"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { getCurrentMonthKey, getTodayYmd } from "@/lib/format";
import { createInitialKosData } from "@/lib/initialKosData";
import {
  createDemoDataset,
  createEmptyAppData,
  createId,
  DEFAULT_UI_PREFS,
  loadAppDataFromStorage,
  loadUiPreferences,
  saveAppDataToStorage,
  saveUiPreferences,
  validateAppData,
} from "@/lib/storage";
import type {
  AppData,
  KosSettings,
  PaymentMethod,
  Tenant,
  UiPreferences,
} from "@/lib/types";

export interface TenantInput {
  name: string;
  room: string;
  phone: string;
  monthlyRent: number;
  dueDay: number;
  startDate: string;
  notes: string;
}

export interface PaymentInput {
  tenantId: string;
  month: string;
  amountPaid: number;
  paidAt: string;
  method: PaymentMethod;
  note: string;
}

interface KosContextValue {
  status: "loading" | "ready" | "error";
  errorMessage: string;
  currentUser: string | null;
  data: AppData;
  uiPrefs: UiPreferences;
  selectedMonth: string;
  todayYmd: string;
  toastMessage: string;
  setSelectedMonth: (month: string) => void;
  showToast: (msg: string) => void;
  setTheme: (theme: "light" | "dark") => void;
  setTextScale: (scale: "normal" | "large") => void;
  logout: () => Promise<void>;
  addTenant: (input: TenantInput) => boolean;
  updateTenant: (id: string, input: TenantInput) => boolean;
  toggleTenantActive: (id: string) => boolean;
  deleteTenant: (id: string) => boolean;
  recordPayment: (input: PaymentInput) => boolean;
  cancelPayment: (tenantId: string, month: string) => boolean;
  updateSettings: (nextSettings: KosSettings) => boolean;
  loadDemoData: () => boolean;
  clearDemoData: () => boolean;
  restoreInitialKosData: () => boolean;
  importBackupJson: (rawJson: string) => { ok: boolean; error?: string };
  resetAllData: () => boolean;
  retryLoad: () => void;
}

const KosContext = createContext<KosContextValue | null>(null);

export function KosDataProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [data, setData] = useState<AppData>(() => createEmptyAppData());
  const [uiPrefs, setUiPrefs] = useState<UiPreferences>(DEFAULT_UI_PREFS);
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    getCurrentMonthKey()
  );
  const [todayYmd, setTodayYmd] = useState<string>(() => getTodayYmd());
  const [toastMessage, setToastMessage] = useState("");

  const showToast = useCallback((msg: string) => {
    setToastMessage("");
    requestAnimationFrame(() => {
      setToastMessage(msg);
    });
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(""), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const applyPrefsToDom = useCallback((prefs: UiPreferences) => {
    if (typeof document === "undefined") return;
    document.documentElement.setAttribute("data-theme", prefs.theme);
    document.documentElement.setAttribute("data-text-scale", prefs.textScale);
  }, []);

  const performLoad = useCallback(() => {
    setStatus("loading");
    setErrorMessage("");
    const currentToday = getTodayYmd();
    setTodayYmd(currentToday);
    const prefs = loadUiPreferences();
    setUiPrefs(prefs);
    applyPrefsToDom(prefs);

    const result = loadAppDataFromStorage();
    if (!result.ok) {
      setErrorMessage(result.error);
      setStatus("error");
      return;
    }
    setData(result.data);
    setStatus("ready");
  }, [applyPrefsToDom]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      performLoad();
    });
    return () => cancelAnimationFrame(raf);
  }, [performLoad]);

  useEffect(() => {
    let active = true;
    if (pathname !== "/login") {
      fetch("/api/auth/me", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then(
          (
            json: { authenticated?: boolean; user?: { username?: string } } | null
          ) => {
            if (active && json?.authenticated && json.user?.username) {
              setCurrentUser(json.user.username);
            }
          }
        )
        .catch(() => {
          // Session proxy enforces route protection cleanly
        });
    }
    return () => {
      active = false;
    };
  }, [pathname]);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setCurrentUser(null);
      router.replace("/login");
      router.refresh();
    }
  }, [router]);

  const commitData = useCallback(
    (updater: (prev: AppData) => AppData): boolean => {
      let nextSnapshot: AppData | null = null;
      let saved = false;
      setData((prev) => {
        const next = updater(prev);
        nextSnapshot = next;
        return next;
      });
      if (nextSnapshot) {
        saved = saveAppDataToStorage(nextSnapshot);
        if (!saved) {
          showToast(
            "Penyimpanan browser penuh atau diblokir. Unduh cadangan data Anda."
          );
          return false;
        }
      }
      return true;
    },
    [showToast]
  );

  const setTheme = useCallback(
    (theme: "light" | "dark") => {
      setUiPrefs((prev) => {
        const next = { ...prev, theme };
        saveUiPreferences(next);
        applyPrefsToDom(next);
        return next;
      });
    },
    [applyPrefsToDom]
  );

  const setTextScale = useCallback(
    (textScale: "normal" | "large") => {
      setUiPrefs((prev) => {
        const next = { ...prev, textScale };
        saveUiPreferences(next);
        applyPrefsToDom(next);
        return next;
      });
    },
    [applyPrefsToDom]
  );

  const addTenant = useCallback(
    (input: TenantInput) => {
      const newTenant: Tenant = {
        id: createId("t"),
        name: input.name.trim(),
        room: input.room.trim(),
        phone: input.phone.trim(),
        monthlyRent: Math.max(0, Math.round(input.monthlyRent)),
        dueDay: Math.max(1, Math.min(31, Math.round(input.dueDay))),
        startDate: input.startDate || todayYmd,
        active: true,
        notes: input.notes.trim(),
        isDemo: false,
        createdAt: new Date().toISOString(),
      };
      const ok = commitData((prev) => ({
        ...prev,
        tenants: [...prev.tenants, newTenant],
      }));
      if (ok) showToast(`Penghuni ${newTenant.name} ditambahkan.`);
      return ok;
    },
    [commitData, showToast, todayYmd]
  );

  const updateTenant = useCallback(
    (id: string, input: TenantInput) => {
      const ok = commitData((prev) => ({
        ...prev,
        tenants: prev.tenants.map((t) =>
          t.id === id
            ? {
                ...t,
                name: input.name.trim(),
                room: input.room.trim(),
                phone: input.phone.trim(),
                monthlyRent: Math.max(0, Math.round(input.monthlyRent)),
                dueDay: Math.max(1, Math.min(31, Math.round(input.dueDay))),
                startDate: input.startDate || t.startDate,
                notes: input.notes.trim(),
              }
            : t
        ),
      }));
      if (ok) showToast("Data penghuni diperbarui.");
      return ok;
    },
    [commitData, showToast]
  );

  const toggleTenantActive = useCallback(
    (id: string) => {
      let targetActive = true;
      const ok = commitData((prev) => ({
        ...prev,
        tenants: prev.tenants.map((t) => {
          if (t.id !== id) return t;
          targetActive = !t.active;
          return { ...t, active: targetActive };
        }),
      }));
      if (ok) {
        showToast(
          targetActive
            ? "Penghuni diaktifkan kembali."
            : "Penghuni ditandai sudah keluar."
        );
      }
      return ok;
    },
    [commitData, showToast]
  );

  const deleteTenant = useCallback(
    (id: string) => {
      const ok = commitData((prev) => ({
        ...prev,
        tenants: prev.tenants.filter((t) => t.id !== id),
        payments: prev.payments.filter((p) => p.tenantId !== id),
      }));
      if (ok) showToast("Data penghuni dihapus.");
      return ok;
    },
    [commitData, showToast]
  );

  const recordPayment = useCallback(
    (input: PaymentInput) => {
      const nowIso = new Date().toISOString();
      const ok = commitData((prev) => {
        const existingIndex = prev.payments.findIndex(
          (p) => p.tenantId === input.tenantId && p.month === input.month
        );
        const ownerTenant = prev.tenants.find((t) => t.id === input.tenantId);
        const isDemo = Boolean(ownerTenant?.isDemo);

        if (existingIndex >= 0) {
          const nextPayments = [...prev.payments];
          nextPayments[existingIndex] = {
            ...nextPayments[existingIndex],
            amountPaid: Math.max(0, Math.round(input.amountPaid)),
            paidAt: input.paidAt || todayYmd,
            method: input.method,
            note: input.note.trim(),
            updatedAt: nowIso,
          };
          return { ...prev, payments: nextPayments };
        }

        return {
          ...prev,
          payments: [
            ...prev.payments,
            {
              id: createId("p"),
              tenantId: input.tenantId,
              month: input.month,
              amountPaid: Math.max(0, Math.round(input.amountPaid)),
              paidAt: input.paidAt || todayYmd,
              method: input.method,
              note: input.note.trim(),
              isDemo,
              updatedAt: nowIso,
            },
          ],
        };
      });
      if (ok) showToast("Pembayaran berhasil dicatat.");
      return ok;
    },
    [commitData, showToast, todayYmd]
  );

  const cancelPayment = useCallback(
    (tenantId: string, month: string) => {
      const ok = commitData((prev) => ({
        ...prev,
        payments: prev.payments.filter(
          (p) => !(p.tenantId === tenantId && p.month === month)
        ),
      }));
      if (ok) showToast("Catatan pembayaran bulan ini dibatalkan.");
      return ok;
    },
    [commitData, showToast]
  );

  const updateSettings = useCallback(
    (nextSettings: KosSettings) => {
      const ok = commitData((prev) => ({
        ...prev,
        settings: {
          kosName: nextSettings.kosName.trim() || "Catatan Kos",
          ownerName: nextSettings.ownerName.trim(),
          bankInfo: nextSettings.bankInfo.trim(),
          defaultDueDay: Math.max(
            1,
            Math.min(31, Math.round(nextSettings.defaultDueDay || 5))
          ),
          defaultRent: Math.max(0, Math.round(nextSettings.defaultRent || 0)),
        },
      }));
      if (ok) showToast("Pengaturan kos disimpan.");
      return ok;
    },
    [commitData, showToast]
  );

  const loadDemoData = useCallback(() => {
    const activeMonth = getCurrentMonthKey();
    const demo = createDemoDataset(activeMonth, todayYmd);
    const ok = commitData((prev) => {
      const realTenants = prev.tenants.filter((t) => !t.isDemo);
      const realPayments = prev.payments.filter((p) => !p.isDemo);
      return {
        ...prev,
        tenants: [...realTenants, ...demo.tenants],
        payments: [...realPayments, ...demo.payments],
      };
    });
    setSelectedMonth(activeMonth);
    if (ok) {
      showToast("Data contoh simulasi dimuat. Semua item bertanda [Contoh].");
    }
    return ok;
  }, [commitData, showToast, todayYmd]);

  const clearDemoData = useCallback(() => {
    const ok = commitData((prev) => ({
      ...prev,
      tenants: prev.tenants.filter((t) => !t.isDemo),
      payments: prev.payments.filter((p) => !p.isDemo),
    }));
    if (ok) showToast("Semua data contoh simulasi dihapus.");
    return ok;
  }, [commitData, showToast]);

  const importBackupJson = useCallback(
    (rawJson: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(rawJson) as unknown;
        const validated = validateAppData(parsed);
        if (!validated.ok) {
          return { ok: false, error: validated.error };
        }
        const saved = saveAppDataToStorage(validated.data);
        if (!saved) {
          return {
            ok: false,
            error: "Gagal menyimpan data cadangan ke penyimpanan browser.",
          };
        }
        setData(validated.data);
        setStatus("ready");
        showToast(
          `Cadangan dipulihkan (${validated.data.tenants.length} penghuni).`
        );
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "File yang dipilih bukan file JSON cadangan yang valid.",
        };
      }
    },
    [showToast]
  );

  const resetAllData = useCallback(() => {
    const empty = createEmptyAppData();
    const saved = saveAppDataToStorage(empty);
    if (!saved) {
      showToast("Gagal menghapus penyimpanan browser.");
      return false;
    }
    setData(empty);
    setStatus("ready");
    setErrorMessage("");
    showToast("Semua data kos dikosongkan.");
    return true;
  }, [showToast]);

  const restoreInitialKosData = useCallback(() => {
    const seeded = createInitialKosData();
    const saved = saveAppDataToStorage(seeded);
    if (!saved) {
      showToast("Gagal menyimpan data awal kos ke penyimpanan browser.");
      return false;
    }
    setData(seeded);
    setStatus("ready");
    setErrorMessage("");
    setSelectedMonth(getCurrentMonthKey());
    showToast("Data awal kos (34 penghuni) berhasil dimuat.");
    return true;
  }, [showToast]);

  const value = useMemo<KosContextValue>(
    () => ({
      status,
      errorMessage,
      currentUser,
      data,
      uiPrefs,
      selectedMonth,
      todayYmd,
      toastMessage,
      setSelectedMonth,
      showToast,
      setTheme,
      setTextScale,
      logout,
      addTenant,
      updateTenant,
      toggleTenantActive,
      deleteTenant,
      recordPayment,
      cancelPayment,
      updateSettings,
      loadDemoData,
      clearDemoData,
      restoreInitialKosData,
      importBackupJson,
      resetAllData,
      retryLoad: performLoad,
    }),
    [
      status,
      errorMessage,
      currentUser,
      data,
      uiPrefs,
      selectedMonth,
      todayYmd,
      toastMessage,
      showToast,
      setTheme,
      setTextScale,
      logout,
      addTenant,
      updateTenant,
      toggleTenantActive,
      deleteTenant,
      recordPayment,
      cancelPayment,
      updateSettings,
      loadDemoData,
      clearDemoData,
      restoreInitialKosData,
      importBackupJson,
      resetAllData,
      performLoad,
    ]
  );

  return <KosContext.Provider value={value}>{children}</KosContext.Provider>;
}

export function useKosData(): KosContextValue {
  const ctx = useContext(KosContext);
  if (!ctx) {
    throw new Error("useKosData harus digunakan di dalam KosDataProvider.");
  }
  return ctx;
}
