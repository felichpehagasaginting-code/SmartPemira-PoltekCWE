// ============================================================
// TANDA TANGAN ED25519 BERITA ACARA (Rekomendasi #2)
// Masalah yang dijawab: SHA-256 kanonikal hanya membuktikan integritas
// (dokumen ≠ dimodifikasi), TIDAK membuktikan PENGARANG — siapa pun bisa
// membuat hash dokumen palsunya sendiri. Ed25519 = kriptografi kunci publik:
//  - Kunci PRIVAT dipakai sistem untuk menandatangani BA (Pleno Unlock & Segel)
//  - Kunci PUBLIK dipublikasikan → SIAPA PUN memverifikasi tanpa rahasia
// Kanonikal memuat 5 head rantai prodi + rekap latest-wins → pemalsuan hasil
// sedikit pun membatalkan tanda tangan.
// Kunci disimpan di <root>/keys/ba-signing-key.json (dibuat otomatis saat
// pertama dipakai); rotasi via `bun scripts/ba-keygen.ts`.
// Produksi: kunci ephemeral DITOLAK (fail-closed) — setel PEMIRA_BA_PRIVATE_KEY_PEM
// agar tanda tangan BA tetap bisa diverifikasi setelah restart/redeploy.
// ============================================================
import { createHash, generateKeyPairSync, createPrivateKey, createPublicKey, sign, verify } from "crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";

const PROJECT_ROOT = process.cwd().includes("/.next")
  ? path.resolve(process.cwd(), "..", "..")
  : process.cwd();
export const KEYS_DIR = path.join(PROJECT_ROOT, "keys");
const KEY_FILE = path.join(KEYS_DIR, "ba-signing-key.json");

export interface BaKeyPair {
  kid: string; // key id = SHA-256 kunci publik (8 hex pertama) — untuk rotasi
  publicPem: string;
  privatePem: string;
  createdAt: string;
  source?: "env" | "file" | "ephemeral";
}

function normalizePem(raw: string): string {
  return raw.replace(/\\n/g, "\n").trim();
}

function loadOrCreateKeyPair(): BaKeyPair {
  // 1. Prioritas Produksi Serverless: baca dari Environment Variables
  const envPriv = process.env.PEMIRA_BA_PRIVATE_KEY_PEM;
  const envPub = process.env.PEMIRA_BA_PUBLIC_KEY_PEM;
  if (envPriv && envPriv.includes("PRIVATE KEY")) {
    const privatePem = normalizePem(envPriv);
    const publicPem =
      envPub && envPub.includes("PUBLIC KEY")
        ? normalizePem(envPub)
        : createPublicKey(createPrivateKey(privatePem))
            .export({ type: "spki", format: "pem" })
            .toString();
    return {
      kid: createHash("sha256").update(publicPem).digest("hex").slice(0, 8),
      publicPem,
      privatePem,
      createdAt: process.env.PEMIRA_BA_KEY_CREATED_AT ?? new Date().toISOString(),
      source: "env",
    };
  }

  // 2. Mode Lokal / LAN Offline: baca dari file keys/ba-signing-key.json
  if (existsSync(KEY_FILE)) {
    let parsed: BaKeyPair | null = null;
    try {
      const candidate = JSON.parse(readFileSync(KEY_FILE, "utf8")) as BaKeyPair;
      if (candidate?.privatePem && candidate?.publicPem) parsed = candidate;
    } catch {
      parsed = null;
    }
    if (parsed) return { ...parsed, source: "file" };
    // Kunci korup di produksi TIDAK boleh diganti diam-diam: rotasi kunci
    // membatalkan verifikasi seluruh BA yang sudah ditandatangani.
    if (process.env.NODE_ENV === "production") throw new Error("BA_SIGNING_KEY_CORRUPT");
  }

  // 3. Buat pasangan kunci baru; tangani EROFS di filesystem read-only serverless
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const pair: BaKeyPair = {
    kid: "",
    publicPem: publicKey.export({ type: "spki", format: "pem" }).toString(),
    privatePem: privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
    createdAt: new Date().toISOString(),
    source: "file",
  };
  pair.kid = createHash("sha256").update(pair.publicPem).digest("hex").slice(0, 8);
  try {
    mkdirSync(KEYS_DIR, { recursive: true });
    writeFileSync(KEY_FILE, JSON.stringify(pair, null, 2), { mode: 0o600 });
  } catch {
    if (process.env.NODE_ENV === "production") {
      // Fail-closed: kunci ephemeral tidak bisa memverifikasi BA setelah restart
      // atau di instance lain. Produksi wajib menyetel PEMIRA_BA_PRIVATE_KEY_PEM.
      throw new Error("BA_SIGNING_KEY_UNAVAILABLE");
    }
    pair.source = "ephemeral";
    console.warn("[ba-signing] Filesystem read-only — memakai kunci ephemeral (mode non-produksi).");
  }
  return pair;
}

const g = globalThis as unknown as { __pemiraBaKeyPair?: BaKeyPair };

/** Reset cache kunci (dipakai pada unit test atau rotasi runtime). */
export function resetBaKeyPairCache(): void {
  g.__pemiraBaKeyPair = undefined;
}

/** Sumber kunci aktif: env (serverless), file (lokal), atau ephemeral. */
export function getBaKeySource(): "env" | "file" | "ephemeral" {
  return getBaKeyPair().source ?? "file";
}

/** KeyPair BA (cached per proses; file dibuat otomatis saat pertama kali). */
export function getBaKeyPair(): BaKeyPair {
  return (g.__pemiraBaKeyPair ??= loadOrCreateKeyPair());
}

/** Kunci publik untuk publikasi (papan pengumuman / situs / dokumen BA). */
export function getBaPublicKeyPem(): string {
  return getBaKeyPair().publicPem;
}

/** Tanda tangani kanonikal BA → base64. */
export function signBaCanonical(canonical: string): string {
  const privateKey = createPrivateKey(getBaKeyPair().privatePem);
  return sign(null, Buffer.from(canonical, "utf8"), privateKey).toString("base64");
}

/** Verifikasi tanda tangan Ed25519 atas kanonikal — TANPA rahasia apa pun. */
export function verifyBaSignature(canonical: string, signatureB64: string, publicPemOverride?: string): boolean {
  try {
    const pem = publicPemOverride ?? getBaKeyPair().publicPem;
    const publicKey = createPublicKey(pem);
    return verify(null, Buffer.from(canonical, "utf8"), publicKey, Buffer.from(signatureB64, "base64"));
  } catch {
    return false;
  }
}
