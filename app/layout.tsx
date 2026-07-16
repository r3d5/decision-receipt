import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppHeader } from "@/components/app-header";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Decision Receipt",
    template: "%s · Decision Receipt",
  },
  description:
    "Preserve what you expect before the outcome, then learn from what actually happened.",
  applicationName: "Decision Receipt",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "Decision Receipt",
    description: "Keep the reasoning. Learn from the outcome.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f2f0e9",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geist.variable} ${geistMono.variable}`}>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <div className="paper-noise" aria-hidden="true" />
        <AppHeader />
        <main id="main-content">{children}</main>
      </body>
    </html>
  );
}
