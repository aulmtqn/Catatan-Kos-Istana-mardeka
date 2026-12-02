import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { KosDataProvider } from "@/components/KosDataProvider";
import { AppShell } from "@/components/AppShell";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Catatan Kos - Pantau Tagihan Sewa",
  description:
    "Aplikasi ringan pendataan pembayaran sewa kos bulanan untuk pemilik kos.",
  applicationName: "Catatan Kos",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#074337" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1412" },
  ],
};

const PREFS_INIT_SCRIPT = `
(function() {
  try {
    var raw = localStorage.getItem('catatan-kos-ui-prefs');
    if (!raw) return;
    var prefs = JSON.parse(raw);
    if (prefs && prefs.theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
    if (prefs && prefs.textScale === 'large') {
      document.documentElement.setAttribute('data-text-scale', 'large');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_INIT_SCRIPT }} />
      </head>
      <body className={`${poppins.variable} antialiased`}>
        <KosDataProvider>
          <AppShell>{children}</AppShell>
        </KosDataProvider>
      </body>
    </html>
  );
}
