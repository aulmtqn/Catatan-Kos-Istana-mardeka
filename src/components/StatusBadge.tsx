import React from "react";
import type { BillStatus } from "@/lib/types";
import { AlertIcon, CheckCircleIcon, ClockIcon } from "./Icons";

export function BillStatusBadge({
  status,
  daysLate = 0,
}: {
  status: BillStatus;
  daysLate?: number;
}) {
  if (status === "lunas") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--badge-paid-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--badge-paid-text)]">
        <CheckCircleIcon className="h-3.5 w-3.5 shrink-0" />
        <span>Lunas</span>
      </span>
    );
  }
  if (status === "terlambat") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--badge-late-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--badge-late-text)]">
        <AlertIcon className="h-3.5 w-3.5 shrink-0" />
        <span>{daysLate > 0 ? `Terlambat ${daysLate} hr` : "Terlambat"}</span>
      </span>
    );
  }
  if (status === "cicil") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--badge-partial-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--badge-partial-text)]">
        <ClockIcon className="h-3.5 w-3.5 shrink-0" />
        <span>Cicil Sebagian</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--badge-unpaid-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--badge-unpaid-text)]">
      <ClockIcon className="h-3.5 w-3.5 shrink-0" />
      <span>Belum Bayar</span>
    </span>
  );
}

export function TenantActiveBadge({ active }: { active: boolean }) {
  if (active) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--badge-paid-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--badge-paid-text)]">
        <CheckCircleIcon className="h-3.5 w-3.5 shrink-0" />
        <span>Aktif</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-lg bg-[var(--badge-neutral-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--badge-neutral-text)]">
      <span>Sudah Keluar</span>
    </span>
  );
}

export function DemoBadge() {
  return (
    <span className="inline-flex items-center rounded-md border border-[var(--border-control)] bg-[var(--bg-muted)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)]">
      [Contoh]
    </span>
  );
}
