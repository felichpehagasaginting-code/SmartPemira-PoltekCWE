// ============================================================
// KONSTANTA ELEKSI — Smart Pemira Poltek CWE
// Referensi: DESIGN.md Bab 4 (Multi-Ballot Color Coding), PRD.md Bab 7
// ============================================================

export type ElectionCategory = "PRESMA" | "DPM" | "HIMA";

export const CATEGORY_LABEL: Record<ElectionCategory, string> = {
  PRESMA: "BEM — Presma & Wapresma",
  DPM: "Pimpinan DPM",
  HIMA: "Ketua Hima Prodi",
};

export const CATEGORY_SHORT: Record<ElectionCategory, string> = {
  PRESMA: "PRESMA",
  DPM: "DPM",
  HIMA: "HIMA",
};

/** Identitas warna surat suara tingkat institusi (DESIGN.md 4.1) */
export const BALLOT_CATEGORY_COLORS = {
  PRESMA: {
    name: "Palm Leaf",
    primary: "#3A5236",
    tint: "#E6ECE3",
    textOnBadge: "#FBF7F0",
  },
  DPM: {
    name: "Field Olive",
    primary: "#22301F",
    tint: "#E4E8DF",
    textOnBadge: "#F6F1E6",
  },
} as const;

/** Warna & label SUARA KOSONG — opsi sah di posisi TERAKHIR setiap surat suara.
 *  Pemilih yang tidak mendukung paslon manapun memilih ini; terhitung sebagai
 *  suara sah (masuk total suara sah) namun tidak mungkin menjadi pemenang. */
export const EMPTY_BOX_COLOR = {
  name: "Warm Charcoal",
  primary: "#4A433C",
  tint: "#ECE7DD",
} as const;

export const SUARA_KOSONG_LABEL = "Suara Kosong";

/** TTL Token Bilik Suara (FR-04.3) */
export const TOKEN_TTL_MINUTES = 10;

/** Ambang batas kemenangan calon tunggal (UUD IKM Pasal 9 ayat 3) */
export const SINGLE_CANDIDATE_THRESHOLD = 50;

/** Alfabet token tanpa karakter ambigu 0/O/1/I (PROMPT.md Bab 4) */
export const TOKEN_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const TOKEN_LENGTH = 6;

export const APP_CONSTANTS = {
  institute: "Ikatan Keluarga Mahasiswa Poltek CWE",
  appName: "Smart Pemira",
  brandEcosystem: "Parlemen Chronicles",
  legalBasis: "Ketetapan DPM No. 005/DPM-CWE/KEP/VII/2024",
  chroniclesUrl:
    process.env.NEXT_PUBLIC_CHRONICLES_URL || "https://chronicles.dpmcwe.workers.dev",
};
