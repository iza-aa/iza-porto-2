import type { Metadata } from "next";
import localFont from "next/font/local";

import { CursorBlob } from "@/components/global/cursor-blob";

import "./globals.css";

const cabinetGrotesk = localFont({
  variable: "--font-cabinet-grotesk",
  src: [
    {
      path: "./fonts/cabinet-grotesk/CabinetGrotesk-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/cabinet-grotesk/CabinetGrotesk-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/cabinet-grotesk/CabinetGrotesk-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  display: "swap",
});

const switzer = localFont({
  variable: "--font-switzer",
  src: [
    {
      path: "./fonts/switzer/Switzer-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/switzer/Switzer-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/switzer/Switzer-Semibold.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  display: "swap",
});

const azeretMono = localFont({
  variable: "--font-azeret-mono",
  src: [
    {
      path: "./fonts/azeret-mono/AzeretMono-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/azeret-mono/AzeretMono-Medium.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  display: "swap",
});

export const metadata: Metadata = {
  title: "IZA BLANK — Mold, paint, and export your own 3D figure",
  description:
    "An online generator for one-of-one 3D designer-toy figures. Mold a shape, paint it, and export it — right in your browser.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${cabinetGrotesk.variable} ${switzer.variable} ${azeretMono.variable}`}
      >
        {children}
        <div className="grain-overlay" aria-hidden="true" />
        <CursorBlob />
      </body>
    </html>
  );
}
