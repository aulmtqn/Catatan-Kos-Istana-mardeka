"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getMonthlyBills, getMonthSummary } from "@/lib/billing";
import { formatShortDate } from "@/lib/format";
import { useKosData } from "./KosDataProvider";
import {
  AlertIcon,
  BillIcon,
  ChartIcon,
  HouseIcon,
  LogoutIcon,
  MoonIcon,
  SettingsIcon,
  SunIcon,
  UsersIcon,
} from "./Icons";

const NAV_ITEMS = [
  { href: "/", label: "Tagihan", icon: BillIcon },
  { href: "/penghuni", label: "Penghuni", icon: UsersIcon },
  { href: "/rekap", label: "Rekap", icon: ChartIcon },
  { href: "/pengaturan", label: "Pengaturan", icon: SettingsIcon },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    status,
    errorMessage,
    currentUser,
    data,
    uiPrefs,
    selectedMonth,
    todayYmd,
    toastMessage,
    setTheme,
    logout,
    clearDemoData,
    resetAllData,
    retryLoad,
  } = useKosData();

  if (pathname === "/login") {
    return (
      <div className="min-h-dvh bg-[var(--bg-page)] text-[var(--text-primary)]">
        <a href="#main-content" className="skip-link">
          Lewati ke isi utama
        </a>
        {children}
      </div>
    );
  }

  const bills = getMonthlyBills(
    data.tenants,
    data.payments,
    selectedMonth,
    todayYmd
  );
  const summary = getMonthSummary(bills);
  const hasDemoData = data.tenants.some((t) => t.isDemo);
  const nextTheme = uiPrefs.theme === "dark" ? "light" : "dark";
  const themeLabel =
    uiPrefs.theme === "dark" ? "Ganti ke tema terang" : "Ganti ke tema gelap";

  return (
    <div className="min-h-dvh bg-[var(--bg-page)] text-[var(--text-primary)] lg:flex">
      <a href="#main-content" className="skip-link">
        Lewati ke isi utama
      </a>

      {/* Desktop Deep Forest Sidebar (>= 1024px) adapted from Figma DASHBOARD ADMIN */}
      <aside
        aria-label="Menu samping"
        className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between bg-[var(--brand-deep)] text-[var(--brand-deep-text)] p-5"
      >
        <div>
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl p-2 text-[var(--brand-deep-text)] hover:bg-white/10"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <HouseIcon className="h-6 w-6" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-base font-bold leading-tight">
                {data.settings.kosName || "Catatan Kos"}
              </span>
              <span className="block truncate text-xs text-[var(--brand-deep-muted)]">
                Pantau Sewa Kos
              </span>
            </span>
          </Link>

          <nav aria-label="Navigasi utama desktop" className="mt-7 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-[48px] items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-white text-[#074337] shadow-sm"
                      : "text-[var(--brand-deep-muted)] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-5 w-5 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.href === "/" && summary.unpaidCount > 0 ? (
                    <span
                      className={`tabular-nums rounded-md px-2 py-0.5 text-xs font-bold ${
                        isActive
                          ? "bg-[#FDEFE8] text-[#97321B]"
                          : "bg-white/15 text-white"
                      }`}
                    >
                      {summary.unpaidCount}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 border-t border-white/15 pt-4">
          {currentUser ? (
            <p className="truncate px-1 text-xs font-semibold text-white">
              Akun: {currentUser}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => setTheme(nextTheme)}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-sm font-medium text-white hover:bg-white/15"
          >
            <span>{uiPrefs.theme === "dark" ? "Mode Gelap" : "Mode Terang"}</span>
            {uiPrefs.theme === "dark" ? (
              <MoonIcon className="h-4 w-4" />
            ) : (
              <SunIcon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-sm font-semibold text-white hover:bg-white/15"
          >
            <span>Keluar</span>
            <LogoutIcon className="h-4 w-4" />
          </button>
          <p className="px-1 text-xs text-[var(--brand-deep-muted)]">
            Hari ini: {formatShortDate(todayYmd)}
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile & Tablet Compact Header (< 1024px) adapted from Figma Mobile HOME */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 lg:hidden">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 rounded-lg py-0.5"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-subtle,var(--bg-subtle))] text-[var(--brand-text)] border border-[var(--border-subtle)]">
              <HouseIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-base font-bold leading-tight text-[var(--text-primary)]">
                {data.settings.kosName || "Catatan Kos"}
              </span>
              <span className="block text-xs text-[var(--text-muted)]">
                {formatShortDate(todayYmd)}
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme(nextTheme)}
              aria-label={themeLabel}
              className="inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              {uiPrefs.theme === "dark" ? (
                <MoonIcon className="h-4 w-4" />
              ) : (
                <SunIcon className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {uiPrefs.theme === "dark" ? "Gelap" : "Terang"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              aria-label="Keluar dari akun"
              className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--badge-late-bg)] hover:text-[var(--badge-late-text)]"
            >
              <LogoutIcon className="h-4 w-4" />
              <span>Keluar</span>
            </button>
          </div>
        </header>

        {/* Demo Mode Banner */}
        {hasDemoData && status === "ready" ? (
          <div
            role="region"
            aria-label="Pemberitahuan mode data contoh"
            className="border-b border-[var(--border-subtle)] bg-[var(--badge-unpaid-bg)] px-4 py-2.5 text-[var(--badge-unpaid-text)]"
          >
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
              <p className="text-xs sm:text-sm font-medium">
                Mode Data Contoh sedang aktif. Item bertanda [Contoh] hanya simulasi, bukan data asli.
              </p>
              <button
                type="button"
                onClick={clearDemoData}
                className="min-h-[44px] rounded-lg border border-current bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:opacity-90"
              >
                Hapus Data Contoh
              </button>
            </div>
          </div>
        ) : null}

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-5xl flex-1 px-4 pt-5 pb-28 sm:px-6 lg:px-8 lg:py-8"
        >
          {status === "loading" ? (
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-[45dvh] flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center shadow-[var(--shadow-card)]"
            >
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--border-subtle)] border-t-[var(--brand-primary)]" />
              <p className="mt-4 text-base font-semibold text-[var(--text-primary)]">
                Memuat data kos...
              </p>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Menyiapkan daftar penghuni dan status tagihan bulan ini.
              </p>
            </div>
          ) : status === "error" ? (
            <div
              role="alert"
              className="rounded-2xl border border-[var(--accent-terracotta)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]"
            >
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--badge-late-bg)] text-[var(--badge-late-text)]">
                  <AlertIcon className="h-5 w-5" />
                </span>
                <div>
                  <h1 className="text-lg font-bold text-[var(--text-primary)]">
                    Gagal Memuat Data Kos
                  </h1>
                  <p className="mt-1 text-sm text-[var(--text-muted)]">
                    {errorMessage ||
                      "Terjadi masalah saat membaca data dari penyimpanan browser."}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={retryLoad}
                      className="min-h-[44px] rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
                    >
                      Coba Muat Ulang
                    </button>
                    <button
                      type="button"
                      onClick={resetAllData}
                      className="min-h-[44px] rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                    >
                      Mulai dengan Data Kosong
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Mobile & Tablet Fixed Bottom Navigation (< 1024px) adapted from Figma Mobile */}
      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-[var(--bg-subtle)] text-[var(--brand-text)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span className="relative inline-flex">
                    <Icon className="h-5 w-5" />
                    {item.href === "/" && summary.unpaidCount > 0 ? (
                      <span
                        aria-label={`${summary.unpaidCount} belum bayar`}
                        className="tabular-nums -top-1.5 -right-3 absolute inline-flex min-w-[18px] items-center justify-center rounded-full bg-[var(--accent-terracotta-strong)] px-1 text-[10px] font-bold leading-4 text-white ring-2 ring-[var(--bg-surface)]"
                      >
                        {summary.unpaidCount}
                      </span>
                    ) : null}
                  </span>
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Polite live toast feedback */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 lg:bottom-6 lg:justify-end lg:px-6"
      >
        {toastMessage ? (
          <div className="pointer-events-auto rounded-xl bg-[var(--brand-deep)] px-4 py-3 text-sm font-semibold text-[var(--brand-deep-text)] shadow-lg border border-white/15">
            {toastMessage}
          </div>
        ) : null}
      </div>
    </div>
  );
}
