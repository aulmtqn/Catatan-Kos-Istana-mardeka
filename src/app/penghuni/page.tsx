"use client";

import React, { useMemo, useState } from "react";
import { computeBillItem, isTenantEligibleForMonth } from "@/lib/billing";
import {
  buildWhatsAppUrl,
  formatMonthLabel,
  formatRupiah,
  formatShortDate,
  getCurrentMonthKey,
  naturalRoomCompare,
  normalizeWhatsAppPhone,
  shiftMonth,
} from "@/lib/format";
import type { Tenant } from "@/lib/types";
import { useKosData } from "@/components/KosDataProvider";
import {
  EditIcon,
  PhoneIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  UsersIcon,
  WhatsAppIcon,
} from "@/components/Icons";
import { Modal } from "@/components/Modal";
import {
  BillStatusBadge,
  DemoBadge,
  TenantActiveBadge,
} from "@/components/StatusBadge";
import { TenantFormModal } from "@/components/TenantFormModal";

type RosterFilter = "aktif" | "keluar" | "semua";

export default function PenghuniPage() {
  const { data, todayYmd, toggleTenantActive, deleteTenant, loadDemoData } =
    useKosData();

  const [filter, setFilter] = useState<RosterFilter>("aktif");
  const [searchQuery, setSearchQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [detailTenantId, setDetailTenantId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const currentMonth = getCurrentMonthKey();

  const sortedTenants = useMemo(() => {
    return [...data.tenants].sort((a, b) => naturalRoomCompare(a.room, b.room));
  }, [data.tenants]);

  const counts = useMemo(() => {
    const active = sortedTenants.filter((t) => t.active).length;
    const inactive = sortedTenants.length - active;
    return { active, inactive, all: sortedTenants.length };
  }, [sortedTenants]);

  const filteredTenants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedTenants.filter((t) => {
      if (filter === "aktif" && !t.active) return false;
      if (filter === "keluar" && t.active) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) || t.room.toLowerCase().includes(q)
      );
    });
  }, [sortedTenants, filter, searchQuery]);

  const detailTenant = useMemo(
    () => data.tenants.find((t) => t.id === detailTenantId) ?? null,
    [data.tenants, detailTenantId]
  );

  const detailHistory = useMemo(() => {
    if (!detailTenant) return [];
    const list = [];
    for (let offset = 0; offset >= -5; offset -= 1) {
      const m = shiftMonth(currentMonth, offset);
      if (!isTenantEligibleForMonth(detailTenant, m)) continue;
      const payment =
        data.payments.find(
          (p) => p.tenantId === detailTenant.id && p.month === m
        ) ?? null;
      list.push(computeBillItem(detailTenant, payment, m, todayYmd));
    }
    return list;
  }, [detailTenant, data.payments, currentMonth, todayYmd]);

  function getCurrentMonthBill(t: Tenant) {
    if (!isTenantEligibleForMonth(t, currentMonth)) return null;
    const p =
      data.payments.find(
        (pay) => pay.tenantId === t.id && pay.month === currentMonth
      ) ?? null;
    return computeBillItem(t, p, currentMonth, todayYmd);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[var(--brand-text)]">
            Daftar kamar &amp; penyewa
          </p>
          <h1 className="mt-0.5 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            Data Penghuni
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTenant(null);
            setFormOpen(true);
          }}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
        >
          <PlusIcon className="h-4 w-4" />
          <span>Tambah Penghuni</span>
        </button>
      </div>

      {data.tenants.length === 0 ? (
        <section
          aria-label="Data penghuni masih kosong"
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center shadow-[var(--shadow-card)] sm:p-10"
        >
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-subtle)] text-[var(--brand-text)]">
            <UsersIcon className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-[var(--text-primary)]">
            Belum Ada Penghuni Terdaftar
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-muted)]">
            Simpan nama penghuni, nomor kamar, harga sewa bulanan, dan tanggal jatuh temponya di sini.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setEditingTenant(null);
                setFormOpen(true);
              }}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)] sm:w-auto"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Tambah Penghuni Pertama</span>
            </button>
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
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Filter status penghuni"
              className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 shadow-[var(--shadow-card)] sm:inline-flex"
            >
              {[
                { key: "aktif" as RosterFilter, label: "Aktif", count: counts.active },
                {
                  key: "keluar" as RosterFilter,
                  label: "Keluar",
                  count: counts.inactive,
                },
                { key: "semua" as RosterFilter, label: "Semua", count: counts.all },
              ].map((tab) => {
                const selected = filter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setFilter(tab.key)}
                    className={`min-h-[44px] rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                      selected
                        ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                        : "text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                    }`}
                  >
                    {tab.label} <span className="tabular-nums">({tab.count})</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <label htmlFor="penghuni-search" className="sr-only">
                Cari nama penghuni atau kamar
              </label>
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                id="penghuni-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau kamar..."
                className="min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] py-2 pr-3.5 pl-10 text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          {filteredTenants.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center shadow-[var(--shadow-card)]">
              <p className="text-base font-bold text-[var(--text-primary)]">
                Tidak ada penghuni di daftar ini
              </p>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Coba ubah filter status atau kata pencarian.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter("semua");
                  setSearchQuery("");
                }}
                className="mt-4 min-h-[44px] rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)]"
              >
                Tampilkan Semua Penghuni
              </button>
            </div>
          ) : (
            <>
              {/* Mobile & Tablet Cards (< 1024px) */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:hidden">
                {filteredTenants.map((tenant) => {
                  const bill = getCurrentMonthBill(tenant);
                  return (
                    <article
                      key={tenant.id}
                      className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-bold text-[var(--brand-text)]">
                              Kamar {tenant.room}
                            </span>
                            {tenant.isDemo ? <DemoBadge /> : null}
                          </div>
                          <TenantActiveBadge active={tenant.active} />
                        </div>

                        <h2 className="mt-2.5 text-base font-bold text-[var(--text-primary)]">
                          {tenant.name}
                        </h2>
                        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                          {tenant.phone || "No. HP belum diisi"}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-sm">
                          <div>
                            <p className="tabular-nums font-bold text-[var(--text-primary)]">
                              {formatRupiah(tenant.monthlyRent)}/bln
                            </p>
                            <p className="text-xs text-[var(--text-muted)]">
                              Jatuh tempo tiap tgl {tenant.dueDay}
                            </p>
                          </div>
                          {bill ? (
                            <BillStatusBadge
                              status={bill.status}
                              daysLate={bill.daysLate}
                            />
                          ) : null}
                        </div>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDetailTenantId(tenant.id);
                            setConfirmDelete(false);
                          }}
                          className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                        >
                          Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTenant(tenant);
                            setFormOpen(true);
                          }}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2 text-sm font-semibold text-[var(--brand-text)] hover:opacity-90"
                        >
                          <EditIcon className="h-4 w-4" />
                          <span>Edit</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Desktop Table (>= 1024px) adapted from Figma KELOLA PENYEWA */}
              <div className="hidden overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] lg:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-muted)]">
                      <th className="px-4 py-3.5">Kamar</th>
                      <th className="px-4 py-3.5">Nama / Kontak</th>
                      <th className="px-4 py-3.5">Sewa / Bulan</th>
                      <th className="px-4 py-3.5">Jatuh Tempo</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {filteredTenants.map((tenant) => {
                      const bill = getCurrentMonthBill(tenant);
                      return (
                        <tr
                          key={tenant.id}
                          className="hover:bg-[var(--bg-muted)]/60"
                        >
                          <td className="px-4 py-3.5 font-bold text-[var(--brand-text)]">
                            Kamar {tenant.room}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                              <span>{tenant.name}</span>
                              {tenant.isDemo ? <DemoBadge /> : null}
                            </div>
                            <p className="text-xs text-[var(--text-muted)]">
                              {tenant.phone || "No. HP belum diisi"}
                            </p>
                          </td>
                          <td className="tabular-nums px-4 py-3.5 font-bold text-[var(--text-primary)]">
                            {formatRupiah(tenant.monthlyRent)}
                          </td>
                          <td className="px-4 py-3.5 text-[var(--text-muted)]">
                            Tiap tgl {tenant.dueDay}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <TenantActiveBadge active={tenant.active} />
                              {bill ? (
                                <BillStatusBadge
                                  status={bill.status}
                                  daysLate={bill.daysLate}
                                />
                              ) : null}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setDetailTenantId(tenant.id);
                                  setConfirmDelete(false);
                                }}
                                className="min-h-[44px] rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                              >
                                Detail
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingTenant(tenant);
                                  setFormOpen(true);
                                }}
                                className="min-h-[44px] rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--brand-text)] hover:opacity-90"
                              >
                                Edit
                              </button>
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

      {/* Add / Edit Modal */}
      <TenantFormModal
        open={formOpen}
        editingTenant={editingTenant}
        onClose={() => {
          setFormOpen(false);
          setEditingTenant(null);
        }}
      />

      {/* Tenant Detail Modal */}
      <Modal
        open={Boolean(detailTenant)}
        onClose={() => {
          setDetailTenantId(null);
          setConfirmDelete(false);
        }}
        title={
          detailTenant
            ? `${detailTenant.name} (Kamar ${detailTenant.room})`
            : "Detail Penghuni"
        }
        subtitle={
          detailTenant?.active ? "Penghuni aktif" : "Penghuni sudah keluar"
        }
      >
        {detailTenant ? (
          <div className="space-y-5">
            <dl className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 text-sm">
              <div className="flex justify-between gap-2 py-2.5">
                <dt className="text-[var(--text-muted)]">Harga Sewa</dt>
                <dd className="tabular-nums font-bold text-[var(--text-primary)]">
                  {formatRupiah(detailTenant.monthlyRent)} / bulan
                </dd>
              </div>
              <div className="flex justify-between gap-2 py-2.5">
                <dt className="text-[var(--text-muted)]">Jatuh Tempo</dt>
                <dd className="font-semibold text-[var(--text-primary)]">
                  Tiap tanggal {detailTenant.dueDay}
                </dd>
              </div>
              <div className="flex justify-between gap-2 py-2.5">
                <dt className="text-[var(--text-muted)]">Mulai Kos</dt>
                <dd className="font-semibold text-[var(--text-primary)]">
                  {formatShortDate(detailTenant.startDate)}
                </dd>
              </div>
              <div className="flex justify-between gap-2 py-2.5">
                <dt className="text-[var(--text-muted)]">Nomor HP / WA</dt>
                <dd className="font-semibold text-[var(--text-primary)]">
                  {detailTenant.phone || "Belum diisi"}
                </dd>
              </div>
              {detailTenant.notes ? (
                <div className="flex justify-between gap-2 py-2.5">
                  <dt className="text-[var(--text-muted)]">Catatan</dt>
                  <dd className="text-right font-medium text-[var(--text-primary)]">
                    {detailTenant.notes}
                  </dd>
                </div>
              ) : null}
            </dl>

            {/* Quick contact links if phone exists */}
            {normalizeWhatsAppPhone(detailTenant.phone) ? (
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${detailTenant.phone.replace(/\s+/g, "")}`}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                >
                  <PhoneIcon className="h-4 w-4" />
                  <span>Telepon</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    detailTenant.phone,
                    `Halo Kak ${detailTenant.name},`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-3 py-2 text-sm font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Chat WA</span>
                </a>
              </div>
            ) : null}

            {/* 6-month payment history */}
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                Riwayat Tagihan (6 Bulan Terakhir)
              </h3>
              {detailHistory.length === 0 ? (
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  Belum ada riwayat tagihan untuk penghuni ini.
                </p>
              ) : (
                <ul className="mt-2 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)]">
                  {detailHistory.map((item) => (
                    <li
                      key={item.month}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">
                          {formatMonthLabel(item.month)}
                        </p>
                        <p className="tabular-nums text-xs text-[var(--text-muted)]">
                          {item.paidAmount > 0
                            ? `Masuk ${formatRupiah(item.paidAmount)}`
                            : `Tagihan ${formatRupiah(item.expectedAmount)}`}
                        </p>
                      </div>
                      <BillStatusBadge
                        status={item.status}
                        daysLate={item.daysLate}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = detailTenant;
                    setDetailTenantId(null);
                    setEditingTenant(target);
                    setFormOpen(true);
                  }}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                >
                  <EditIcon className="h-4 w-4" />
                  <span>Edit Data</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleTenantActive(detailTenant.id)}
                  className="min-h-[46px] rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                >
                  {detailTenant.active
                    ? "Tandai Sudah Keluar"
                    : "Aktifkan Kembali"}
                </button>
              </div>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--badge-late-bg)] px-4 py-2 text-sm font-semibold text-[var(--badge-late-text)] hover:opacity-90"
                >
                  <TrashIcon className="h-4 w-4" />
                  <span>Hapus Penghuni Permanen</span>
                </button>
              ) : (
                <div className="rounded-xl border border-[var(--accent-terracotta)] bg-[var(--badge-late-bg)] p-3.5">
                  <p className="text-sm font-semibold text-[var(--badge-late-text)]">
                    Hapus permanen {detailTenant.name} beserta seluruh riwayat pembayarannya?
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteTenant(detailTenant.id);
                        setDetailTenantId(null);
                        setConfirmDelete(false);
                      }}
                      className="min-h-[44px] flex-1 rounded-xl bg-[var(--accent-terracotta-strong)] px-3 py-2 text-xs font-bold text-white"
                    >
                      Ya, Hapus
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
