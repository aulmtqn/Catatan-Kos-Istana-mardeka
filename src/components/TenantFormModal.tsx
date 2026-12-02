"use client";

import React, { useId, useRef, useState } from "react";
import { formatNumberInput, parseRupiahInput } from "@/lib/format";
import type { Tenant } from "@/lib/types";
import { Modal } from "./Modal";
import { useKosData } from "./KosDataProvider";

interface TenantFormModalProps {
  open: boolean;
  editingTenant: Tenant | null;
  onClose: () => void;
}

function TenantFormInner({
  editingTenant,
  onClose,
}: {
  editingTenant: Tenant | null;
  onClose: () => void;
}) {
  const { data, todayYmd, addTenant, updateTenant } = useKosData();
  const baseId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const roomRef = useRef<HTMLInputElement>(null);
  const rentRef = useRef<HTMLInputElement>(null);
  const dueRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(() => editingTenant?.name ?? "");
  const [room, setRoom] = useState(() => editingTenant?.room ?? "");
  const [phone, setPhone] = useState(() => editingTenant?.phone ?? "");
  const [rentInput, setRentInput] = useState(() =>
    editingTenant
      ? formatNumberInput(editingTenant.monthlyRent)
      : data.settings.defaultRent > 0
        ? formatNumberInput(data.settings.defaultRent)
        : ""
  );
  const [dueDay, setDueDay] = useState(() =>
    editingTenant
      ? String(editingTenant.dueDay)
      : String(data.settings.defaultDueDay || 5)
  );
  const [startDate, setStartDate] = useState(
    () => editingTenant?.startDate || todayYmd
  );
  const [notes, setNotes] = useState(() => editingTenant?.notes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const rentValue = parseRupiahInput(rentInput);
    const dueValue = Number.parseInt(dueDay, 10);

    if (!name.trim()) {
      nextErrors.name = "Nama penghuni wajib diisi.";
    }
    if (!room.trim()) {
      nextErrors.room = "Nomor kamar wajib diisi.";
    }
    if (rentValue <= 0) {
      nextErrors.rent = "Harga sewa per bulan harus lebih dari Rp0.";
    }
    if (!Number.isFinite(dueValue) || dueValue < 1 || dueValue > 31) {
      nextErrors.dueDay = "Tanggal jatuh tempo harus antara 1 sampai 31.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.name) nameRef.current?.focus();
      else if (nextErrors.room) roomRef.current?.focus();
      else if (nextErrors.rent) rentRef.current?.focus();
      else if (nextErrors.dueDay) dueRef.current?.focus();
      return;
    }

    const payload = {
      name,
      room,
      phone,
      monthlyRent: rentValue,
      dueDay: dueValue,
      startDate,
      notes,
    };

    const ok = editingTenant
      ? updateTenant(editingTenant.id, payload)
      : addTenant(payload);
    if (ok) {
      onClose();
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {Object.keys(errors).length > 0 ? (
        <div
          role="alert"
          className="rounded-xl border border-[var(--accent-terracotta)] bg-[var(--badge-late-bg)] px-3.5 py-2.5 text-sm font-semibold text-[var(--badge-late-text)]"
        >
          Ada {Object.keys(errors).length} kolom yang perlu diperbaiki sebelum disimpan.
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label
            htmlFor={`${baseId}-name`}
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            Nama Lengkap Penghuni
          </label>
          <input
            ref={nameRef}
            id={`${baseId}-name`}
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((prev) => {
                const copy = { ...prev };
                delete copy.name;
                return copy;
              });
            }}
            placeholder="Nama penghuni kos"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${baseId}-name-err` : undefined}
            className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
          />
          {errors.name ? (
            <p
              id={`${baseId}-name-err`}
              role="alert"
              className="mt-1 text-xs font-semibold text-[var(--accent-terracotta)]"
            >
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor={`${baseId}-room`}
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            Nomor Kamar
          </label>
          <input
            ref={roomRef}
            id={`${baseId}-room`}
            type="text"
            value={room}
            onChange={(e) => {
              setRoom(e.target.value);
              setErrors((prev) => {
                const copy = { ...prev };
                delete copy.room;
                return copy;
              });
            }}
            placeholder="Misal: 01 atau A2"
            aria-invalid={Boolean(errors.room)}
            aria-describedby={errors.room ? `${baseId}-room-err` : undefined}
            className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
          />
          {errors.room ? (
            <p
              id={`${baseId}-room-err`}
              role="alert"
              className="mt-1 text-xs font-semibold text-[var(--accent-terracotta)]"
            >
              {errors.room}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${baseId}-phone`}
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            Nomor WhatsApp / HP
          </label>
          <input
            id={`${baseId}-phone`}
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="08xxxxxxxxxx (opsional)"
            className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>

        <div>
          <label
            htmlFor={`${baseId}-rent`}
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            Harga Sewa / Bulan (Rp)
          </label>
          <input
            ref={rentRef}
            id={`${baseId}-rent`}
            type="text"
            inputMode="numeric"
            value={rentInput}
            onChange={(e) => {
              const parsed = parseRupiahInput(e.target.value);
              setRentInput(formatNumberInput(parsed));
              setErrors((prev) => {
                const copy = { ...prev };
                delete copy.rent;
                return copy;
              });
            }}
            placeholder="Contoh: 850.000"
            aria-invalid={Boolean(errors.rent)}
            aria-describedby={errors.rent ? `${baseId}-rent-err` : undefined}
            className="tabular-nums mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)]"
          />
          {errors.rent ? (
            <p
              id={`${baseId}-rent-err`}
              role="alert"
              className="mt-1 text-xs font-semibold text-[var(--accent-terracotta)]"
            >
              {errors.rent}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${baseId}-due`}
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            Tanggal Jatuh Tempo (1 s.d. 31)
          </label>
          <input
            ref={dueRef}
            id={`${baseId}-due`}
            type="number"
            min={1}
            max={31}
            value={dueDay}
            onChange={(e) => {
              setDueDay(e.target.value);
              setErrors((prev) => {
                const copy = { ...prev };
                delete copy.dueDay;
                return copy;
              });
            }}
            aria-invalid={Boolean(errors.dueDay)}
            aria-describedby={errors.dueDay ? `${baseId}-due-err` : undefined}
            className="tabular-nums mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
          />
          {errors.dueDay ? (
            <p
              id={`${baseId}-due-err`}
              role="alert"
              className="mt-1 text-xs font-semibold text-[var(--accent-terracotta)]"
            >
              {errors.dueDay}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor={`${baseId}-start`}
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            Tanggal Mulai Kos
          </label>
          <input
            id={`${baseId}-start`}
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor={`${baseId}-notes`}
          className="block text-sm font-semibold text-[var(--text-primary)]"
        >
          Catatan (opsional)
        </label>
        <input
          id={`${baseId}-notes`}
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Misal: Bawa motor, kamar AC, atau nama wali"
          className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
        />
      </div>

      <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[46px] rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
        >
          Batal
        </button>
        <button
          type="submit"
          className="min-h-[46px] rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
        >
          {editingTenant ? "Simpan Perubahan" : "Simpan Penghuni"}
        </button>
      </div>
    </form>
  );
}

export function TenantFormModal({
  open,
  editingTenant,
  onClose,
}: TenantFormModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingTenant ? "Ubah Data Penghuni" : "Tambah Penghuni Baru"}
      subtitle={
        editingTenant
          ? `Kamar ${editingTenant.room}`
          : "Isi data penghuni agar tagihan bulanan otomatis terpantau."
      }
    >
      {open ? (
        <TenantFormInner
          key={editingTenant ? editingTenant.id : "new-tenant"}
          editingTenant={editingTenant}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  );
}
