const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const MONTHS_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const absFormatted = Math.abs(safe)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return safe < 0 ? `-Rp${absFormatted}` : `Rp${absFormatted}`;
}

export function formatNumberInput(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "";
  return Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function parseRupiahInput(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function getTodayYmd(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function shiftMonth(ym: string, delta: number): string {
  const parts = ym.split("-");
  const y = Number.parseInt(parts[0] ?? "2026", 10);
  const m = Number.parseInt(parts[1] ?? "1", 10);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function formatMonthLabel(ym: string): string {
  const [yStr, mStr] = ym.split("-");
  const mIdx = Number.parseInt(mStr ?? "1", 10) - 1;
  const monthName = MONTHS_ID[mIdx] ?? ym;
  return `${monthName} ${yStr ?? ""}`.trim();
}

export function formatMonthShort(ym: string): string {
  const [yStr, mStr] = ym.split("-");
  const mIdx = Number.parseInt(mStr ?? "1", 10) - 1;
  const monthName = MONTHS_SHORT_ID[mIdx] ?? ym;
  const shortYear = (yStr ?? "").slice(-2);
  return `${monthName} '${shortYear}`;
}

export function formatShortDate(ymd: string): string {
  const [yStr, mStr, dStr] = ymd.split("-");
  if (!yStr || !mStr || !dStr) return ymd;
  const mIdx = Number.parseInt(mStr, 10) - 1;
  const monthName = MONTHS_SHORT_ID[mIdx] ?? mStr;
  return `${dStr} ${monthName} ${yStr}`;
}

export function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizeWhatsAppPhone(phone);
  const encoded = encodeURIComponent(message);
  if (!normalized) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${normalized}?text=${encoded}`;
}

export function naturalRoomCompare(a: string, b: string): number {
  return a.localeCompare(b, "id", { numeric: true, sensitivity: "base" });
}
