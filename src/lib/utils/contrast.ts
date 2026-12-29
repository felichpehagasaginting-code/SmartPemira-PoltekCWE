// ============================================================
// KONTRAS WARNA (WCAG 2.1 — NFR-04.1)
// Aksen kandidat/prodi dipilih admin dan datang dari DB, jadi warna teks
// di atasnya tidak boleh diasumsikan putih: sebagian aksen (ochre, terracotta)
// gagal 4.5:1 dengan teks putih. Helper ini memilih pasangan teks/latar yang
// lolos AA tanpa mengubah identitas warna aksen yang terlihat.
// ============================================================

const WHITE = "#FFFFFF";
const INK = "#141E19";
const MIN_RATIO = 4.5;

export interface TextOnColor {
  /** Warna teks yang lolos AA di atas `surface`. */
  text: string;
  /** Latar aman: warna asli bila sudah lolos, atau versi yang digelapkan sedikit. */
  surface: string;
}

function parseHex(hex: string): [number, number, number] | null {
  const raw = hex.trim().replace("#", "");
  const full = raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function toHex([r, g, b]: [number, number, number]): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${[r, g, b].map((v) => clamp(v).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

export function relativeLuminance(hex: string): number {
  const rgb = parseHex(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/**
 * Pasangan teks/latar yang aman untuk chip, badge nomor, dan banner beraksen.
 * Urutan: putih → ink → gelapkan aksen bertahap sampai putih lolos 4.5:1.
 */
export function textOn(hex: string): TextOnColor {
  const rgb = parseHex(hex);
  if (!rgb) return { text: INK, surface: WHITE };

  if (contrastRatio(WHITE, hex) >= MIN_RATIO) return { text: WHITE, surface: hex.toUpperCase() };
  if (contrastRatio(INK, hex) >= MIN_RATIO) return { text: INK, surface: hex.toUpperCase() };

  for (let factor = 0.96; factor >= 0.5; factor -= 0.04) {
    const darker = toHex([rgb[0] * factor, rgb[1] * factor, rgb[2] * factor]);
    if (contrastRatio(WHITE, darker) >= MIN_RATIO) return { text: WHITE, surface: darker };
  }
  return { text: WHITE, surface: INK };
}
