import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import localFont from "next/font/local";
import SiteAnalytics from "@/components/SiteAnalytics";
import "./globals.css";
import "./archive.css";
import SmoothScroll from "@/components/SmoothScroll";
import ScrollFX from "@/components/ScrollFX";
import Cursor from "@/components/Cursor";
import Loader from "@/components/Loader";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

// Bundled files: next/font/google downloads at build time and that fails now and then.
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  variable: "--font-inter",
  weight: "400 800",
  display: "swap",
});
// Cyberpunk display face for large headings + HUD labels.
const orbitron = localFont({
  src: "./fonts/orbitron-latin.woff2",
  variable: "--font-display",
  weight: "500 900",
  display: "swap",
});
const mono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  variable: "--font-mono",
  weight: "400 600",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://hussnain-portfolio-next.vercel.app"),
  title: "Hussnain Sajjad · Game Developer (Unity & Roblox)",
  description:
    "Game developer specializing in Unity/C# and Roblox/Luau. Gameplay systems, mobile games, and interactive experiences, from prototype to production.",
};

export const viewport: Viewport = {
  themeColor: "#07090D",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${orbitron.variable} ${mono.variable}`}>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Loader />
        <SmoothScroll />
        <ScrollFX />
        <Cursor />
        <Nav />
        {children}
        <Footer />
        <Suspense fallback={null}>
          <SiteAnalytics />
        </Suspense>
      </body>
    </html>
  );
}
