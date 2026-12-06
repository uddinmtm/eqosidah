import type { Metadata, Viewport } from "next";
import { Geist, Noto_Naskh_Arabic } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

// Arabic glyphs only (unicode-range), so pages without Arabic text never
// download it. globals.css references it by family name; see the note there.
const naskh = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  variable: "--font-naskh",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | E-Qosidah",
    default: "E-Qosidah — Koleksi Lagu Qosidah Terlengkap",
  },
  description:
    "Platform koleksi lagu qosidah religi dari berbagai grup qosidah Indonesia. Temukan lirik, album, dan informasi lengkap lagu qosidah favoritmu.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={cn("font-sans", geist.variable, naskh.variable)}>
      <body className="min-h-screen flex flex-col antialiased">{children}</body>
    </html>
  );
}
