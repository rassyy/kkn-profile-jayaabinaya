export type ProgramStatus = "direncanakan" | "berjalan" | "selesai";

export interface FlagshipProgram {
  id: string;
  number: string;
  title: string;
  category: string;
  /** Ubah status ke "direncanakan" | "berjalan" | "selesai" seiring progres KKM */
  status: ProgramStatus;
  weeks: number[];
  weeksLabel: string;
  summary: string;
  activities: string[];
  targetAudience: string;
  featured?: boolean;
}

export interface RoutineActivity {
  id: string;
  number: string;
  title: string;
  description: string;
  target: string;
  weeks: number[];
}

export const PROGRAM_STATUS_META: Record<
  ProgramStatus,
  { label: string; dotClass: string; textClass: string; pulse?: boolean }
> = {
  direncanakan: {
    label: "Direncanakan",
    dotClass: "bg-[#0A2416]/30",
    textClass: "text-[#0A2416]/50",
  },
  berjalan: {
    label: "Berjalan",
    dotClass: "bg-[#DF960A]",
    textClass: "text-[#B57505]",
    pulse: true,
  },
  selesai: {
    label: "Selesai",
    dotClass: "bg-[#0D4F2E]",
    textClass: "text-[#0D4F2E]",
  },
};

export const FLAGSHIP_PROGRAMS: FlagshipProgram[] = [
  {
    id: "digitalisasi-desa",
    number: "01",
    title: "Digitalisasi Informasi & Promosi Desa",
    category: "Teknologi & Media Desa",
    status: "berjalan",
    weeks: [1, 2, 3, 4, 5, 6],
    weeksLabel: "Mg 1 — Mg 6",
    summary:
      "Membangun website resmi dan ekosistem media sosial Desa Gadungan yang berkelanjutan, disertai pelatihan pengelolaan mandiri bagi perangkat desa.",
    activities: [
      "Pengembangan Website Resmi & media sosial Desa Gadungan",
      "Pelatihan dan pendampingan tata kelola informasi digital bagi perangkat desa",
      "Penyusunan dokumentasi publikasi & policy brief keberlanjutan",
    ],
    targetAudience: "Perangkat Desa & Masyarakat Umum Desa Gadungan",
    featured: true,
  },
  {
    id: "umkm-bumdes",
    number: "02",
    title: "Penguatan UMKM & BUMDes",
    category: "Ekonomi Lokal",
    status: "direncanakan",
    weeks: [1, 2],
    weeksLabel: "Mg 1 — Mg 2",
    summary:
      "Pemetaan kebutuhan usaha lokal, penataan titik lokasi digital, pemasaran produk UMKM, dan rekomendasi pengembangan BUMDes Gadungan.",
    activities: [
      "Pemetaan awal kebutuhan pelaku UMKM & pengelola BUMDes",
      "Pendampingan pemasaran digital & katalog produk lokal",
      "Penataan informasi lokasi usaha (Google Maps) & rekomendasi pengelolaan",
    ],
    targetAudience: "Pelaku UMKM, Pengelola BUMDes, & Wirausaha Warga",
  },
  {
    id: "kesehatan-masyarakat",
    number: "03",
    title: "Pendampingan Kesehatan Masyarakat",
    category: "Kesehatan & Preventif",
    status: "direncanakan",
    weeks: [2, 4],
    weeksLabel: "Mg 2 & Mg 4",
    summary:
      "Kolaborasi langsung bersama kader kesehatan desa dalam pelaksanaan Posyandu serta senam warga sebagai gerakan hidup sehat promotif-preventif.",
    activities: [
      "Pendampingan pelaksanaan dan dokumentasi Posyandu balita & lansia",
      "Pelaksanaan senam sehat bersama masyarakat Desa Gadungan",
    ],
    targetAudience: "Balita, Ibu & Lansia, Kader Posyandu, Masyarakat Umum",
  },
  {
    id: "edukasi-anak",
    number: "04",
    title: "Edukasi Anak: Literasi Digital & Anti-Bullying",
    category: "Pendidikan & Perlindungan Anak",
    status: "direncanakan",
    weeks: [2, 3],
    weeksLabel: "Mg 2 — Mg 3",
    summary:
      "Membekali siswa sekolah dasar dengan kesadaran keamanan internet, etika bermedia, pencegahan perundungan, serta keberanian melapor ke pihak tepat.",
    activities: [
      "Edukasi keamanan digital dan etika berinternet sejak dini",
      "Sosialisasi interaktif pencegahan perundungan (anti-bullying)",
      "Simulasi mekanisme meminta bantuan saat mengalami atau melihat bullying",
    ],
    targetAudience: "Siswa Sekolah Dasar, Guru, & Warga Sekolah",
  },
  {
    id: "pengelolaan-sampah",
    number: "05",
    title: "Pengelolaan Sampah Berbasis Masyarakat",
    category: "Lingkungan & Kebersihan",
    status: "direncanakan",
    weeks: [3, 4],
    weeksLabel: "Mg 3 — Mg 4",
    summary:
      "Mendorong kebiasaan pemilahan sampah dari rumah tangga, gotong royong kebersihan lingkungan, hingga penyusunan alur sederhana pengelolaan sampah desa.",
    activities: [
      "Edukasi pemilahan sampah organik & anorganik berbasis warga",
      "Gotong royong kebersihan titik lingkungan & penyediaan sarana",
      "Rekomendasi alur penanganan & pembagian peran pengelola sampah",
    ],
    targetAudience: "Seluruh Masyarakat & Perangkat Desa Gadungan",
  },
  {
    id: "keselamatan-jalan",
    number: "06",
    title: "Peningkatan Keselamatan Jalan Desa",
    category: "Infrastruktur & Keselamatan",
    status: "direncanakan",
    weeks: [4],
    weeksLabel: "Mg 4",
    summary:
      "Identifikasi titik jalan desa yang minim pencahayaan atau rawan tikungan serta pemasangan reflektor guna meningkatkan kewaspadaan pengguna jalan.",
    activities: [
      "Pemetaan titik prioritas rawan minim cahaya di jalan desa",
      "Pemasangan reflektor keselamatan sesuai kondisi lapangan",
      "Dokumentasi pemetaan titik keselamatan untuk perangkat desa",
    ],
    targetAudience: "Pengendara, Pejalan Kaki, & Pengguna Jalan Desa",
  },
];

export const ROUTINE_ACTIVITIES: RoutineActivity[] = [
  {
    id: "sholat-berjamaah",
    number: "R1",
    title: "Sholat Berjamaah 5 Waktu",
    description:
      "Menghidupkan masjid dan musala sekitar posko sebagai ruang silaturahmi harian bersama warga.",
    target: "Jamaah Masjid & Musala",
    weeks: [1, 2, 3, 4, 5, 6],
  },
  {
    id: "mengajar-tpq",
    number: "R2",
    title: "Mengajar TPQ, Madin, & Majelis Taklim",
    description:
      "Mendampingi pembelajaran Al-Qur'an, doa harian, dan praktik ibadah anak-anak Desa Gadungan.",
    target: "Santri TPQ / Madin",
    weeks: [1, 2, 3, 4, 5, 6],
  },
  {
    id: "kegiatan-keagamaan",
    number: "R3",
    title: "Kegiatan Keagamaan Masyarakat",
    description:
      "Hadir dan berpartisipasi aktif dalam tahlil, istighosah, dan khotmil Qur'an masyarakat setempat.",
    target: "Tokoh Agama & Warga",
    weeks: [1, 2, 3, 4, 5, 6],
  },
  {
    id: "silaturahmi",
    number: "R4",
    title: "Silaturahmi Key-People & Tetangga",
    description:
      "Membangun kedekatan dengan perangkat desa, kader, dan tetangga lewat prinsip salam, senyum, sapa.",
    target: "Perangkat Desa & Warga",
    weeks: [1, 2, 3, 4, 5, 6],
  },
];

export const WEEKLY_PHASES = [
  { week: 1, label: "Mg 01", dates: "28 Des – 03 Jan", focus: "Penerjunan, Pemetaan UMKM & Web" },
  { week: 2, label: "Mg 02", dates: "04 Jan – 10 Jan", focus: "UMKM, Posyandu & Literasi SD" },
  { week: 3, label: "Mg 03", dates: "11 Jan – 17 Jan", focus: "Anti-Bullying & Pemilahan Sampah" },
  { week: 4, label: "Mg 04", dates: "18 Jan – 24 Jan", focus: "Reflektor Jalan, Senam & Sampah" },
  { week: 5, label: "Mg 05", dates: "25 Jan – 31 Jan", focus: "Serah Terima Web & Evaluasi" },
  { week: 6, label: "Mg 06", dates: "01 Feb – 04 Feb", focus: "Policy Brief, Laporan & Pamitan" },
] as const;
