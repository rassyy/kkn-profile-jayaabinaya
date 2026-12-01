import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Control Room — KKM Jaya Abinaya",
  description:
    "Panel manajemen dokumentasi, anggota, dan program kerja KKM Jaya Abinaya Desa Gadungan.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
