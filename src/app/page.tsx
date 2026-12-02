"use client";

import React, { useMemo, useState } from "react";
import {
  buildMonthlySummaryWhatsApp,
  buildReceiptMessage,
  buildReminderMessage,
  getMonthlyBills,
  getMonthSummary,
} from "@/lib/billing";
import {
  formatMonthLabel,
  formatRupiah,
  formatShortDate,
  getCurrentMonthKey,
  shiftMonth,
} from "@/lib/format";
import type { MonthlyBillItem } from "@/lib/types";
import { useKosData } from "@/components/KosDataProvider";
import {
  BillIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  SearchIcon,
  WhatsAppIcon,
} from "@/components/Icons";
import { Modal } from "@/components/Modal";
import { PaymentModal } from "@/components/PaymentModal";
import { ReminderModal } from "@/components/ReminderModal";
import { BillStatusBadge, DemoBadge } from "@/components/StatusBadge";
import { TenantFormModal } from "@/components/TenantFormModal";

type FilterTab = "semua" | "belum_bayar" | "lunas";

export default function TagihanPage() {
  const {
    data,
    selectedMonth,
    setSelectedMonth,
    todayYmd,
    cancelPayment,
    loadDemoData,
  } = useKosData();

  const [filterTab, setFilterTab] = useState<FilterTab>("semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [paymentTarget, setPaymentTarget] = useState<MonthlyBillItem | null>(
    null
  );
  const [reminderState, setReminderState] = useState<{
    open: boolean;
    title: string;
    recipientLabel: string;
    phone: string;
    message: string;
  }>({
    open: false,
    title: "",
    recipientLabel: "",
    phone: "",
    message: "",
  });
  const [detailBill, setDetailBill] = useState<MonthlyBillItem | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [showAddTenant, setShowAddTenant] = useState(false);

  const currentMonth = getCurrentMonthKey();

  const allBills = useMemo(
    () =>
      getMonthlyBills(data.tenants, data.payments, selectedMonth, todayYmd),
    [data.tenants, data.payments, selectedMonth, todayYmd]
  );

  const summary = useMemo(() => getMonthSummary(allBills), [allBills]);

  const filteredBills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allBills.filter((item) => {
      if (filterTab === "belum_bayar" && item.status === "lunas") return false;
      if (filterTab === "lunas" && item.status !== "lunas") return false;
      if (!q) return true;
      return (
        item.tenant.name.toLowerCase().includes(q) ||
        item.tenant.room.toLowerCase().includes(q)
      );
    });
  }, [allBills, filterTab, searchQuery]);

  const unpaidList = filteredBills.filter((b) => b.status !== "lunas");
  const paidList = filteredBills.filter((b) => b.status === "lunas");

  const progressPct =
    summary.totalTenants > 0
      ? Math.round((summary.paidCount / summary.totalTenants) * 100)
      : 0;

  function openReminder(item: MonthlyBillItem) {
    setReminderState({
      open: true,
      title: `Ingatkan Tagihan - Kamar ${item.tenant.room}`,
      recipientLabel: `${item.tenant.name}${
        item.tenant.phone ? ` (${item.tenant.phone})` : ""
      }`,
      phone: item.tenant.phone,
      message: buildReminderMessage(item, data.settings),
    });
  }

  function openReceiptWa(item: MonthlyBillItem) {
    setReminderState({
      open: true,
      title: `Bukti Pembayaran - Kamar ${item.tenant.room}`,
      recipientLabel: `${item.tenant.name}${
        item.tenant.phone ? ` (${item.tenant.phone})` : ""
      }`,
      phone: item.tenant.phone,
      message: buildReceiptMessage(item, data.settings),
    });
  }

  function openSummaryWa() {
    setReminderState({
      open: true,
      title: `Rekap Tagihan ${formatMonthLabel(selectedMonth)}`,
      recipientLabel: "Keluarga / Pengelola Kos",
      phone: "__ANY__",
      message: buildMonthlySummaryWhatsApp(
        summary,
        allBills,
        selectedMonth,
        data.settings
      ),
    });
  }

  function handleTabKeyDown(e: React.KeyboardEvent, idx: number) {
    const order: FilterTab[] = ["semua", "belum_bayar", "lunas"];
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setFilterTab(order[(idx + 1) % order.length]);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setFilterTab(order[(idx - 1 + order.length) % order.length]);
    }
  }

  function renderBillCard(item: MonthlyBillItem) {
    const isPaid = item.status === "lunas";
    return (
      <article
        key={item.tenant.id}
        className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]"
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-bold text-[var(--brand-text)]">
                  Kamar {item.tenant.room}
                </span>
                {item.tenant.isDemo ? <DemoBadge /> : null}
              </div>
              <h3 className="mt-2 text-base font-bold text-[var(--text-primary)]">
                {item.tenant.name}
              </h3>
            </div>
            <BillStatusBadge status={item.status} daysLate={item.daysLate} />
          </div>

          <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
            <div>
              <p className="text-xs text-[var(--text-muted)]">
                {isPaid
                  ? `Dibayar ${item.payment?.paidAt ? formatShortDate(item.payment.paidAt) : "-"} (${item.payment?.method ?? "Tunai"})`
                  : item.status === "cicil"
                    ? `Sisa dari ${formatRupiah(item.expectedAmount)}`
                    : `Jatuh tempo ${formatShortDate(item.dueDate)}`}
              </p>
              <p
                className={`tabular-nums mt-0.5 text-lg font-bold ${
                  isPaid
                    ? "text-[var(--brand-text)]"
                    : "text-[var(--text-primary)]"
                }`}
              >
                {isPaid
                  ? formatRupiah(item.paidAmount)
                  : formatRupiah(item.remainingAmount)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {isPaid ? (
            <button
              type="button"
              onClick={() => {
                setDetailBill(item);
                setConfirmCancel(false);
              }}
              className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            >
              Detail &amp; Kwitansi
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setPaymentTarget(item)}
                className="min-h-[46px] flex-1 rounded-xl bg-[var(--brand-primary)] px-3.5 py-2 text-sm font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
              >
                {item.status === "cicil" ? "Catat Cicilan" : "Tandai Lunas"}
              </button>
              <button
                type="button"
                onClick={() => openReminder(item)}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>Ingatkan</span>
              </button>
            </>
          )}
        </div>
      </article>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page title & Month Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[var(--brand-text)]">
            Pantau pembayaran bulanan
          </p>
          <h1 className="mt-0.5 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            Tagihan Kos
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 shadow-[var(--shadow-card)]">
            <button
              type="button"
              onClick={() => setSelectedMonth(shiftMonth(selectedMonth, -1))}
              aria-label="Bulan sebelumnya"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>
            <span className="min-w-[140px] px-2 text-center text-sm font-bold text-[var(--text-primary)]">
              {formatMonthLabel(selectedMonth)}
            </span>
            <button
              type="button"
              onClick={() => setSelectedMonth(shiftMonth(selectedMonth, 1))}
              aria-label="Bulan berikutnya"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            >
              <ChevronRightIcon className="h-5 w-5" />
            </button>
          </div>

          {selectedMonth !== currentMonth ? (
            <button
              type="button"
              onClick={() => setSelectedMonth(currentMonth)}
              className="min-h-[44px] rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              Bulan Ini
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setShowAddTenant(true)}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Tambah Penghuni</span>
          </button>
        </div>
      </div>

      {/* Empty State (no eligible tenants) */}
      {allBills.length === 0 ? (
        <section
          aria-label="Daftar tagihan masih kosong"
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center shadow-[var(--shadow-card)] sm:p-10"
        >
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-subtle)] text-[var(--brand-text)]">
            <BillIcon className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-[var(--text-primary)]">
            {data.tenants.length === 0
              ? "Belum Ada Data Penghuni Kos"
              : `Belum Ada Penghuni Aktif pada ${formatMonthLabel(selectedMonth)}`}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-muted)]">
            {data.tenants.length === 0
              ? "Tambahkan nama penghuni dan nomor kamarnya satu kali. Setiap bulan, daftar siapa yang belum bayar otomatis muncul di halaman ini."
              : "Semua penghuni yang tercatat mulai masuk setelah bulan ini atau sudah ditandai keluar."}
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setShowAddTenant(true)}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)] sm:w-auto"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Tambah Penghuni Pertama</span>
            </button>
            {data.tenants.length === 0 ? (
              <button
                type="button"
                onClick={loadDemoData}
                className="min-h-[48px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)] sm:w-auto"
              >
                Coba Data Contoh (Simulasi)
              </button>
            ) : null}
          </div>
        </section>
      ) : (
        <>
          {/* Focal Summary Banner */}
          <section
            aria-label="Ringkasan pembayaran bulan ini"
            className="rounded-2xl bg-[var(--brand-deep)] p-5 text-[var(--brand-deep-text)] shadow-[var(--shadow-card)] sm:p-6"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold text-[var(--brand-deep-muted)]">
                  Ringkasan {formatMonthLabel(selectedMonth)}
                </p>
                {summary.unpaidCount > 0 ? (
                  <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
                    {summary.unpaidCount} Orang Belum Bayar
                  </h2>
                ) : (
                  <h2 className="mt-1 flex items-center gap-2 text-2xl font-bold sm:text-3xl">
                    <CheckCircleIcon className="h-7 w-7 shrink-0" />
                    <span>Semua Penghuni Sudah Lunas</span>
                  </h2>
                )}
                <p className="tabular-nums mt-1 text-sm text-[var(--brand-deep-muted)]">
                  {summary.unpaidCount > 0
                    ? `Belum masuk: ${formatRupiah(summary.remainingAmount)}${
                        summary.overdueCount > 0
                          ? ` (${summary.overdueCount} sudah lewat jatuh tempo)`
                          : ""
                      }`
                    : `Total sewa diterima bulan ini: ${formatRupiah(
                        summary.collectedAmount
                      )}`}
                </p>
              </div>

              <button
                type="button"
                onClick={openSummaryWa}
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#074337] hover:bg-[#DFF5E7]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Kirim Rekap WA</span>
              </button>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--brand-deep-muted)]">
                <span>
                  {summary.paidCount} dari {summary.totalTenants} kamar lunas (
                  {progressPct}%)
                </span>
                <span className="tabular-nums">
                  Masuk: {formatRupiah(summary.collectedAmount)}
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Persentase kamar yang sudah lunas"
                className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/20"
              >
                <div
                  className="h-full rounded-full bg-[#63C48A] transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </section>

          {/* Filter Tabs & Search */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Filter status pembayaran"
              className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 shadow-[var(--shadow-card)] sm:inline-flex"
            >
              {[
                {
                  key: "semua" as FilterTab,
                  label: "Semua",
                  count: allBills.length,
                },
                {
                  key: "belum_bayar" as FilterTab,
                  label: "Belum Bayar",
                  count: summary.unpaidCount,
                },
                {
                  key: "lunas" as FilterTab,
                  label: "Lunas",
                  count: summary.paidCount,
                },
              ].map((tab, idx) => {
                const selected = filterTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setFilterTab(tab.key)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`min-h-[44px] rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                      selected
                        ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                        : "text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                    }`}
                  >
                    {tab.label}{" "}
                    <span className="tabular-nums">({tab.count})</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <label htmlFor="tagihan-search" className="sr-only">
                Cari nama penghuni atau nomor kamar
              </label>
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                id="tagihan-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau kamar..."
                className="min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] py-2 pr-3.5 pl-10 text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          {/* Filtered Empty State */}
          {filteredBills.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center shadow-[var(--shadow-card)]">
              <p className="text-base font-bold text-[var(--text-primary)]">
                Tidak ada data yang cocok
              </p>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                {searchQuery
                  ? `Tidak ditemukan penghuni atau kamar dengan kata "${searchQuery}".`
                  : filterTab === "belum_bayar"
                    ? "Semua penghuni pada bulan ini sudah lunas."
                    : "Belum ada penghuni yang tercatat lunas pada bulan ini."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilterTab("semua");
                  setSearchQuery("");
                }}
                className="mt-4 min-h-[44px] rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
              >
                Tampilkan Semua Tagihan
              </button>
            </div>
          ) : (
            <>
              {/* Mobile & Tablet Card Grid (< 1024px) */}
              <div className="space-y-6 lg:hidden">
                {unpaidList.length > 0 ? (
                  <section aria-label="Perlu ditagih">
                    <h2 className="mb-3 text-sm font-bold text-[var(--accent-terracotta)]">
                      Perlu ditagih ({unpaidList.length})
                    </h2>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {unpaidList.map(renderBillCard)}
                    </div>
                  </section>
                ) : null}

                {paidList.length > 0 ? (
                  <section aria-label="Sudah lunas">
                    <h2 className="mb-3 text-sm font-bold text-[var(--brand-text)]">
                      Sudah lunas ({paidList.length})
                    </h2>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {paidList.map(renderBillCard)}
                    </div>
                  </section>
                ) : null}
              </div>

              {/* Desktop Table (>= 1024px) adapted from Figma KELOLA TAGIHAN */}
              <div className="hidden overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] lg:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-muted)]">
                      <th className="px-4 py-3.5">Kamar</th>
                      <th className="px-4 py-3.5">Penghuni</th>
                      <th className="px-4 py-3.5">Jatuh Tempo</th>
                      <th className="px-4 py-3.5">Tagihan</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {filteredBills.map((item) => {
                      const isPaid = item.status === "lunas";
                      return (
                        <tr
                          key={item.tenant.id}
                          className="hover:bg-[var(--bg-muted)]/60"
                        >
                          <td className="px-4 py-3.5 font-bold text-[var(--brand-text)]">
                            Kamar {item.tenant.room}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                              <span>{item.tenant.name}</span>
                              {item.tenant.isDemo ? <DemoBadge /> : null}
                            </div>
                            {item.tenant.phone ? (
                              <p className="text-xs text-[var(--text-muted)]">
                                {item.tenant.phone}
                              </p>
                            ) : null}
                          </td>
                          <td className="px-4 py-3.5 text-[var(--text-muted)]">
                            {formatShortDate(item.dueDate)}
                          </td>
                          <td className="tabular-nums px-4 py-3.5 font-bold text-[var(--text-primary)]">
                            {isPaid
                              ? formatRupiah(item.paidAmount)
                              : formatRupiah(item.remainingAmount)}
                            {item.status === "cicil" ? (
                              <span className="block text-xs font-normal text-[var(--text-muted)]">
                                Masuk {formatRupiah(item.paidAmount)}
                              </span>
                            ) : null}
                          </td>
                          <td className="px-4 py-3.5">
                            <BillStatusBadge
                              status={item.status}
                              daysLate={item.daysLate}
                            />
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center justify-end gap-2">
                              {isPaid ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDetailBill(item);
                                    setConfirmCancel(false);
                                  }}
                                  className="min-h-[44px] rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                                >
                                  Detail &amp; Kwitansi
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => setPaymentTarget(item)}
                                    className="min-h-[44px] rounded-xl bg-[var(--brand-primary)] px-3.5 py-2 text-xs font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
                                  >
                                    {item.status === "cicil"
                                      ? "Catat Cicilan"
                                      : "Tandai Lunas"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openReminder(item)}
                                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                                  >
                                    <WhatsAppIcon className="h-3.5 w-3.5" />
                                    <span>Ingatkan WA</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}

      {/* Payment Modal */}
      <PaymentModal
        bill={paymentTarget}
        onClose={() => setPaymentTarget(null)}
      />

      {/* WhatsApp Reminder / Summary Modal */}
      <ReminderModal
        open={reminderState.open}
        onClose={() => setReminderState((prev) => ({ ...prev, open: false }))}
        title={reminderState.title}
        recipientLabel={reminderState.recipientLabel}
        phone={reminderState.phone}
        initialMessage={reminderState.message}
      />

      {/* Paid Detail & Receipt Modal */}
      <Modal
        open={Boolean(detailBill)}
        onClose={() => {
          setDetailBill(null);
          setConfirmCancel(false);
        }}
        title={
          detailBill
            ? `Detail Tagihan - Kamar ${detailBill.tenant.room}`
            : "Detail Tagihan"
        }
        subtitle={
          detailBill
            ? `${detailBill.tenant.name} | ${formatMonthLabel(detailBill.month)}`
            : undefined
        }
      >
        {detailBill ? (
          <div className="space-y-4">
            <dl className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4">
              <div className="flex justify-between gap-2 py-3 text-sm">
                <dt className="text-[var(--text-muted)]">Status</dt>
                <dd>
                  <BillStatusBadge
                    status={detailBill.status}
                    daysLate={detailBill.daysLate}
                  />
                </dd>
              </div>
              <div className="flex justify-between gap-2 py-3 text-sm">
                <dt className="text-[var(--text-muted)]">Nominal Diterima</dt>
                <dd className="tabular-nums font-bold text-[var(--text-primary)]">
                  {formatRupiah(detailBill.paidAmount)}
                </dd>
              </div>
              <div className="flex justify-between gap-2 py-3 text-sm">
                <dt className="text-[var(--text-muted)]">Tanggal Bayar</dt>
                <dd className="font-semibold text-[var(--text-primary)]">
                  {detailBill.payment?.paidAt
                    ? formatShortDate(detailBill.payment.paidAt)
                    : "-"}
                </dd>
              </div>
              <div className="flex justify-between gap-2 py-3 text-sm">
                <dt className="text-[var(--text-muted)]">Metode</dt>
                <dd className="font-semibold text-[var(--text-primary)]">
                  {detailBill.payment?.method ?? "Tunai"}
                </dd>
              </div>
              {detailBill.payment?.note ? (
                <div className="flex justify-between gap-2 py-3 text-sm">
                  <dt className="text-[var(--text-muted)]">Catatan</dt>
                  <dd className="text-right font-medium text-[var(--text-primary)]">
                    {detailBill.payment.note}
                  </dd>
                </div>
              ) : null}
            </dl>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const target = detailBill;
                  setDetailBill(null);
                  openReceiptWa(target);
                }}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Kirim Bukti Lunas (WA)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = detailBill;
                  setDetailBill(null);
                  setPaymentTarget(target);
                }}
                className="min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
              >
                Ubah Nominal / Catatan Bayar
              </button>

              {!confirmCancel ? (
                <button
                  type="button"
                  onClick={() => setConfirmCancel(true)}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--badge-late-bg)] px-4 py-2 text-sm font-semibold text-[var(--badge-late-text)] hover:opacity-90"
                >
                  Batalkan Status Lunas
                </button>
              ) : (
                <div className="rounded-xl border border-[var(--accent-terracotta)] bg-[var(--badge-late-bg)] p-3.5">
                  <p className="text-sm font-semibold text-[var(--badge-late-text)]">
                    Yakin ingin membatalkan catatan pembayaran bulan ini? Status kamar akan kembali menjadi belum bayar.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmCancel(false)}
                      className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
                    >
                      Tidak Jadi
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        cancelPayment(detailBill.tenant.id, detailBill.month);
                        setDetailBill(null);
                        setConfirmCancel(false);
                      }}
                      className="min-h-[44px] flex-1 rounded-xl bg-[var(--accent-terracotta-strong)] px-3 py-2 text-xs font-bold text-white"
                    >
                      Ya, Batalkan
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Quick Add Tenant Modal */}
      <TenantFormModal
        open={showAddTenant}
        editingTenant={null}
        onClose={() => setShowAddTenant(false)}
      />
    </div>
  );
}
