export const SITE_INFO = {
  groupName: "Jaya Abinaya",
  programLabel: "KKM Mandiri Integrasi",
  institution: "Universitas Islam Negeri Maulana Malik Ibrahim Malang",
  institutionShort: "LP2M UIN Malang",
  village: "Desa Gadungan",
  subdistrict: "Kecamatan Wates",
  regency: "Kabupaten Kediri",
  province: "Jawa Timur",
  address: "Jl. Asri No. 01, Desa Gadungan, Kec. Wates, Kab. Kediri 64174",
  coordinates: "7°54'55.8\"S · 112°06'51.0\"E",
  location: {
    lat: -7.9155073,
    lng: 112.1141797,
    label: "Balai Desa Gadungan",
    distanceFromCampus: "~58 km dari UIN Malang",
    googleMapsUrl:
      "https://www.google.com/maps/search/?api=1&query=-7.9155073,112.1141797",
    googleEarthUrl:
      "https://earth.google.com/web/@-7.9155073,112.1141797,220a,950d,35y,0h,45t,0r",
  },
  periodLabel: "28 Des 2026 — 04 Feb 2027",
  startDateISO: "2026-12-28T08:00:00+07:00",
  endDateISO: "2027-02-04T17:00:00+07:00",
  totalWeeks: 6,
  dpl: {
    name: "Tri Mukti Lestari, M.Kom",
    nip: "199111082020122005",
    role: "Dosen Pembimbing Lapangan (DPL)",
  },
  social: {
    handle: "@kkm.jayaabinaya",
    instagramUrl: "https://instagram.com/kkm.jayaabinaya",
    tiktokUrl: "https://tiktok.com/@kkm.jayaabinaya",
    email: "kkmjayaabinaya@gmail.com",
  },
  villageWebsiteSlot: {
    status: "IN DEVELOPMENT" as const,
    plannedDomain: "desagadungan.id",
    url: null as string | null, // Isi URL live Website Desa Gadungan ketika sudah deploy
  },
  etymology: {
    tagline:
      "Semangat pengabdian mahasiswa yang membawa langkah terpuji demi kebermanfaatan dan kejayaan masyarakat Desa Gadungan.",
    kediriRoot:
      "Terinspirasi dari Prabu Sri Jayabaya — simbol puncak kejayaan dan visi jauh ke depan tanah Kediri.",
    sanskritJaya: "Kemenangan, kejayaan, dan keberhasilan bersama.",
    sanskritAbinaya: "Terpuji, penuh semangat, dan berdaya kreasi tinggi.",
    villageSummary:
      "Desa Gadungan merupakan salah satu desa di Kecamatan Wates, Kabupaten Kediri, yang kaya akan potensi pertanian serta ruang pengembangan ekonomi lokal, literasi, dan informasi digital bersama masyarakat.",
  },
} as const;

export interface LogoLayerPhilosophy {
  id: "gunung" | "padi" | "tangan" | "lingkaran";
  index: string;
  title: string;
  subtitle: string;
  colorLabel: string;
  colorHex: string;
  imageSrc: string;
  description: string;
  fieldNote: string;
  calloutPosition: { x: number; y: number };
}

export const LOGO_PHILOSOPHY: LogoLayerPhilosophy[] = [
  {
    id: "gunung",
    index: "01",
    title: "Pegunungan",
    subtitle: "Bentang Alam & Harapan Bertumbuh",
    colorLabel: "Deep Forest Green",
    colorHex: "#0D4F2E",
    imageSrc: "/images/logo/gunung.png",
    description:
      "Menggambarkan keindahan alam Desa Gadungan di lanskap Kediri serta harapan dan semangat yang terus mendaki untuk berkembang menjadi lebih baik.",
    fieldNote: "Siluet lereng, aliran kehidupan, dan matahari pencerahan.",
    calloutPosition: { x: 64, y: 38 },
  },
  {
    id: "padi",
    index: "02",
    title: "Padi",
    subtitle: "Pertanian & Kesejahteraan Bersama",
    colorLabel: "Golden Harvest",
    colorHex: "#E09A0B",
    imageSrc: "/images/logo/padi.png",
    description:
      "Melambangkan kehidupan masyarakat pedesaan yang dekat dengan pertanian, sekaligus doa akan hasil yang melimpah, kemandirian, dan kesejahteraan bersama.",
    fieldNote: "Ilmu padi — semakin berisi, semakin membumi di tengah warga.",
    calloutPosition: { x: 24, y: 42 },
  },
  {
    id: "tangan",
    index: "03",
    title: "Tangan",
    subtitle: "Kepedulian & Gotong Royong",
    colorLabel: "Golden Harvest",
    colorHex: "#E09A0B",
    imageSrc: "/images/logo/tangan.png",
    description:
      "Menggambarkan kepedulian yang tulus dan semangat gotong royong antar mahasiswa dan masyarakat dalam merawat serta membangun Desa Gadungan.",
    fieldNote: "Menopang dari bawah — hadir sebagai mitra, bukan sekadar tamu.",
    calloutPosition: { x: 56, y: 82 },
  },
  {
    id: "lingkaran",
    index: "04",
    title: "Setengah Lingkaran",
    subtitle: "Perlindungan & Kebersamaan",
    colorLabel: "Deep Forest Green",
    colorHex: "#0D4F2E",
    imageSrc: "/images/logo/setengah-lingkaran.png",
    description:
      "Melambangkan perlindungan, harmoni, dan kebersamaan yang menaungi seluruh unsur dalam logo—terbuka sebagai tanda bahwa dampak baik akan terus berlanjut.",
    fieldNote: "Naungan utuh yang menyatukan 15 langkah dalam satu tujuan.",
    calloutPosition: { x: 50, y: 12 },
  },
];
