import type { Metadata, Viewport } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans-clean",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-mono-clean",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://kkmjayaabinaya.my.id"),
  title: "KKM Jaya Abinaya — Desa Gadungan, Wates, Kediri 2026 | UIN Malang",
  description:
    "Profil resmi kelompok KKM Mandiri Integrasi Jaya Abinaya UIN Maulana Malik Ibrahim Malang di Desa Gadungan, Kecamatan Wates, Kabupaten Kediri (28 Desember 2026 – 4 Februari 2027).",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://kkmjayaabinaya.my.id",
    siteName: "KKM Jaya Abinaya",
    title: "KKM Jaya Abinaya — Desa Gadungan, Wates, Kediri 2026",
    description:
      "Profil resmi kelompok KKM Mandiri Integrasi Jaya Abinaya UIN Maulana Malik Ibrahim Malang di Desa Gadungan, Kecamatan Wates, Kabupaten Kediri.",
    images: [
      {
        url: "/images/logo/emblem-full.png",
        width: 1024,
        height: 1024,
        alt: "Logo KKM Jaya Abinaya",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "KKM Jaya Abinaya — Desa Gadungan, Wates, Kediri 2026",
    description:
      "Profil resmi kelompok KKM Mandiri Integrasi Jaya Abinaya UIN Maulana Malik Ibrahim Malang.",
    images: ["/images/logo/emblem-full.png"],
  },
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
      className={`${plusJakarta.variable} ${geistMono.variable} antialiased`}
    >
      <body className="min-h-screen bg-[#FAF9F5] font-sans text-[#0A2416] selection:bg-[#0D4F2E] selection:text-[#FAF9F5] overflow-x-clip">
        {children}
      </body>
    </html>
  );
}
