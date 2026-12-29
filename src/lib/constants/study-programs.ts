// ============================================================
// PRODI COLOR-CODING & METADATA — Smart Pemira
// Referensi: DESIGN.md Bab 4.2 (Server-Side Filtered Hima colors)
// Keputusan diskusi 2026-10-20: 5 prodi resmi — TPTP mewarisi aksen
// Terracotta dari BKS (domain perkebunan yang sama), BD warna baru.
// ============================================================

export interface ProdiMeta {
  id: string;
  name: string;
  himaName: string;
  colorName: string;
  colorPrimary: string;
  colorTint: string;
}

export const STUDY_PROGRAMS: ProdiMeta[] = [
  {
    id: "TPTP",
    name: "Teknologi Produksi Tanaman Perkebunan",
    himaName: "Hima Teknologi Produksi Tanaman Perkebunan",
    colorName: "Spiced Terracotta",
    colorPrimary: "#A8341F",
    colorTint: "#F7E7E2",
  },
  {
    id: "TPHP",
    name: "Teknologi Pengolahan Hasil Perkebunan",
    himaName: "Hima Teknologi Pengolahan Hasil Perkebunan",
    colorName: "Harvest Ochre",
    colorPrimary: "#8C5A1B",
    colorTint: "#F6ECDD",
  },
  {
    id: "MANLOG",
    name: "Manajemen Logistik Perkebunan",
    himaName: "Hima Manajemen Logistik Perkebunan",
    colorName: "Deep Slate Blue",
    colorPrimary: "#2E4A6B",
    colorTint: "#E5EBF2",
  },
  {
    id: "BD",
    name: "Bisnis Digital",
    himaName: "Hima Bisnis Digital",
    colorName: "Pine Teal",
    colorPrimary: "#245550",
    colorTint: "#E3ECEA",
  },
  {
    id: "TRPL",
    name: "Teknologi Rekayasa Perangkat Lunak",
    himaName: "Hima Teknologi Rekayasa Perangkat Lunak",
    colorName: "Botanical Plum",
    colorPrimary: "#5D3A6A",
    colorTint: "#EFE9F2",
  },
];

export function getProdiMeta(id: string): ProdiMeta | undefined {
  return STUDY_PROGRAMS.find((p) => p.id === id);
}
