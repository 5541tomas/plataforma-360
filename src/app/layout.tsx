import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({ src: "../fonts/Inter.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });

const playfair = localFont({ src: [{ path: "../fonts/Playfair-normal.woff2", weight: "700 800", style: "normal" }, { path: "../fonts/Playfair-italic.woff2", weight: "700 800", style: "italic" }], variable: "--font-playfair", display: "swap" });

export const metadata: Metadata = {
  title: "Plataforma 360",
  description: "Objetivos, finanças pessoais e do negócio, e CRM — tudo ligado.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "360", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#F5F5F7", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
