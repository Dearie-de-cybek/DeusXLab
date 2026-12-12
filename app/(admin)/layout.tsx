import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { adminEnabled } from "@/lib/auth";
import { Host_Grotesk, Geist_Mono } from "next/font/google";
import "../globals.css";
import "./admin.css";

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = { title: { default: "CRM", template: "%s / DeusX CRM" }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  if (!adminEnabled()) notFound();
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="ad">{children}</body>
    </html>
  );
}
