import type { Metadata, Viewport } from "next";
import { Host_Grotesk, Geist_Mono } from "next/font/google";
import "./globals.css";
import Stage from "@/components/Stage";
import Header from "@/components/Header";
import { TransitionProvider } from "@/components/PageTransition";

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "DeusX Lab", template: "%s / DeusX Lab" },
  description: "We design, engineer and integrate digital systems that help ambitious businesses operate, scale and compete.",
};

export const viewport: Viewport = { themeColor: "#14110f", width: "device-width", initialScale: 1 };

// Adds .anim before first paint so the hero can start masked; removed by the hero (or by a safety timer).
const animFlag = `try{if(location.pathname==='/'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('anim');setTimeout(function(){document.documentElement.classList.remove('anim')},6000)}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: animFlag }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <TransitionProvider>
          <Stage />
          <Header />
          <main id="main">{children}</main>
        </TransitionProvider>
      </body>
    </html>
  );
}
