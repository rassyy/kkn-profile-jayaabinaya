import type { Metadata, Viewport } from "next";
import { Geist_Mono, Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans-clean",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif-editorial",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-mono-clean",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "KKM Jaya Abinaya — Desa Gadungan, Wates, Kediri 2026 | UIN Malang",
  description:
    "Profil resmi kelompok KKM Mandiri Integrasi Jaya Abinaya UIN Maulana Malik Ibrahim Malang di Desa Gadungan, Kecamatan Wates, Kabupaten Kediri (28 Desember 2026 – 4 Februari 2027).",
};

export const viewport: Viewport = {
  themeColor: "#FAF9F5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${instrumentSerif.variable} ${geistMono.variable} antialiased`}
    >
      <body className="min-h-screen bg-[#FAF9F5] font-sans text-[#0A2416] selection:bg-[#0D4F2E] selection:text-[#FAF9F5] overflow-x-clip">
        {children}
      </body>
    </html>
  );
}
