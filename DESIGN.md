# DESIGN.md - Catatan Kos

## Design Read (Antislop Dials)
Reading this as: mobile-first operational rent-tracking web app for Indonesian boarding-house parents, adapted from the Figma `UI-UX-TEAM-3` botanical forest green and warm terracotta design system, dial ENERGY 1 / RHYTHM 2 / MOTION 1.

## Figma Source References (`UI-UX-TEAM-3`)
- Colors (`1264:100932`): Brand Forest Green (`#074337`, `#1F653E`, `#2F7D57`, `#4D9368`, `#DFF5E7`, `#F3FBF6`, `#F8FFFD`), Warm Terracotta (`#97321B`, `#B64426`, `#FDEFE8`), Neutral Ink (`#182230`).
- Typography System (`1264:100672`): `Poppins` (`Regular 400`, `Medium 500`, `SemiBold 600`, `Bold 700`).
- Mobile Navigation & Cards (`706:11696`, `706:12321`): Light mint-white canvas (`#F8FFFD`), compact top header with geometric house mark, fixed bottom navigation with active pill (`#F3FBF6`), spacious rounded cards, clear empty states.
- Admin Desktop & Billing Screens (`1264:104054`, `1264:105783`, `1264:105100`, `1264:107740`): Deep forest sidebar (`#074337`) with white active pill, structured tenant/invoice tables, green 6-month revenue bar charts.
- Reminder Preview (`1264:112191`): Clean mint-tinted message preview card (`#F3FBF6`) with editable Indonesian reminder text and primary action button.
- Login Screen (`703:11659` Mobile LOGIN): Centered brand mark (`HouseIcon` + `Catatan Kos`), clean bordered login card (`max-w-md`) with visible labels, show/hide password toggle, and zero registration clutter.

## WCAG AA Verified Color System

### Light Mode (Default)
- Page Background (`--bg-page`): `#F8FFFD`
- Surface Card (`--bg-surface`): `#FFFFFF`
- Subtle Mint Surface (`--bg-subtle`): `#F3FBF6`
- Primary Ink (`--text-primary`): `#182230` (16.03:1 on `#FFFFFF`, 15.81:1 on `#F8FFFD`)
- Muted Ink (`--text-muted`): `#4D5765` (7.33:1 on `#FFFFFF`, 7.23:1 on `#F8FFFD`)
- Brand Primary (`--brand-primary`): `#1F653E` (7.03:1 on `#FFFFFF`; `#FFFFFF` on `#1F653E` = 7.03:1)
- Brand Deep Sidebar / Focal Banner (`--brand-deep`): `#074337` (`#FFFFFF` text = 11.25:1, `#D8EAE5` secondary = 9.01:1)
- Accent Terracotta (`--accent-terracotta`): `#B64426` (5.46:1 on `#FFFFFF`)
- Strong Terracotta (`--accent-terracotta-strong`): `#97321B` (`#FFFFFF` text = 7.53:1)
- Control Border (`--border-control`): `#7A8694` (>= 3.6:1 non-text contrast on `#FFFFFF`)
- Focus Ring (`--focus-ring`): `#074337` (11.25:1 on `#FFFFFF`)
- Status Badges:
  - Lunas: `#DFF5E7` background / `#14532D` text (7.96:1)
  - Belum Bayar: `#FFF4D8` background / `#7A4D00` text (6.64:1)
  - Terlambat: `#FDEFE8` background / `#97321B` text (6.70:1)
  - Cicil: `#E0F2FE` background / `#0C4A6E` text (8.24:1)

### Dark Mode (`[data-theme="dark"]`)
- Page Background (`--bg-page`): `#0B1412`
- Surface Card (`--bg-surface`): `#13211E`
- Subtle Surface (`--bg-subtle`): `#1B332C`
- Primary Ink (`--text-primary`): `#F2F7F4` (15.34:1 on `#13211E`, 17.26:1 on `#0B1412`)
- Muted Ink (`--text-muted`): `#B2C7BE` (9.34:1 on `#13211E`)
- Brand Primary Button (`--brand-primary`): `#63C48A` with `#05261F` text (7.51:1)
- Brand Accent Text (`--brand-text`): `#7AD39E` (9.21:1 on `#13211E`, 7.48:1 on `#1B332C`)
- Accent Terracotta (`--accent-terracotta`): `#F59E84` (8.00:1 on `#13211E`)
- Strong Terracotta Badge/Button (`--accent-terracotta-strong`): `#B64426` (`#FFFFFF` text = 5.46:1)
- Control Border (`--border-control`): `#5F8277` (3.91:1 non-text contrast on `#13211E`)
- Focus Ring (`--focus-ring`): `#7AD39E` (9.21:1 on `#13211E`)
- Status Badges:
  - Lunas: `#113825` background / `#A7F3C9` text (10.09:1)
  - Belum Bayar: `#3D2B07` background / `#FDE68A` text (10.90:1)
  - Terlambat: `#4A1812` background / `#FECACA` text (10.15:1)
  - Cicil: `#0D3048` background / `#BAE6FD` text (10.32:1)

## Purpose Justifications (R-31)
- **Palette (Botanical Forest Green + Warm Terracotta):** Adapted from Figma `UI-UX-TEAM-3` to give parents calm daytime clarity while reserving terracotta strictly for urgent unpaid/overdue alerts.
- **Typography (`Poppins` + `tabular-nums`):** Matches the Figma `Typography System`, stays warm and legible on phone screens, and aligns Rupiah amounts cleanly across rows and cards.
- **Layout (3-State Responsive):** Single-column urgency cards + fixed bottom navigation on phones (`< 640px`), 2-column card grid on tablets (`640px to 1023px`), and deep-forest sidebar + data tables on desktop (`>= 1024px`) so both parents on HP and laptop views feel intentional.
- **Spacing & Tap Targets:** Generous `16px to 20px` card padding and `>= 44px to 48px` tap targets prevent mis-taps for older users operating one-handed on mobile.
- **Cards & Hierarchy:** One focal summary card leads the Tagihan screen to answer "siapa yang belum bayar bulan ini" immediately, followed by urgency-ordered action cards rather than uniform stat grids.
- **Status Badges:** Every status combines a crisp icon, explicit Indonesian label, and accessible tint so status is never conveyed by color alone.
- **Custom SVG Icons:** Hand-crafted `2px` stroke SVGs scoped solely to boarding-house actions replace generic icon packs and keep bundle weight minimal.
- **Motion (Dial 1):** Subtle hover/press feedback and instant state updates with zero decorative loops, respecting `prefers-reduced-motion: reduce`.
