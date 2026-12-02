import {
  formatMonthLabel,
  formatMonthShort,
  formatRupiah,
  formatShortDate,
  naturalRoomCompare,
  shiftMonth,
} from "./format";
import type {
  BillStatus,
  KosSettings,
  MonthSummary,
  MonthlyBillItem,
  PaymentMethod,
  PaymentRecord,
  SixMonthPoint,
  Tenant,
  TenantArrears,
} from "./types";

function daysInMonth(year: number, monthOneBased: number): number {
  return new Date(year, monthOneBased, 0).getDate();
}

export function getDueDateForMonth(month: string, dueDay: number): string {
  const [yStr, mStr] = month.split("-");
  const year = Number.parseInt(yStr ?? "2026", 10);
  const monthNum = Number.parseInt(mStr ?? "1", 10);
  const maxDay = daysInMonth(year, monthNum);
  const clamped = Math.max(1, Math.min(dueDay || 1, maxDay));
  return `${year}-${String(monthNum).padStart(2, "0")}-${String(clamped).padStart(2, "0")}`;
}

function diffDaysYmd(fromYmd: string, toYmd: string): number {
  const [fy, fm, fd] = fromYmd.split("-").map((v) => Number.parseInt(v, 10));
  const [ty, tm, td] = toYmd.split("-").map((v) => Number.parseInt(v, 10));
  if (!fy || !fm || !fd || !ty || !tm || !td) return 0;
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.floor((toUtc - fromUtc) / 86400000);
}

export function isTenantEligibleForMonth(tenant: Tenant, month: string): boolean {
  if (!tenant.active) return false;
  const startMonth = (tenant.startDate || "").slice(0, 7);
  if (!startMonth || !/^\d{4}-\d{2}$/.test(startMonth)) return true;
  return startMonth <= month;
}

const STATUS_PRIORITY: Record<BillStatus, number> = {
  terlambat: 0,
  cicil: 1,
  belum_bayar: 2,
  lunas: 3,
};

export function computeBillItem(
  tenant: Tenant,
  payment: PaymentRecord | null,
  month: string,
  todayYmd: string
): MonthlyBillItem {
  const expectedAmount = Math.max(0, tenant.monthlyRent);
  const paidAmount = Math.max(0, payment?.amountPaid ?? 0);
  const remainingAmount = Math.max(0, expectedAmount - paidAmount);
  const dueDate = getDueDateForMonth(month, tenant.dueDay);
  const rawDaysLate = diffDaysYmd(dueDate, todayYmd);
  const daysLate = rawDaysLate > 0 ? rawDaysLate : 0;

  let status: BillStatus;
  if (paidAmount >= expectedAmount && expectedAmount > 0) {
    status = "lunas";
  } else if (paidAmount > 0) {
    status = "cicil";
  } else if (daysLate > 0) {
    status = "terlambat";
  } else {
    status = "belum_bayar";
  }

  return {
    tenant,
    payment,
    month,
    dueDate,
    expectedAmount,
    paidAmount,
    remainingAmount,
    status,
    daysLate: status === "lunas" ? 0 : daysLate,
  };
}

export function getMonthlyBills(
  tenants: Tenant[],
  payments: PaymentRecord[],
  month: string,
  todayYmd: string
): MonthlyBillItem[] {
  const paymentByTenant = new Map<string, PaymentRecord>();
  for (const p of payments) {
    if (p.month === month) {
      paymentByTenant.set(p.tenantId, p);
    }
  }

  const eligible = tenants.filter((t) => isTenantEligibleForMonth(t, month));
  const items = eligible.map((t) =>
    computeBillItem(t, paymentByTenant.get(t.id) ?? null, month, todayYmd)
  );

  items.sort((a, b) => {
    const prioDiff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
    if (prioDiff !== 0) return prioDiff;

    if (a.status === "terlambat" || a.status === "cicil") {
      if (b.daysLate !== a.daysLate) return b.daysLate - a.daysLate;
    }
    if (a.status === "belum_bayar") {
      if (a.tenant.dueDay !== b.tenant.dueDay) {
        return a.tenant.dueDay - b.tenant.dueDay;
      }
    }
    return naturalRoomCompare(a.tenant.room, b.tenant.room);
  });

  return items;
}

export function getMonthSummary(bills: MonthlyBillItem[]): MonthSummary {
  let paidCount = 0;
  let partialCount = 0;
  let unpaidCount = 0;
  let overdueCount = 0;
  let collectedAmount = 0;
  let remainingAmount = 0;
  let expectedAmount = 0;

  const byMethod: Record<PaymentMethod, number> = {
    Tunai: 0,
    Transfer: 0,
    QRIS: 0,
  };

  for (const b of bills) {
    expectedAmount += b.expectedAmount;
    collectedAmount += Math.min(b.paidAmount, b.expectedAmount);
    remainingAmount += b.remainingAmount;

    if (b.status === "lunas") {
      paidCount += 1;
    } else {
      unpaidCount += 1;
      if (b.status === "cicil") partialCount += 1;
      if (b.daysLate > 0) overdueCount += 1;
    }

    if (b.payment && b.paidAmount > 0) {
      byMethod[b.payment.method] =
        (byMethod[b.payment.method] ?? 0) + b.paidAmount;
    }
  }

  return {
    totalTenants: bills.length,
    paidCount,
    partialCount,
    unpaidCount,
    overdueCount,
    collectedAmount,
    remainingAmount,
    expectedAmount,
    byMethod,
  };
}

export function getSixMonthRecap(
  tenants: Tenant[],
  payments: PaymentRecord[],
  endMonth: string,
  todayYmd: string
): SixMonthPoint[] {
  const points: SixMonthPoint[] = [];
  for (let offset = -5; offset <= 0; offset += 1) {
    const month = shiftMonth(endMonth, offset);
    const bills = getMonthlyBills(tenants, payments, month, todayYmd);
    const summary = getMonthSummary(bills);
    points.push({
      month,
      shortLabel: formatMonthShort(month),
      fullLabel: formatMonthLabel(month),
      totalTenants: summary.totalTenants,
      paidCount: summary.paidCount,
      collectedAmount: summary.collectedAmount,
      remainingAmount: summary.remainingAmount,
      expectedAmount: summary.expectedAmount,
    });
  }
  return points;
}

export function getCrossMonthArrears(
  tenants: Tenant[],
  payments: PaymentRecord[],
  upToMonth: string,
  todayYmd: string
): TenantArrears[] {
  const results: TenantArrears[] = [];

  for (const tenant of tenants) {
    if (!tenant.active) continue;
    const unpaidMonths: MonthlyBillItem[] = [];

    for (let offset = -11; offset <= 0; offset += 1) {
      const m = shiftMonth(upToMonth, offset);
      if (!isTenantEligibleForMonth(tenant, m)) continue;
      const payment =
        payments.find((p) => p.tenantId === tenant.id && p.month === m) ?? null;
      const bill = computeBillItem(tenant, payment, m, todayYmd);
      if (bill.status !== "lunas" && bill.remainingAmount > 0) {
        unpaidMonths.push(bill);
      }
    }

    if (unpaidMonths.length > 0) {
      const totalOwed = unpaidMonths.reduce(
        (sum, item) => sum + item.remainingAmount,
        0
      );
      results.push({ tenant, unpaidMonths, totalOwed });
    }
  }

  results.sort((a, b) => b.totalOwed - a.totalOwed);
  return results;
}

export function buildReminderMessage(
  item: MonthlyBillItem,
  settings: KosSettings
): string {
  const kosName = settings.kosName.trim() || "Kos";
  const sender = settings.ownerName.trim()
    ? `Pengelola ${kosName} (${settings.ownerName.trim()})`
    : `Pengelola ${kosName}`;
  const monthLabel = formatMonthLabel(item.month);
  const dueLabel = formatShortDate(item.dueDate);
  const amountLabel = formatRupiah(item.remainingAmount);

  const lines = [
    `Halo Kak ${item.tenant.name},`,
    "",
    `Kami ingin mengingatkan tagihan sewa ${kosName} untuk Kamar ${item.tenant.room}:`,
    `- Bulan: ${monthLabel}`,
    item.status === "cicil"
      ? `- Sisa tagihan: ${amountLabel} (sudah masuk ${formatRupiah(item.paidAmount)})`
      : `- Nominal sewa: ${amountLabel}`,
    `- Jatuh tempo: ${dueLabel}${item.daysLate > 0 ? ` (terlambat ${item.daysLate} hari)` : ""}`,
  ];

  if (settings.bankInfo.trim()) {
    lines.push("", `Pembayaran dapat dikirim ke: ${settings.bankInfo.trim()}`);
  }

  lines.push(
    "",
    "Jika sudah melakukan pembayaran, mohon kirimkan bukti transfernya ya Kak. Terima kasih.",
    "",
    `Salam,`,
    sender
  );

  return lines.join("\n");
}

export function buildReceiptMessage(
  item: MonthlyBillItem,
  settings: KosSettings
): string {
  const kosName = settings.kosName.trim() || "Kos";
  const sender = settings.ownerName.trim()
    ? `Pengelola ${kosName} (${settings.ownerName.trim()})`
    : `Pengelola ${kosName}`;
  const monthLabel = formatMonthLabel(item.month);
  const paidDate = item.payment?.paidAt
    ? formatShortDate(item.payment.paidAt)
    : "-";
  const method = item.payment?.method ?? "Tunai";

  return [
    `Halo Kak ${item.tenant.name},`,
    "",
    `Pembayaran sewa ${kosName} untuk Kamar ${item.tenant.room} telah kami terima:`,
    `- Periode: ${monthLabel}`,
    `- Nominal diterima: ${formatRupiah(item.paidAmount)}`,
    `- Tanggal bayar: ${paidDate}`,
    `- Metode: ${method}`,
    `- Status: Lunas`,
    "",
    "Terima kasih atas pembayarannya.",
    "",
    "Salam,",
    sender,
  ].join("\n");
}

export function buildMonthlySummaryWhatsApp(
  summary: MonthSummary,
  bills: MonthlyBillItem[],
  month: string,
  settings: KosSettings
): string {
  const kosName = settings.kosName.trim() || "Kos";
  const monthLabel = formatMonthLabel(month);
  const unpaid = bills.filter((b) => b.status !== "lunas");

  const lines = [
    `Rekap Tagihan ${kosName} - ${monthLabel}`,
    `Total kamar aktif: ${summary.totalTenants}`,
    `Sudah lunas: ${summary.paidCount} kamar (${formatRupiah(summary.collectedAmount)})`,
    `Belum lunas: ${summary.unpaidCount} kamar (${formatRupiah(summary.remainingAmount)})`,
  ];

  if (unpaid.length > 0) {
    lines.push("", "Daftar yang belum lunas:");
    for (const item of unpaid) {
      const statusText =
        item.status === "terlambat"
          ? `Terlambat ${item.daysLate} hari`
          : item.status === "cicil"
            ? `Cicil, sisa ${formatRupiah(item.remainingAmount)}`
            : `Jatuh tempo ${formatShortDate(item.dueDate)}`;
      lines.push(
        `- Kamar ${item.tenant.room} (${item.tenant.name}): ${formatRupiah(item.remainingAmount)} [${statusText}]`
      );
    }
  } else if (summary.totalTenants > 0) {
    lines.push("", "Semua penghuni sudah lunas bulan ini.");
  }

  return lines.join("\n");
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildCsvExport(bills: MonthlyBillItem[], month: string): string {
  const header = [
    "Bulan",
    "Kamar",
    "Nama Penghuni",
    "No HP",
    "Jatuh Tempo",
    "Tagihan",
    "Sudah Dibayar",
    "Sisa",
    "Status",
    "Tanggal Bayar",
    "Metode",
    "Catatan",
  ];

  const statusLabels: Record<BillStatus, string> = {
    terlambat: "Terlambat",
    cicil: "Cicil",
    belum_bayar: "Belum Bayar",
    lunas: "Lunas",
  };

  const rows = bills.map((b) => [
    formatMonthLabel(month),
    b.tenant.room,
    b.tenant.name,
    b.tenant.phone,
    b.dueDate,
    String(b.expectedAmount),
    String(b.paidAmount),
    String(b.remainingAmount),
    statusLabels[b.status],
    b.payment?.paidAt ?? "",
    b.payment?.method ?? "",
    b.payment?.note ?? "",
  ]);

  const lines = [header, ...rows].map((row) =>
    row.map((cell) => escapeCsvCell(cell)).join(",")
  );
  return `\uFEFF${lines.join("\r\n")}`;
}
