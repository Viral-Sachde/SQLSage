import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter_Tight } from "next/font/google";
import Footer from "@/components/Footer";
import SiteHeader from "@/components/SiteHeader";
import { DEMO, GITHUB } from "@/lib/site";
import "./globals.css";

const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "SQLsage · The AI agent that audits your database", template: "%s · SQLsage" },
  description:
    "SQLsage audits any database or data service: finds slow queries and schema gaps, rewrites queries the standard way, and shows what breaks at scale. Read-only. Never writes.",
  icons: { icon: "/icon.svg" },
  openGraph: { title: "SQLsage · The AI agent that audits your database", description: "Finds slow queries and schema gaps, rewrites them, and shows what breaks at scale. Read-only.", type: "website" },
};

export const viewport: Viewport = { themeColor: "#FF63A5", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <SiteHeader demo={DEMO} />
        {children}
        <Footer github={GITHUB} demo={DEMO} />
      </body>
    </html>
  );
}
