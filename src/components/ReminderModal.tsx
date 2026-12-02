"use client";

import React, { useId, useState } from "react";
import { buildWhatsAppUrl, normalizeWhatsAppPhone } from "@/lib/format";
import { CopyIcon, WhatsAppIcon } from "./Icons";
import { Modal } from "./Modal";
import { useKosData } from "./KosDataProvider";

interface ReminderModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  recipientLabel: string;
  phone: string;
  initialMessage: string;
}

function ReminderBody({
  phone,
  initialMessage,
}: {
  phone: string;
  initialMessage: string;
}) {
  const { showToast } = useKosData();
  const textareaId = useId();
  const [message, setMessage] = useState(initialMessage);
  const [copied, setCopied] = useState(false);

  const normalizedPhone = normalizeWhatsAppPhone(phone);
  const waHref = buildWhatsAppUrl(phone, message);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      showToast("Teks pesan berhasil disalin.");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast(
        "Gagal menyalin otomatis. Anda bisa salin teks langsung dari kotak pesan."
      );
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
        <p className="text-xs font-bold text-[var(--brand-text)]">
          Pratinjau pesan WhatsApp
        </p>
        <label
          htmlFor={textareaId}
          className="mt-2 block text-sm font-semibold text-[var(--text-primary)]"
        >
          Isi pesan (bisa diubah sebelum dikirim)
        </label>
        <textarea
          id={textareaId}
          rows={9}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-2 w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] p-3 text-sm leading-relaxed text-[var(--text-primary)]"
        />
      </div>

      {!normalizedPhone && phone !== "__ANY__" ? (
        <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--badge-unpaid-bg)] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[var(--badge-unpaid-text)]">
          Nomor WhatsApp penghuni ini belum diisi. Anda tetap bisa menyalin pesan di bawah atau langsung memilih kontak di WhatsApp.
        </p>
      ) : null}

      <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
        >
          <CopyIcon className="h-4 w-4" />
          <span>{copied ? "Sudah Disalin" : "Salin Pesan"}</span>
        </button>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
        >
          <WhatsAppIcon className="h-4 w-4" />
          <span>
            {normalizedPhone ? "Buka di WhatsApp" : "Pilih Kontak di WhatsApp"}
          </span>
        </a>
      </div>
    </div>
  );
}

export function ReminderModal({
  open,
  onClose,
  title,
  recipientLabel,
  phone,
  initialMessage,
}: ReminderModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      subtitle={`Tujuan: ${recipientLabel}`}
    >
      {open ? (
        <ReminderBody
          key={`${title}-${phone}-${initialMessage}`}
          phone={phone}
          initialMessage={initialMessage}
        />
      ) : null}
    </Modal>
  );
}
