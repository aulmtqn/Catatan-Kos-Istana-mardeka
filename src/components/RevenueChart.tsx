"use client";

import React, { useState } from "react";
import { formatRupiah } from "@/lib/format";
import type { SixMonthPoint } from "@/lib/types";

interface RevenueChartProps {
  points: SixMonthPoint[];
}

export function RevenueChart({ points }: RevenueChartProps) {
  const [activeIndex, setActiveIndex] = useState<number>(
    Math.max(0, points.length - 1)
  );

  const maxAmount = Math.max(
    1,
    ...points.map((p) => Math.max(p.expectedAmount, p.collectedAmount))
  );

  const activePoint = points[activeIndex] ?? points[points.length - 1];

  return (
    <section
      aria-label="Grafik perbandingan sewa masuk 6 bulan terakhir"
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Perbandingan Sewa Masuk dan Belum Masuk (6 Bulan Terakhir)
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Ketuk salah satu batang bulan untuk melihat rinciannya.
          </p>
        </div>

        <div className="mt-2 flex items-center gap-4 text-xs font-semibold sm:mt-0">
          <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
            <span className="h-3 w-3 rounded-sm bg-[var(--brand-bar)]" />
            Masuk
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
            <span className="h-3 w-3 rounded-sm bg-[var(--accent-terracotta)]" />
            Belum Masuk
          </span>
        </div>
      </div>

      {/* Selected month readout bar (accessible without hover) */}
      {activePoint ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs sm:text-sm">
          <span className="font-bold text-[var(--text-primary)]">
            {activePoint.fullLabel} ({activePoint.paidCount}/
            {activePoint.totalTenants} lunas)
          </span>
          <div className="tabular-nums flex flex-wrap gap-3 font-semibold">
            <span className="text-[var(--brand-text)]">
              Masuk: {formatRupiah(activePoint.collectedAmount)}
            </span>
            <span className="text-[var(--accent-terracotta)]">
              Sisa: {formatRupiah(activePoint.remainingAmount)}
            </span>
          </div>
        </div>
      ) : null}

      {/* Bars */}
      <div className="mt-5 grid grid-cols-6 gap-2 sm:gap-4">
        {points.map((point, idx) => {
          const collectedPct = Math.round(
            (point.collectedAmount / maxAmount) * 100
          );
          const remainingPct = Math.round(
            (point.remainingAmount / maxAmount) * 100
          );
          const isSelected = idx === activeIndex;

          return (
            <button
              key={point.month}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-pressed={isSelected}
              aria-label={`${point.fullLabel}: masuk ${formatRupiah(
                point.collectedAmount
              )}, belum masuk ${formatRupiah(point.remainingAmount)}`}
              className={`flex flex-col items-center rounded-xl p-1.5 transition-colors ${
                isSelected
                  ? "bg-[var(--bg-subtle)] ring-2 ring-[var(--brand-primary)]"
                  : "hover:bg-[var(--bg-muted)]"
              }`}
            >
              <div className="flex h-36 w-full items-end justify-center gap-1 sm:h-44">
                <div
                  className="w-3.5 sm:w-5 rounded-t-md bg-[var(--brand-bar)]"
                  style={{
                    height:
                      point.collectedAmount > 0
                        ? `${Math.max(8, collectedPct)}%`
                        : "4px",
                  }}
                />
                <div
                  className="w-3.5 sm:w-5 rounded-t-md bg-[var(--accent-terracotta)]"
                  style={{
                    height:
                      point.remainingAmount > 0
                        ? `${Math.max(8, remainingPct)}%`
                        : "4px",
                  }}
                />
              </div>
              <span className="mt-2 text-xs font-semibold text-[var(--text-primary)]">
                {point.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
