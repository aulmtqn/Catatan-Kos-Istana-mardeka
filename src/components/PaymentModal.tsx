"use client";

import React, { useId, useRef, useState } from "react";
import {
  formatMonthLabel,
  formatNumberInput,
  formatRupiah,
  parseRupiahInput,
} from "@/lib/format";
import type { MonthlyBillItem, PaymentMethod } from "@/lib/types";
import { Modal } from "./Modal";
import { useKosData } from "./KosDataProvider";

interface PaymentModalProps {
  bill: MonthlyBillItem | null;
  onClose: () => void;
}

const METHODS: PaymentMethod[] = ["Tunai", "Transfer", "QRIS"];

function PaymentFormInner({
  bill,
  onClose,
}: {
  bill: MonthlyBillItem;
  onClose: () => void;
}) {
  const { todayYmd, recordPayment } = useKosData();
  const amountId = useId();
  const dateId = useId();
  const noteId = useId();
  const amountRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<"full" | "partial">("full");
  const [amountInput, setAmountInput] = useState(() =>
    formatNumberInput(bill.expectedAmount)
  );
  const [paidAt, setPaidAt] = useState(() => bill.payment?.paidAt || todayYmd);
  const [method, setMethod] = useState<PaymentMethod>(
    () => bill.payment?.method || "Tunai"
  );
  const [note, setNote] = useState(() => bill.payment?.note || "");
  const [errorMsg, setErrorMsg] = useState("");

  const parsedAmount = parseRupiahInput(amountInput);

  function handleSelectMode(nextMode: "full" | "partial") {
    setMode(nextMode);
    setErrorMsg("");
    if (nextMode === "full") {
      setAmountInput(formatNumberInput(bill.expectedAmount));
    } else if (bill.paidAmount > 0 && bill.paidAmount < bill.expectedAmount) {
      setAmountInput(formatNumberInput(bill.paidAmount));
    } else {
      setAmountInput("");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (parsedAmount <= 0) {
      setErrorMsg("Masukkan nominal pembayaran yang lebih dari Rp0.");
      amountRef.current?.focus();
      return;
    }

    const ok = recordPayment({
      tenantId: bill.tenant.id,
      month: bill.month,
      amountPaid: parsedAmount,
      paidAt,
      method,
      note,
    });
    if (ok) {
      onClose();
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5">
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="text-[var(--text-muted)]">Tagihan bulanan</span>
          <span className="tabular-nums font-bold text-[var(--text-primary)]">
            {formatRupiah(bill.expectedAmount)}
          </span>
        </div>
        {bill.paidAmount > 0 ? (
          <div className="mt-1.5 flex items-center justify-between gap-2 text-sm">
            <span className="text-[var(--text-muted)]">
              Sudah masuk sebelumnya
            </span>
            <span className="tabular-nums font-semibold text-[var(--brand-text)]">
              {formatRupiah(bill.paidAmount)}
            </span>
          </div>
        ) : null}
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-[var(--text-primary)]">
          Jenis Pembayaran
        </legend>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleSelectMode("full")}
            aria-pressed={mode === "full"}
            className={`min-h-[46px] rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
              mode === "full"
                ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            }`}
          >
            Lunas Penuh
          </button>
          <button
            type="button"
            onClick={() => handleSelectMode("partial")}
            aria-pressed={mode === "partial"}
            className={`min-h-[46px] rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
              mode === "partial"
                ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            }`}
          >
            Cicil Sebagian
          </button>
        </div>
      </fieldset>

      <div>
        <label
          htmlFor={amountId}
          className="block text-sm font-semibold text-[var(--text-primary)]"
        >
          Total Uang Masuk Bulan Ini (Rp)
        </label>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
          {mode === "full"
            ? "Otomatis terisi penuh sesuai harga sewa."
            : "Isi total kumulatif yang sudah dibayar penghuni untuk bulan ini."}
        </p>
        <input
          ref={amountRef}
          id={amountId}
          type="text"
          inputMode="numeric"
          value={amountInput}
          onChange={(e) => {
            const num = parseRupiahInput(e.target.value);
            setAmountInput(formatNumberInput(num));
            setErrorMsg("");
          }}
          placeholder="Contoh: 850.000"
          aria-invalid={Boolean(errorMsg)}
          aria-describedby={errorMsg ? `${amountId}-err` : undefined}
          className="tabular-nums mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base font-semibold text-[var(--text-primary)]"
        />
        {errorMsg ? (
          <p
            id={`${amountId}-err`}
            role="alert"
            className="mt-1.5 text-sm font-semibold text-[var(--accent-terracotta)]"
          >
            {errorMsg}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={dateId}
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            Tanggal Bayar
          </label>
          <input
            id={dateId}
            type="date"
            value={paidAt}
            onChange={(e) => setPaidAt(e.target.value)}
            className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)]"
          />
        </div>

        <fieldset>
          <legend className="text-sm font-semibold text-[var(--text-primary)]">
            Metode Bayar
          </legend>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5">
            {METHODS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                aria-pressed={method === m}
                className={`min-h-[46px] rounded-xl border px-2 text-xs font-semibold transition-colors ${
                  method === m
                    ? "border-[var(--brand-primary)] bg-[var(--bg-subtle)] text-[var(--brand-text)] ring-2 ring-[var(--brand-primary)]"
                    : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div>
        <label
          htmlFor={noteId}
          className="block text-sm font-semibold text-[var(--text-primary)]"
        >
          Catatan (opsional)
        </label>
        <input
          id={noteId}
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Misal: Transfer BCA atau titip di ibu"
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
          Simpan Pembayaran
        </button>
      </div>
    </form>
  );
}

export function PaymentModal({ bill, onClose }: PaymentModalProps) {
  return (
    <Modal
      open={Boolean(bill)}
      onClose={onClose}
      title={bill ? `Catat Pembayaran - Kamar ${bill.tenant.room}` : "Catat Pembayaran"}
      subtitle={
        bill ? `${bill.tenant.name} | ${formatMonthLabel(bill.month)}` : undefined
      }
    >
      {bill ? (
        <PaymentFormInner
          key={`${bill.tenant.id}-${bill.month}-${bill.paidAmount}`}
          bill={bill}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  );
}
