import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { RegisterSW } from "@/components/pwa/register-sw";

const bricolage = localFont({
  src: "./fonts/bricolage-grotesque-latin-wdth.woff2",
  weight: "200 800",
  style: "normal",
  display: "swap",
  preload: true,
  variable: "--font-display",
});

const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin-wght.woff2",
  weight: "200 800",
  style: "normal",
  display: "swap",
  preload: false,
  variable: "--font-sans",
});

const playfair = localFont({
  src: "./fonts/playfair-display-latin-600.woff2",
  weight: "600",
  style: "normal",
  display: "swap",
  preload: false,
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: "Smart Pemira — Poltek CWE | Parlemen Chronicles",
  description:
   "Sistem e-voting resmi Ikatan Keluarga Mahasiswa Politeknik Kelapa Sawit Citra Widya Edukasi, bagian dari ekosistem Parlemen Chronicles. Zero-Knowledge Ballot, aman, rahasia, dan terbuka diverifikasi.",
  keywords: ["Smart Pemira", "Pemira", "E-Voting", "Poltek CWE", "KPUM", "Parlemen Chronicles"],
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/logo.png", type: "image/png" },
      { url: "/logo.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/logo.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Bilik Suara Pemira",
  },
};

export const viewport: Viewport = {
  themeColor: "#22301F",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${bricolage.variable} ${jakarta.variable} ${playfair.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased bg-background text-foreground">
        {children}
        <Toaster />
        <RegisterSW />
      </body>
    </html>
  );
}
