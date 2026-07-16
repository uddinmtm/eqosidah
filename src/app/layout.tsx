import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | E-Qosidah",
    default: "E-Qosidah — Koleksi Lagu Qosidah Terlengkap",
  },
  description:
    "Platform koleksi lagu qosidah religi dari berbagai grup qosidah Indonesia. Temukan lirik, album, dan informasi lengkap lagu qosidah favoritmu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={cn("font-sans", geist.variable)}>
      <body className="min-h-screen flex flex-col antialiased">{children}</body>
    </html>
  );
}
