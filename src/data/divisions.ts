export type DivisionId = "bph" | "pdd" | "acara" | "humas" | "logistik";

export interface Division {
  id: DivisionId;
  code: string;
  name: string;
  fullName: string;
  count: number;
  accentHex: string;
  ribbonBg: string;
  ribbonText: string;
  motto: string;
  description: string;
  responsibilities: string[];
}

export const DIVISIONS: Division[] = [
  {
    id: "bph",
    code: "BPH",
    name: "BPH",
    fullName: "Badan Pengurus Harian",
    count: 3,
    accentHex: "#0D4F2E",
    ribbonBg: "bg-[#0D4F2E]",
    ribbonText: "text-[#F4EFE1]",
    motto: "Menjaga arah, ritme, dan akuntabilitas 39 hari pengabdian.",
    description:
      "Pengendali koordinasi lintas divisi, tata persuratan resmi, manajemen anggaran kelompok, serta jembatan komunikasi utama bersama DPL dan Pemerintah Desa Gadungan.",
    responsibilities: [
      "Koordinasi strategis kelompok & LP2M UIN Malang",
      "Administrasi proposal, surat izin, & laporan akhir",
      "Transparansi kas dan tata kelola operasional posko",
    ],
  },
  {
    id: "pdd",
    code: "PDD",
    name: "PDD",
    fullName: "Publikasi, Dekorasi & Dokumentasi",
    count: 3,
    accentHex: "#C78306",
    ribbonBg: "bg-[#C78306]",
    ribbonText: "text-[#072315]",
    motto: "Merekam jejak, merancang visual, dan mendigitalisasi wajah desa.",
    description:
      "Arsitek identitas visual Jaya Abinaya, pengelolaan media sosial @kkm.jayaabinaya, dokumentasi foto-video lapangan, hingga pengembangan platform digital desa.",
    responsibilities: [
      "Branding visual, feeds, & arsip dokumentasi lapangan",
      "Pengembangan media informasi & Website Desa Gadungan",
      "Publikasi konten edukatif & profil UMKM lokal",
    ],
  },
  {
    id: "acara",
    code: "ACR",
    name: "Acara",
    fullName: "Divisi Acara & Program",
    count: 4,
    accentHex: "#145C39",
    ribbonBg: "bg-[#145C39]",
    ribbonText: "text-[#F4EFE1]",
    motto: "Meramu ide proposal menjadi ruang belajar dan kebersamaan nyata.",
    description:
      "Perancang konsep teknis dan rundown seluruh program kerja—mulai dari literasi digital & anti-bullying di sekolah, senam warga, hingga rangkaian kegiatan rutin keagamaan.",
    responsibilities: [
      "Penyusunan modul edukasi anak & agenda proker mingguan",
      "Eksekusi teknis Posyandu, senam warga, & sosialisasi",
      "Koordinasi jadwal mengajar TPQ/Madin dan agenda desa",
    ],
  },
  {
    id: "humas",
    code: "HMS",
    name: "Humas",
    fullName: "Hubungan Masyarakat",
    count: 3,
    accentHex: "#8C5808",
    ribbonBg: "bg-[#8C5808]",
    ribbonText: "text-[#F4EFE1]",
    motto: "Salam, senyum, sapa—menjalin silaturahmi dari pintu ke pintu.",
    description:
      "Garda terdepan diplomasi warga: memetakan pelaku UMKM dan BUMDes, menjalin relasi dengan perangkat desa, tokoh agama, kader posyandu, sekolah, hingga tetangga posko.",
    responsibilities: [
      "Silaturahmi rutin ke perangkat desa & tokoh masyarakat",
      "Pemetaan lapangan pelaku UMKM, BUMDes, & pihak sekolah",
      "Komunikasi eksternal & jejaring kolaborasi lokal",
    ],
  },
  {
    id: "logistik",
    code: "LOG",
    name: "Logistik",
    fullName: "Perlengkapan & Logistik",
    count: 2,
    accentHex: "#1D3B2B",
    ribbonBg: "bg-[#1D3B2B]",
    ribbonText: "text-[#F2B93B]",
    motto: "Senyap di balik layar, memastikan setiap titik lapangan siap tempur.",
    description:
      "Penanggung jawab pengadaan sarana lapangan, survei titik pemasangan reflektor keselamatan jalan, kelengkapan gotong royong kebersihan, serta dukungan logistik posko.",
    responsibilities: [
      "Survei titik & pemasangan reflektor keselamatan jalan desa",
      "Pengadaan sarana pemilahan sampah & perlengkapan proker",
      "Manajemen inventaris dan mobilitas harian tim",
    ],
  },
];
