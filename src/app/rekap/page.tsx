"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  buildCsvExport,
  buildMonthlySummaryWhatsApp,
  buildReminderMessage,
  getCrossMonthArrears,
  getMonthlyBills,
  getMonthSummary,
  getSixMonthRecap,
} from "@/lib/billing";
import {
  formatMonthLabel,
  formatRupiah,
  shiftMonth,
} from "@/lib/format";
import { useKosData } from "@/components/KosDataProvider";
import {
  ChartIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  PlusIcon,
  WhatsAppIcon,
} from "@/components/Icons";
import { ReminderModal } from "@/components/ReminderModal";
import { RevenueChart } from "@/components/RevenueChart";
import { DemoBadge } from "@/components/StatusBadge";

export default function RekapPage() {
  const router = useRouter();
  const {
    data,
    selectedMonth,
    setSelectedMonth,
    todayYmd,
    showToast,
    loadDemoData,
  } = useKosData();

  const [waState, setWaState] = useState<{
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

  const bills = useMemo(
    () =>
      getMonthlyBills(data.tenants, data.payments, selectedMonth, todayYmd),
    [data.tenants, data.payments, selectedMonth, todayYmd]
  );

  const summary = useMemo(() => getMonthSummary(bills), [bills]);

  const sixMonthPoints = useMemo(
    () =>
      getSixMonthRecap(data.tenants, data.payments, selectedMonth, todayYmd),
    [data.tenants, data.payments, selectedMonth, todayYmd]
  );

  const arrears = useMemo(
    () =>
      getCrossMonthArrears(data.tenants, data.payments, selectedMonth, todayYmd),
    [data.tenants, data.payments, selectedMonth, todayYmd]
  );

  function handleDownloadCsv() {
    const csv = buildCsvExport(bills, selectedMonth);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rekap-kos-${selectedMonth}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Laporan ${formatMonthLabel(selectedMonth)} diunduh (CSV).`);
  }

  function handleOpenSummaryWa() {
    setWaState({
      open: true,
      title: `Rekap ${formatMonthLabel(selectedMonth)}`,
      recipientLabel: "Keluarga / Pengelola Kos",
      phone: "__ANY__",
      message: buildMonthlySummaryWhatsApp(
        summary,
        bills,
        selectedMonth,
        data.settings
      ),
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[var(--brand-text)]">
            Laporan pemasukan &amp; tunggakan
          </p>
          <h1 className="mt-0.5 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            Rekap Keuangan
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
        </div>
      </div>

      {data.tenants.length === 0 ? (
        <section
          aria-label="Rekap keuangan masih kosong"
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center shadow-[var(--shadow-card)] sm:p-10"
        >
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-subtle)] text-[var(--brand-text)]">
            <ChartIcon className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-[var(--text-primary)]">
            Belum Ada Rekap Keuangan
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-muted)]">
            Setelah Anda menambahkan data penghuni dan mencatat pembayaran sewa, ringkasan pemasukan 6 bulan dan daftar tunggakan akan tampil otomatis di sini.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/penghuni"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)] sm:w-auto"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Tambah Penghuni</span>
            </Link>
            <button
              type="button"
              onClick={loadDemoData}
              className="min-h-[48px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)] sm:w-auto"
            >
              Coba Data Contoh (Simulasi)
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Export actions */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            >
              <DownloadIcon className="h-4 w-4" />
              <span>Unduh Laporan CSV</span>
            </button>
            <button
              type="button"
              onClick={handleOpenSummaryWa}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Kirim Rekap ke WA</span>
            </button>
          </div>

          {/* Primary month totals (hierarchical layout, not 4 identical boxes) */}
          <section
            aria-label="Ringkasan nominal bulan terpilih"
            className="grid grid-cols-1 gap-4 lg:grid-cols-3"
          >
            <div className="rounded-2xl bg-[var(--brand-deep)] p-5 text-[var(--brand-deep-text)] shadow-[var(--shadow-card)] lg:col-span-2">
              <p className="text-xs font-semibold text-[var(--brand-deep-muted)]">
                Pemasukan {formatMonthLabel(selectedMonth)}
              </p>
              <p className="tabular-nums mt-1 text-3xl font-bold">
                {formatRupiah(summary.collectedAmount)}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/15 pt-3 text-sm">
                <div>
                  <span className="block text-xs text-[var(--brand-deep-muted)]">
                    Belum Masuk
                  </span>
                  <span className="tabular-nums font-bold">
                    {formatRupiah(summary.remainingAmount)}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-[var(--brand-deep-muted)]">
                    Kamar Lunas
                  </span>
                  <span className="tabular-nums font-bold">
                    {summary.paidCount} dari {summary.totalTenants} kamar
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Rincian Cara Bayar
              </h2>
              <dl className="mt-3 space-y-2.5 text-sm">
                {(["Transfer", "Tunai", "QRIS"] as const).map((method) => (
                  <div
                    key={method}
                    className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2 last:border-b-0 last:pb-0"
                  >
                    <dt className="text-[var(--text-muted)]">{method}</dt>
                    <dd className="tabular-nums font-bold text-[var(--text-primary)]">
                      {formatRupiah(summary.byMethod[method] ?? 0)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* 6-month Bar Chart */}
          <RevenueChart points={sixMonthPoints} />

          {/* Cross-month Arrears */}
          <section
            aria-label="Daftar tunggakan lintas bulan"
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  Tunggakan Lintas Bulan
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                  Penghuni yang masih memiliki tagihan belum lunas hingga {formatMonthLabel(selectedMonth)}.
                </p>
              </div>
              <span className="tabular-nums rounded-lg bg-[var(--badge-late-bg)] px-3 py-1 text-xs font-bold text-[var(--badge-late-text)]">
                {arrears.length} Penghuni
              </span>
            </div>

            {arrears.length === 0 ? (
              <p className="mt-4 rounded-xl bg-[var(--bg-subtle)] px-4 py-3 text-sm font-semibold text-[var(--brand-text)]">
                Tidak ada tunggakan hingga {formatMonthLabel(selectedMonth)}.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[var(--border-subtle)]">
                {arrears.map((entry) => {
                  const oldestUnpaid = entry.unpaidMonths[0];
                  return (
                    <li
                      key={entry.tenant.id}
                      className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-bold text-[var(--brand-text)]">
                            Kamar {entry.tenant.room}
                          </span>
                          <span className="font-bold text-[var(--text-primary)]">
                            {entry.tenant.name}
                          </span>
                          {entry.tenant.isDemo ? <DemoBadge /> : null}
                        </div>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          Belum lunas:{" "}
                          {entry.unpaidMonths
                            .map((m) => formatMonthLabel(m.month))
                            .join(", ")}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="tabular-nums text-base font-bold text-[var(--accent-terracotta)]">
                          {formatRupiah(entry.totalOwed)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (oldestUnpaid) {
                              setSelectedMonth(oldestUnpaid.month);
                            }
                            router.push("/");
                          }}
                          className="min-h-[44px] rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                        >
                          Buka Tagihan
                        </button>
                        {oldestUnpaid ? (
                          <button
                            type="button"
                            onClick={() =>
                              setWaState({
                                open: true,
                                title: `Ingatkan Tunggakan - Kamar ${entry.tenant.room}`,
                                recipientLabel: entry.tenant.name,
                                phone: entry.tenant.phone,
                                message: buildReminderMessage(
                                  oldestUnpaid,
                                  data.settings
                                ),
                              })
                            }
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-3.5 py-2 text-xs font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
                          >
                            <WhatsAppIcon className="h-3.5 w-3.5" />
                            <span>WA</span>
                          </button>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* 6-month detail table / cards */}
          <section
            aria-label="Rincian 6 bulan terakhir"
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]"
          >
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Rincian Per Bulan
            </h2>

            <div className="mt-4 space-y-2.5 sm:hidden">
              {sixMonthPoints.map((p) => (
                <div
                  key={p.month}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 text-sm"
                >
                  <div className="flex justify-between font-bold text-[var(--text-primary)]">
                    <span>{p.fullLabel}</span>
                    <span className="tabular-nums">
                      {p.paidCount}/{p.totalTenants} lunas
                    </span>
                  </div>
                  <div className="tabular-nums mt-1.5 flex justify-between text-xs">
                    <span className="font-semibold text-[var(--brand-text)]">
                      Masuk: {formatRupiah(p.collectedAmount)}
                    </span>
                    <span className="font-semibold text-[var(--accent-terracotta)]">
                      Sisa: {formatRupiah(p.remainingAmount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 hidden overflow-x-auto sm:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs font-bold text-[var(--text-muted)]">
                    <th className="py-2.5 pr-4">Bulan</th>
                    <th className="py-2.5 pr-4">Kamar Lunas</th>
                    <th className="py-2.5 pr-4">Uang Masuk</th>
                    <th className="py-2.5">Belum Masuk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {sixMonthPoints.map((p) => (
                    <tr key={p.month}>
                      <td className="py-3 pr-4 font-semibold text-[var(--text-primary)]">
                        {p.fullLabel}
                      </td>
                      <td className="tabular-nums py-3 pr-4 text-[var(--text-muted)]">
                        {p.paidCount} / {p.totalTenants}
                      </td>
                      <td className="tabular-nums py-3 pr-4 font-bold text-[var(--brand-text)]">
                        {formatRupiah(p.collectedAmount)}
                      </td>
                      <td className="tabular-nums py-3 font-bold text-[var(--accent-terracotta)]">
                        {formatRupiah(p.remainingAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <ReminderModal
        open={waState.open}
        onClose={() => setWaState((prev) => ({ ...prev, open: false }))}
        title={waState.title}
        recipientLabel={waState.recipientLabel}
        phone={waState.phone}
        initialMessage={waState.message}
      />
    </div>
  );
}
