"use client";

import React, { useId, useRef, useState } from "react";
import { formatNumberInput, getTodayYmd, parseRupiahInput } from "@/lib/format";
import type { KosSettings } from "@/lib/types";
import { useKosData } from "@/components/KosDataProvider";
import {
  DownloadIcon,
  LogoutIcon,
  MoonIcon,
  SunIcon,
  TrashIcon,
  UploadIcon,
} from "@/components/Icons";
import { Modal } from "@/components/Modal";

function SettingsForms({
  settings,
  onSaveSettings,
}: {
  settings: KosSettings;
  onSaveSettings: (next: KosSettings) => boolean;
}) {
  const baseId = useId();
  const [kosName, setKosName] = useState(settings.kosName);
  const [ownerName, setOwnerName] = useState(settings.ownerName);
  const [bankInfo, setBankInfo] = useState(settings.bankInfo);
  const [defaultDueDay, setDefaultDueDay] = useState(
    String(settings.defaultDueDay)
  );
  const [defaultRentInput, setDefaultRentInput] = useState(
    formatNumberInput(settings.defaultRent)
  );
  const [identityError, setIdentityError] = useState("");
  const [rulesError, setRulesError] = useState("");

  function handleSaveIdentity(e: React.FormEvent) {
    e.preventDefault();
    if (!kosName.trim()) {
      setIdentityError("Nama kos tidak boleh kosong.");
      return;
    }
    setIdentityError("");
    onSaveSettings({
      ...settings,
      kosName: kosName.trim(),
      ownerName: ownerName.trim(),
      bankInfo: bankInfo.trim(),
    });
  }

  function handleSaveRules(e: React.FormEvent) {
    e.preventDefault();
    const dueNum = Number.parseInt(defaultDueDay, 10);
    if (!Number.isFinite(dueNum) || dueNum < 1 || dueNum > 31) {
      setRulesError("Tanggal jatuh tempo harus antara 1 sampai 31.");
      return;
    }
    setRulesError("");
    onSaveSettings({
      ...settings,
      defaultDueDay: dueNum,
      defaultRent: parseRupiahInput(defaultRentInput),
    });
  }

  return (
    <>
      <section
        aria-label="Identitas kos dan informasi rekening"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]"
      >
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Identitas Kos &amp; Rekening Pembayaran
        </h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Nama pengelola dan nomor rekening akan otomatis dimasukkan ke pesan pengingat WhatsApp.
        </p>

        <form onSubmit={handleSaveIdentity} noValidate className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`${baseId}-kosName`}
                className="block text-sm font-semibold text-[var(--text-primary)]"
              >
                Nama Kos
              </label>
              <input
                id={`${baseId}-kosName`}
                type="text"
                value={kosName}
                onChange={(e) => {
                  setKosName(e.target.value);
                  setIdentityError("");
                }}
                placeholder="Misal: Kos Griya Kinasih"
                aria-invalid={Boolean(identityError)}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
              />
              {identityError ? (
                <p
                  role="alert"
                  className="mt-1 text-xs font-semibold text-[var(--accent-terracotta)]"
                >
                  {identityError}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor={`${baseId}-ownerName`}
                className="block text-sm font-semibold text-[var(--text-primary)]"
              >
                Nama Pengelola / Pemilik
              </label>
              <input
                id={`${baseId}-ownerName`}
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Misal: Bapak / Ibu Pengelola"
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={`${baseId}-bankInfo`}
              className="block text-sm font-semibold text-[var(--text-primary)]"
            >
              Info Rekening / Cara Pembayaran (opsional)
            </label>
            <input
              id={`${baseId}-bankInfo`}
              type="text"
              value={bankInfo}
              onChange={(e) => setBankInfo(e.target.value)}
              placeholder="Misal: BCA 1234567890 a.n. Nama Pemilik atau bayar tunai"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>

          <button
            type="submit"
            className="min-h-[46px] rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
          >
            Simpan Identitas Kos
          </button>
        </form>
      </section>

      <section
        aria-label="Aturan tagihan bawaan"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]"
      >
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Isian Bawaan Saat Tambah Penghuni
        </h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Mempercepat pengisian data saat menambah penghuni kamar baru.
        </p>

        <form onSubmit={handleSaveRules} noValidate className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`${baseId}-defaultDue`}
                className="block text-sm font-semibold text-[var(--text-primary)]"
              >
                Tanggal Jatuh Tempo Bawaan (1 s.d. 31)
              </label>
              <input
                id={`${baseId}-defaultDue`}
                type="number"
                min={1}
                max={31}
                value={defaultDueDay}
                onChange={(e) => {
                  setDefaultDueDay(e.target.value);
                  setRulesError("");
                }}
                aria-invalid={Boolean(rulesError)}
                className="tabular-nums mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
              />
              {rulesError ? (
                <p
                  role="alert"
                  className="mt-1 text-xs font-semibold text-[var(--accent-terracotta)]"
                >
                  {rulesError}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor={`${baseId}-defaultRent`}
                className="block text-sm font-semibold text-[var(--text-primary)]"
              >
                Tarif Sewa Bawaan / Bulan (Rp, opsional)
              </label>
              <input
                id={`${baseId}-defaultRent`}
                type="text"
                inputMode="numeric"
                value={defaultRentInput}
                onChange={(e) => {
                  const val = parseRupiahInput(e.target.value);
                  setDefaultRentInput(formatNumberInput(val));
                }}
                placeholder="Misal: 850.000"
                className="tabular-nums mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="min-h-[46px] rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
          >
            Simpan Aturan Bawaan
          </button>
        </form>
      </section>
    </>
  );
}

export default function PengaturanPage() {
  const {
    data,
    currentUser,
    uiPrefs,
    setTheme,
    setTextScale,
    logout,
    updateSettings,
    loadDemoData,
    clearDemoData,
    restoreInitialKosData,
    importBackupJson,
    resetAllData,
    showToast,
  } = useKosData();

  const importId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState("");
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmRestoreOpen, setConfirmRestoreOpen] = useState(false);

  const hasDemoData = data.tenants.some((t) => t.isDemo);

  function handleExportBackup() {
    const payload = JSON.stringify(data, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cadangan-catatan-kos-${getTodayYmd()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("File cadangan JSON berhasil diunduh.");
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    setImportError("");
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importBackupJson(text);
      if (!result.ok) {
        setImportError(
          result.error || "Gagal memulihkan file cadangan JSON."
        );
      }
    } catch {
      setImportError("File tidak dapat dibaca.");
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[var(--brand-text)]">
          Preferensi &amp; cadangan data
        </p>
        <h1 className="mt-0.5 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
          Pengaturan
        </h1>
      </div>

      {/* Section 1: Display comfort for parents */}
      <section
        aria-label="Kenyamanan tampilan"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]"
      >
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Kenyamanan Tampilan
        </h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Sesuaikan ukuran huruf dan warna layar agar nyaman dibaca di HP.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <fieldset>
            <legend className="text-sm font-semibold text-[var(--text-primary)]">
              Ukuran Tulisan
            </legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTextScale("normal")}
                aria-pressed={uiPrefs.textScale === "normal"}
                className={`min-h-[46px] rounded-xl border px-3 py-2 text-sm font-semibold ${
                  uiPrefs.textScale === "normal"
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                Standar
              </button>
              <button
                type="button"
                onClick={() => setTextScale("large")}
                aria-pressed={uiPrefs.textScale === "large"}
                className={`min-h-[46px] rounded-xl border px-3 py-2 text-sm font-semibold ${
                  uiPrefs.textScale === "large"
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                Lebih Besar
              </button>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-semibold text-[var(--text-primary)]">
              Tema Warna
            </legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme("light")}
                aria-pressed={uiPrefs.theme === "light"}
                className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${
                  uiPrefs.theme === "light"
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                <SunIcon className="h-4 w-4" />
                <span>Terang</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                aria-pressed={uiPrefs.theme === "dark"}
                className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${
                  uiPrefs.theme === "dark"
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                <MoonIcon className="h-4 w-4" />
                <span>Gelap</span>
              </button>
            </div>
          </fieldset>
        </div>
      </section>

      <SettingsForms
        key={JSON.stringify(data.settings)}
        settings={data.settings}
        onSaveSettings={updateSettings}
      />

      {/* Section 4: Backup & Data Management */}
      <section
        aria-label="Cadangan dan pengelolaan data"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]"
      >
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Cadangan Data &amp; Simulasi
        </h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Saat ini data disimpan di browser perangkat ini ({data.tenants.length} penghuni, {data.payments.length} catatan bayar). Unduh cadangan secara berkala agar aman saat ganti HP.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
          >
            <DownloadIcon className="h-4 w-4" />
            <span>Unduh Cadangan (.json)</span>
          </button>

          <label
            htmlFor={importId}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
          >
            <UploadIcon className="h-4 w-4" />
            <span>Pulihkan Cadangan (.json)</span>
          </label>
          <input
            ref={fileInputRef}
            id={importId}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="sr-only"
          />
        </div>

        {importError ? (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-[var(--accent-terracotta)] bg-[var(--badge-late-bg)] px-3.5 py-2.5 text-sm font-semibold text-[var(--badge-late-text)]"
          >
            {importError}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            onClick={() => {
              if (data.tenants.length > 0) {
                setConfirmRestoreOpen(true);
              } else {
                restoreInitialKosData();
              }
            }}
            className="min-h-[44px] rounded-xl border border-[var(--border-control)] bg-[var(--bg-subtle)] px-4 py-2 text-sm font-semibold text-[var(--brand-text)] hover:opacity-90"
          >
            Muat Data Awal Kos (34 Penghuni)
          </button>

          {hasDemoData ? (
            <button
              type="button"
              onClick={clearDemoData}
              className="min-h-[44px] rounded-xl border border-[var(--border-control)] bg-[var(--badge-unpaid-bg)] px-4 py-2 text-sm font-semibold text-[var(--badge-unpaid-text)] hover:opacity-90"
            >
              Hapus Data Contoh (Simulasi)
            </button>
          ) : (
            <button
              type="button"
              onClick={loadDemoData}
              className="min-h-[44px] rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            >
              Muat Data Contoh (Simulasi)
            </button>
          )}

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--badge-late-bg)] px-4 py-2 text-sm font-semibold text-[var(--badge-late-text)] hover:opacity-90"
          >
            <TrashIcon className="h-4 w-4" />
            <span>Kosongkan Semua Data</span>
          </button>
        </div>
      </section>

      {/* Section 5: Account Session */}
      <section
        aria-label="Akun pengelola"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Akun Pengelola
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {currentUser
                ? `Sedang masuk sebagai: ${currentUser}`
                : "Sesi pengelola aktif di perangkat ini."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--badge-late-bg)] hover:text-[var(--badge-late-text)]"
          >
            <LogoutIcon className="h-4 w-4" />
            <span>Keluar dari Akun</span>
          </button>
        </div>
      </section>

      <Modal
        open={confirmRestoreOpen}
        onClose={() => setConfirmRestoreOpen(false)}
        title="Muat Ulang Data Awal Kos?"
        subtitle="Daftar penghuni dan catatan pembayaran saat ini di browser akan diganti dengan 34 data penghuni awal Kos Suluh & Gift Top (Nov - Des 2026)."
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-muted)]">
            Unduh cadangan JSON terlebih dahulu jika Anda memiliki perubahan manual yang ingin disimpan.
          </p>
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setConfirmRestoreOpen(false)}
              className="min-h-[46px] rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                restoreInitialKosData();
                setConfirmRestoreOpen(false);
              }}
              className="min-h-[46px] rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-bold text-[var(--brand-on-primary)]"
            >
              Ya, Muat Data Awal
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Kosongkan Semua Data?"
        subtitle="Tindakan ini akan menghapus seluruh daftar penghuni dan catatan pembayaran di browser ini."
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-muted)]">
            Jika data masih dibutuhkan nanti, tekan Batal dan pilih Unduh Cadangan (.json) terlebih dahulu.
          </p>
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setConfirmResetOpen(false)}
              className="min-h-[46px] rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                resetAllData();
                setConfirmResetOpen(false);
              }}
              className="min-h-[46px] rounded-xl bg-[var(--accent-terracotta-strong)] px-4 py-2 text-sm font-bold text-white"
            >
              Ya, Kosongkan Semua
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
