import type { DivisionId } from "./divisions";

export interface TeamMember {
  id: string;
  serialCode: string;
  name: string;
  shortName: string;
  initials: string;
  nim: string;
  programStudi: string;
  divisionId: DivisionId;
  role: string;
  isLead?: boolean;
  quote: string;
  candidCaption: string;
  focusTag: string;
  instagram?: string;
  /**
   * Isi path foto saat sudah take shoot, misal: "/images/team/bagus-formal.jpg"
   * Selama bernilai null, kartu otomatis menampilkan placeholder monogram clean.
   */
  photoFormal: string | null;
  photoCandid: string | null;
}

/**
 * DATA ANGGOTA RESMI KKM JAYA ABINAYA (15 MAHASISWA — DESA GADUNGAN 2026)
 * BPH (3): Bagus, Nadia, Zentica
 * PDD (3): Vanya (Koor), Rasya, Arum
 * Acara (4): Ghazy (Koor), Selfiana, Mutiara, Luthfi
 * Humas (3): Rizqullah (Koor), Hanif, Naila
 * Logistik (2): Ramanda (Koor), Bella
 */
export const TEAM_MEMBERS: TeamMember[] = [
  // ===================== BPH (3 ANGGOTA) =====================
  {
    id: "bagus-kurniawan",
    serialCode: "JA26 // BPH-01",
    name: "Muhammad Bagus Kurniawan",
    shortName: "Bagus",
    initials: "BK",
    nim: "240605110100",
    programStudi: "Teknik Informatika",
    divisionId: "bph",
    role: "Ketua Kelompok",
    isLead: true,
    quote:
      "Pengabdian terbaik lahir saat kita mendengar warga lebih dulu sebelum merancang solusi.",
    candidCaption: "Mode rapat dadakan tengah malam sambil ngopi di posko.",
    focusTag: "Koordinator Umum",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },
  {
    id: "nadia-tria",
    serialCode: "JA26 // BPH-02",
    name: "Nadia Tria Almuqoffa",
    shortName: "Nadia",
    initials: "NT",
    nim: "240605110136",
    programStudi: "Teknik Informatika",
    divisionId: "bph",
    role: "Sekretaris Kelompok",
    isLead: true,
    quote:
      "Setiap arsip yang rapi hari ini adalah cerita utuh yang bisa dikenang bertahun-tahun nanti.",
    candidCaption: "Penjaga stempel, notulensi, dan pengingat deadline laporan.",
    focusTag: "Administrasi & Arsip",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },
  {
    id: "zentica-putri",
    serialCode: "JA26 // BPH-03",
    name: "Zentica Putri Destani",
    shortName: "Zentica",
    initials: "ZP",
    nim: "240605110015",
    programStudi: "Teknik Informatika",
    divisionId: "bph",
    role: "Bendahara Kelompok",
    isLead: true,
    quote:
      "Transparansi kecil di dalam tim adalah fondasi kepercayaan besar di tengah masyarakat.",
    candidCaption: "Selalu sigap dengan buku kas & nota belanja pasar pagi.",
    focusTag: "Keuangan & RAB",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },

  // ===================== PDD (3 ANGGOTA) =====================
  {
    id: "vanya-nyssa",
    serialCode: "JA26 // PDD-01",
    name: "Vanya Nyssa Maulida",
    shortName: "Vanya",
    initials: "VN",
    nim: "240605110104",
    programStudi: "Teknik Informatika",
    divisionId: "pdd",
    role: "Koordinator PDD",
    isLead: true,
    quote:
      "Di balik setiap senyum warga, selalu ada momen tulus yang layak diabadikan.",
    candidCaption: "Kamera selalu ready bahkan pas yang lain belum siap pose.",
    focusTag: "Dokumentasi & Media",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },
  {
    id: "rasya-nabil",
    serialCode: "JA26 // PDD-02",
    name: "Muhammad Rasya Faiz Fajar Nabil",
    shortName: "Rasya",
    initials: "RN",
    nim: "240605110098",
    programStudi: "Teknik Informatika",
    divisionId: "pdd",
    role: "Anggota PDD",
    quote:
      "Teknologi baru benar-benar berarti ketika mampu mengangkat cerita dan potensi desa.",
    candidCaption: "Antara ngoding website desa dan ngejar golden hour sawah.",
    focusTag: "Web & Digitalisasi",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },
  {
    id: "arum-nayla",
    serialCode: "JA26 // PDD-03",
    name: "Arum Nayla Farhani",
    shortName: "Arum",
    initials: "AN",
    nim: "240605110005",
    programStudi: "Teknik Informatika",
    divisionId: "pdd",
    role: "Anggota PDD",
    quote:
      "Visual yang hangat membuat pesan pengabdian sampai lebih cepat ke hati siapa saja.",
    candidCaption: "Perfeksionis palet warna & penjaga estetika feeds kelompok.",
    focusTag: "Desain & Branding",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },

  // ===================== ACARA (4 ANGGOTA) =====================
  {
    id: "ghazy-praba",
    serialCode: "JA26 // ACR-01",
    name: "Ghazy Praba Aryasatya",
    shortName: "Ghazy",
    initials: "GP",
    nim: "240605110099",
    programStudi: "Teknik Informatika",
    divisionId: "acara",
    role: "Koordinator Acara",
    isLead: true,
    quote:
      "Rencana yang matang memberi ruang bagi kita untuk hadir sepenuhnya bersama warga.",
    candidCaption: "Pegang rundown di tangan kanan, mic dadakan di tangan kiri.",
    focusTag: "Konsep & Rundown",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },
  {
    id: "selfiana",
    serialCode: "JA26 // ACR-02",
    name: "Selfiana",
    shortName: "Selfi",
    initials: "SF",
    nim: "240605110004",
    programStudi: "Teknik Informatika",
    divisionId: "acara",
    role: "Anggota Acara",
    quote:
      "Anak-anak yang melek digital dan saling menghargai adalah masa depan terbaik desa.",
    candidCaption: "Favorit anak-anak SD & TPQ setiap sesi ice breaking.",
    focusTag: "Edukasi & Literasi",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },
  {
    id: "mutiara-putri",
    serialCode: "JA26 // ACR-03",
    name: "Mutiara Putri Faradilla",
    shortName: "Mutiara",
    initials: "MP",
    nim: "240605110113",
    programStudi: "Teknik Informatika",
    divisionId: "acara",
    role: "Anggota Acara",
    quote:
      "Kegembiraan kecil di senam pagi dan posyandu adalah energi yang menyatukan warga.",
    candidCaption: "Instruktur semangat dari posyandu sampai kerja bakti.",
    focusTag: "Kesehatan & Warga",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },
  {
    id: "luthfi-arya",
    serialCode: "JA26 // ACR-04",
    name: "Luthfi Arya Widyasmara",
    shortName: "Luthfi",
    initials: "LA",
    nim: "240607110043",
    programStudi: "Perpustakaan & Ilmu Informasi",
    divisionId: "acara",
    role: "Anggota Acara",
    quote:
      "Literasi bukan hanya soal membaca buku, tetapi membaca zaman dengan bijak.",
    candidCaption: "Kurator bahan ajar & pencerita andalan di ruang kelas.",
    focusTag: "Literasi & Kurasi",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },

  // ===================== HUMAS (3 ANGGOTA) =====================
  {
    id: "rizqullah-saputra",
    serialCode: "JA26 // HMS-01",
    name: "Muhammad Rizqullah Saputra",
    shortName: "Rizqullah",
    initials: "RS",
    nim: "240605110102",
    programStudi: "Teknik Informatika",
    divisionId: "humas",
    role: "Koordinator Humas",
    isLead: true,
    quote:
      "Silaturahmi yang hangat membuka pintu kolaborasi lebih luas dari surat resmi mana pun.",
    candidCaption: "Baru lima menit ketemu warga, udah akrab kayak tetangga lama.",
    focusTag: "Relasi & Perangkat Desa",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },
  {
    id: "hanif-yasir",
    serialCode: "JA26 // HMS-02",
    name: "R Muhammad Hanif Yasir Putra Susilandaru",
    shortName: "Hanif",
    initials: "HY",
    nim: "240605110123",
    programStudi: "Teknik Informatika",
    divisionId: "humas",
    role: "Anggota Humas",
    quote:
      "Mendata potensi lokal dengan teliti membantu UMKM menemukan panggung yang lebih luas.",
    candidCaption: "Catatan lapangan rapi, paling hafal titik UMKM & tokoh Gadungan.",
    focusTag: "Pemetaan UMKM",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },
  {
    id: "naila-choirunnisaki",
    serialCode: "JA26 // HMS-03",
    name: "Naila Choirunnisaki Wahidah",
    shortName: "Naila",
    initials: "NC",
    nim: "240607110016",
    programStudi: "Perpustakaan & Ilmu Informasi",
    divisionId: "humas",
    role: "Anggota Humas",
    quote:
      "Setiap obrolan sore di teras warga selalu menyimpan wawasan berharga tentang desa.",
    candidCaption: "Navigator lapangan & penghubung hangat bersama masyarakat.",
    focusTag: "Komunikasi Warga",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },

  // ===================== LOGISTIK (2 ANGGOTA) =====================
  {
    id: "ramanda-oktaviano",
    serialCode: "JA26 // LOG-01",
    name: "Ramanda Oktaviano Ahmad",
    shortName: "Ramanda",
    initials: "RO",
    nim: "240605110122",
    programStudi: "Teknik Informatika",
    divisionId: "logistik",
    role: "Koordinator Logistik",
    isLead: true,
    quote:
      "Kerja paling terasa dampaknya sering kali dimulai dari persiapan paling senyap di lapangan.",
    candidCaption: "Tim pasang reflektor jalan & penyelamat alat dadakan.",
    focusTag: "Sarana & Keselamatan",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },
  {
    id: "bella-aina",
    serialCode: "JA26 // LOG-02",
    name: "Bella Aina Nadira",
    shortName: "Bella",
    initials: "BA",
    nim: "240607110019",
    programStudi: "Perpustakaan & Ilmu Informasi",
    divisionId: "logistik",
    role: "Anggota Logistik",
    quote:
      "Gotong royong terasa ringan ketika setiap perlengkapan dan langkah sudah disiapkan dengan rapi.",
    candidCaption: "Si paling tanggap urusan inventaris, sarana proker, dan posko.",
    focusTag: "Inventaris & Operasional",
    instagram: "@kkm.jayaabinaya",
    photoFormal: null,
    photoCandid: null,
  },
];
