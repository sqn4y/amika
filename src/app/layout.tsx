import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "NeuroPilot — UAS Operator Training Simulator",
  description: "Advanced AI-powered unmanned aircraft systems operator training simulator with realistic flight physics, computer vision, and intelligent instruction.",
  openGraph: {
    title: "NeuroPilot — UAS Operator Training Simulator",
    description: "Advanced AI-powered UAS training simulator with flight physics, AI instruction, and certification.",
    images: ["/images/og-image.jpg"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-navy-950 text-slate-200 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
