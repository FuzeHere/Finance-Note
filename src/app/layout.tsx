import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "../components/layout/AppShell";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DompetKu — Pencatat Keuangan Pribadi & Struk Otomatis",
  description:
    "Aplikasi pencatat keuangan pribadi mobile-first dengan laporan otomatis bergaya struk belanja digital.",
  applicationName: "DompetKu",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "DompetKu",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eff6ee" },
    { media: "(prefers-color-scheme: dark)", color: "#1d2433" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-canvas text-fg font-sans">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
