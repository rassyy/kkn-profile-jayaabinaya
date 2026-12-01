export type GalleryCategory = "Semua" | "Pra-KKM" | "Proker" | "Warga" | "Kebersamaan";

export interface PolaroidFrame {
  id: string;
  frameCode: string;
  title: string;
  caption: string;
  dateStamp: string;
  location: string;
  tiltDeg: number;
  tone: "forest" | "gold" | "sepia" | "sage";
  /** Ganti dengan path foto asli saat dokumentasi tersedia, misal: "/images/gallery/posko-01.jpg" */
  imageUrl: string | null;
}

export interface BentoArchiveItem {
  id: string;
  code: string;
  title: string;
  category: Exclude<GalleryCategory, "Semua">;
  dateLabel: string;
  description: string;
  spanClass: string;
  tone: "forest" | "gold" | "cream-ink" | "moss";
  imageUrl: string | null;
}

export const POLAROID_STACK: PolaroidFrame[] = [
  {
    id: "pol-01",
    frameCode: "ROLL 01 // 01A",
    title: "Penerjunan & Pembukaan Balai Desa",
    caption: "Hari pertama menginjakkan kaki di Balai Desa Gadungan bersama perangkat desa.",
    dateStamp: "28 DES 2026",
    location: "Balai Desa Gadungan",
    tiltDeg: -4,
    tone: "forest",
    imageUrl: null,
  },
  {
    id: "pol-02",
    frameCode: "ROLL 01 // 04A",
    title: "Survey Pagi UMKM & Hamparan Sawah",
    caption: "Menyusuri jalan desa menuju sentra pertanian & pelaku usaha lokal Wates.",
    dateStamp: "02 JAN 2027",
    location: "Dusun Gadungan",
    tiltDeg: 3.5,
    tone: "gold",
    imageUrl: null,
  },
  {
    id: "pol-03",
    frameCode: "ROLL 02 // 09A",
    title: "Kelas Literasi Digital & Anti-Bullying",
    caption: "Tawa anak-anak sekolah dasar belajar etika internet lewat permainan interaktif.",
    dateStamp: "08 JAN 2027",
    location: "SDN Gadungan",
    tiltDeg: -2.5,
    tone: "sage",
    imageUrl: null,
  },
  {
    id: "pol-04",
    frameCode: "ROLL 02 // 14A",
    title: "Senam Pagi & Pendampingan Posyandu",
    caption: "Berbaur bersama kader kesehatan, ibu-ibu, dan balita di pagi yang hangat.",
    dateStamp: "12 JAN 2027",
    location: "Posyandu Desa",
    tiltDeg: 4.5,
    tone: "sepia",
    imageUrl: null,
  },
  {
    id: "pol-05",
    frameCode: "ROLL 03 // 21A",
    title: "Pemasangan Reflektor Jalan Desa",
    caption: "Tim logistik & warga turun langsung memasang penanda aman di tikungan gelap.",
    dateStamp: "21 JAN 2027",
    location: "Ruas Jalan Wates",
    tiltDeg: -3,
    tone: "forest",
    imageUrl: null,
  },
  {
    id: "pol-06",
    frameCode: "ROLL 03 // 36A",
    title: "Malam Evaluasi & Kopi Posko",
    caption: "Lima belas kepala berdiskusi ringan selepas mengajar TPQ dan tahlilan warga.",
    dateStamp: "29 JAN 2027",
    location: "Posko Jaya Abinaya",
    tiltDeg: 2,
    tone: "gold",
    imageUrl: null,
  },
];

export const BENTO_ARCHIVE: BentoArchiveItem[] = [
  {
    id: "arc-01",
    code: "ARC-01",
    title: "Perizinan & Survei Lokasi Wates",
    category: "Pra-KKM",
    dateLabel: "Okt 2026",
    description:
      "Koordinasi awal bersama Kepala Desa Gadungan, Camat Wates, dan Bakesbangpol Kabupaten Kediri.",
    spanClass: "md:col-span-2 md:row-span-2",
    tone: "forest",
    imageUrl: null,
  },
  {
    id: "arc-02",
    code: "ARC-02",
    title: "Take Shoot Formasi 15 Anggota",
    category: "Pra-KKM",
    dateLabel: "Des 2026",
    description: "Slot arsip foto resmi & candid seluruh personel Jaya Abinaya berjaket almamater.",
    spanClass: "md:col-span-1 md:row-span-1",
    tone: "gold",
    imageUrl: null,
  },
  {
    id: "arc-03",
    code: "ARC-03",
    title: "Workshop Website Perangkat Desa",
    category: "Proker",
    dateLabel: "Jan 2027",
    description: "Pendampingan teknis pengelolaan konten berita dan layanan informasi digital desa.",
    spanClass: "md:col-span-1 md:row-span-1",
    tone: "moss",
    imageUrl: null,
  },
  {
    id: "arc-04",
    code: "ARC-04",
    title: "Gotong Royong Pemilahan Sampah",
    category: "Warga",
    dateLabel: "Jan 2027",
    description: "Kerja bakti lingkungan bersama warga dan penyediaan titik pilah sampah desa.",
    spanClass: "md:col-span-1 md:row-span-2",
    tone: "cream-ink",
    imageUrl: null,
  },
  {
    id: "arc-05",
    code: "ARC-05",
    title: "Silaturahmi & Mengajar TPQ Sore",
    category: "Warga",
    dateLabel: "Des 2026 — Feb 2027",
    description: "Agenda rutin sore hari mendampingi santri TPQ/Madin dan kegiatan keagamaan musala.",
    spanClass: "md:col-span-2 md:row-span-1",
    tone: "moss",
    imageUrl: null,
  },
  {
    id: "arc-06",
    code: "ARC-06",
    title: "Malam Keakraban & Penutupan KKM",
    category: "Kebersamaan",
    dateLabel: "04 Feb 2027",
    description: "Momen perpisahan hangat bersama masyarakat Desa Gadungan dan penyerahan laporan akhir.",
    spanClass: "md:col-span-1 md:row-span-1",
    tone: "gold",
    imageUrl: null,
  },
  {
    id: "arc-07",
    code: "ARC-07",
    title: "Katalog Digital UMKM Gadungan",
    category: "Proker",
    dateLabel: "Jan 2027",
    description: "Sesi foto produk lokal dan penataan titik lokasi usaha warga secara digital.",
    spanClass: "md:col-span-1 md:row-span-1",
    tone: "forest",
    imageUrl: null,
  },
];
