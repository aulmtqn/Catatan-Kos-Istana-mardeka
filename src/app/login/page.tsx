"use client";

import React, { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  EyeIcon,
  EyeOffIcon,
  HouseIcon,
  MoonIcon,
  SunIcon,
} from "@/components/Icons";
import { useKosData } from "@/components/KosDataProvider";

export default function LoginPage() {
  const router = useRouter();
  const { uiPrefs, setTheme } = useKosData();
  const baseId = useId();
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const nextTheme = uiPrefs.theme === "dark" ? "light" : "dark";
  const themeLabel =
    uiPrefs.theme === "dark" ? "Ganti ke tema terang" : "Ganti ke tema gelap";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    if (!username.trim()) {
      setErrorMsg("Username wajib diisi.");
      usernameRef.current?.focus();
      return;
    }
    if (!password) {
      setErrorMsg("Kata sandi wajib diisi.");
      passwordRef.current?.focus();
      return;
    }

    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });
      const payload = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !payload.ok) {
        setErrorMsg(
          payload.error ||
            "Username atau kata sandi salah. Periksa kembali dan coba lagi."
        );
        setSubmitting(false);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setErrorMsg(
        "Gagal menghubungi server. Periksa koneksi internet Anda lalu coba lagi."
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col justify-between bg-[var(--bg-page)] px-4 py-6 text-[var(--text-primary)] sm:px-6">
      <header className="mx-auto flex w-full max-w-md items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--brand-text)]">
            <HouseIcon className="h-6 w-6" />
          </span>
          <div>
            <span className="block text-base font-bold leading-tight text-[var(--text-primary)]">
              Catatan Kos
            </span>
            <span className="block text-xs text-[var(--text-muted)]">
              Pantau Sewa Kos
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setTheme(nextTheme)}
          aria-label={themeLabel}
          className="inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
        >
          {uiPrefs.theme === "dark" ? (
            <MoonIcon className="h-4 w-4" />
          ) : (
            <SunIcon className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">
            {uiPrefs.theme === "dark" ? "Gelap" : "Terang"}
          </span>
        </button>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto my-8 w-full max-w-md"
      >
        <section
          aria-label="Formulir masuk akun"
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8"
        >
          <div className="text-center">
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Masuk ke Catatan Kos
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Khusus pengelola kos. Masuk dengan akun yang sudah terdaftar.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-6 space-y-4"
          >
            {errorMsg ? (
              <div
                role="alert"
                className="rounded-xl border border-[var(--accent-terracotta)] bg-[var(--badge-late-bg)] px-3.5 py-2.5 text-sm font-semibold text-[var(--badge-late-text)]"
              >
                {errorMsg}
              </div>
            ) : null}

            <div>
              <label
                htmlFor={`${baseId}-username`}
                className="block text-sm font-semibold text-[var(--text-primary)]"
              >
                Username
              </label>
              <input
                ref={usernameRef}
                id={`${baseId}-username`}
                name="username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                placeholder="Masukkan username"
                aria-invalid={Boolean(errorMsg && !username.trim())}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label
                htmlFor={`${baseId}-password`}
                className="block text-sm font-semibold text-[var(--text-primary)]"
              >
                Kata Sandi
              </label>
              <div className="relative mt-1.5">
                <input
                  ref={passwordRef}
                  id={`${baseId}-password`}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMsg) setErrorMsg("");
                  }}
                  placeholder="Masukkan kata sandi"
                  aria-invalid={Boolean(errorMsg && !password)}
                  className="min-h-[48px] w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] py-2.5 pr-12 pl-3.5 text-base text-[var(--text-primary)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Lihat kata sandi"
                  }
                  aria-pressed={showPassword}
                  className="absolute top-1/2 right-1 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                >
                  {showPassword ? (
                    <EyeOffIcon className="h-5 w-5" />
                  ) : (
                    <EyeIcon className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 min-h-[48px] w-full rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-base font-bold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-70"
            >
              {submitting ? "Memeriksa akun..." : "Masuk"}
            </button>
          </form>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-md text-center text-xs text-[var(--text-muted)]">
        Catatan Kos - Akses khusus pengelola
      </footer>
    </div>
  );
}
