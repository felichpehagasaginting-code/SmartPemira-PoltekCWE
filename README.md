# Smart Pemira — E-Voting Zero-Knowledge Ballot
### Politeknik Kelapa Sawit Citra Widya Edukasi (Poltek CWE) · Ekosistem Parlemen Chronicles

[![Next.js](https://img.shields.io/badge/Next.js-16.1-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0-61dafb?logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma)](https://www.prisma.io/)
[![Turso](https://img.shields.io/badge/Turso-LibSQL-4FF8D2?logo=turso)](https://turso.tech/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://www.typescriptlang.org/)

- **Aplikasi Smart Pemira (live):** [smart-pemira-poltek-cwe.vercel.app](https://smart-pemira-poltek-cwe.vercel.app)
- **Bilik suara mahasiswa (BYOD):** [smart-pemira-poltek-cwe.vercel.app/pemilih](https://smart-pemira-poltek-cwe.vercel.app/pemilih)
- **Portal verifikasi publik:** [smart-pemira-poltek-cwe.vercel.app/verifikasi](https://smart-pemira-poltek-cwe.vercel.app/verifikasi) · [Cek struk](https://smart-pemira-poltek-cwe.vercel.app/cek-struk)
- **Terhubung dengan Portal DPM:** [chronicles.dpmcwe.workers.dev/pemira](https://chronicles.dpmcwe.workers.dev/pemira)

Platform e-voting berbasis web yang mengedepankan **privasi pemilih mutlak (Zero-Knowledge)**, **auditabilitas kriptografi waktu-nyata (SHA-256 Hash Chaining)**, re-vote model Estonia, serta identitas visual yang setema dan tersinkron dua arah dengan **Parlemen Chronicles**.

---

## Lima Hukum Arsitektur Sistem

Lima aturan arsitektur yang tidak dapat dilanggar (*non-negotiable invariants*):

1. **Hukum 1: Pemisahan Mutlak Identitas & Suara (Zero-Knowledge)**
   - Tidak ada relasi (*Foreign Key*) antara data pemilih (`Voter`/NIM) dengan surat suara (`BallotBox`) maupun token pemilihan (`VotingToken`).
2. **Hukum 2: Rantai Hash Audit Per TPS (SHA-256 Chaining)**
   - Setiap surat suara yang masuk disambungkan secara atomik ke rantai hash SHA-256 per TPS virtual prodi (`prevHash || id || category || candidateId || ts || salt`).
3. **Hukum 3: Perlakuan Calon Tunggal & Status Seri**
   - Mendukung calon tunggal berhadapan dengan opsi resmi **Suara Kosong**. Calon tunggal terpilih jika meraih suara **> 50%**. Jika ≤ 50%, sistem menetapkan `MANDAT_KEMBALI_KE_MUSYAWARAH_MAHASISWA` (Pasal 9 ayat 4 UUD IKM Poltek CWE).
4. **Hukum 4: Validasi Hak Suara Ketat (Server-Side Prodi Filter)**
   - Pemilih hanya melihat surat suara HIMA sesuai Program Studinya masing-masing; filter dilakukan di sisi server.
5. **Hukum 5: Kunci Rekapitulasi Pleno (Pleno Vault Lock)**
   - Hasil penghitungan suara terkunci (`HTTP 423 Locked`) selama pemungutan berlangsung. Rekapitulasi hanya terbuka setelah Ketua KPUM melakukan *Pleno Unlock* resmi.

---

## Tema & Identitas Visual (Selaras Parlemen Chronicles)

Smart Pemira memakai **gaya hibrida** yang berbagi token **Linen + Field + Poppy** dan 3 font *self-hosted* `.woff2` dari **Parlemen Chronicles**:

- **Palet inti:** Linen (`#F1EBE0`), Lembar (`#FBF7F0`), Garis (`#D7CEC0`), Tinta (`#1E1B18`), Redam (`#554E45`), Field (`#22301F`), Poppy grafis (`#D9472B`), Poppy teks/tombol (`#A8341F`, kontras AA ≥ 5.57:1), Lulus (`#2D6A4F`), Gagal (`#9B2C2C`).
- **Elevasi hibrida:** seluruh halaman login, publik, verifikasi, dan dashboard operator bergaya *flat editorial* (`1px` border, tanpa bayangan offset). Khusus **bilik suara `/pemilih`** tetap memakai kartu/tombol `border-[1.5px]` + `shadow-[2px_2px_0px_#1E1B18]` ringan agar mantap disentuh di ponsel.
- **Tipografi:** `Bricolage Grotesque` (`--font-display`, preload), `Plus Jakarta Sans` (`--font-sans`), `Playfair Display 600` (`--font-serif`, khusus lockup `Chronicles`). Token 6-karakter, kode struk 12-karakter, dan hash SHA-256 memakai *system monospace* `tabular-nums`.
- **Aksen botani ringan:** `<BotanicalSprig />` & `<ChroniclesBrandMark />` (inline SVG statis, 0 JS runtime).
- **Warna kategori surat suara botani *muted* (seluruhnya teruji WCAG AA ≥ 5.47:1):**

| Kategori | Palet | Primary | Tint |
| :-- | :-- | :-- | :-- |
| **DPM** | Field Olive | `#22301F` | `#E4E8DF` |
| **PRESMA (BEM)** | Palm Leaf | `#3A5236` | `#E6ECE3` |
| **HIMA TPTP** | Spiced Terracotta | `#A8341F` | `#F7E7E2` |
| **HIMA TPHP** | Harvest Ochre | `#8C5A1B` | `#F6ECDD` |
| **HIMA MANLOG** | Deep Slate Blue | `#2E4A6B` | `#E5EBF2` |
| **HIMA BD** | Pine Teal | `#245550` | `#E3ECEA` |
| **HIMA TRPL** | Botanical Plum | `#5D3A6A` | `#EFE9F2` |
| **Suara Kosong** | Warm Charcoal | `#4A433C` | `#ECE7DD` |

---

## Fitur Utama

- **Bilik Suara Online (`/pemilih`, 100% BYOD)** — alur DPM → BEM → HIMA + opsi *Suara Kosong*, pindai QR slip PPUR (`BarcodeDetector`), simpan draf otomatis di `localStorage` saat offline, mode latihan tanpa mencatat suara, re-vote model Estonia, dan tombol kunci suara final.
- **Verifikasi Publik (`/verifikasi`, `/cek-struk`, `/verify`)** — cek struk 12 karakter tanpa membuka isi pilihan, audit tanda tangan **Ed25519 Multi-Signature** Berita Acara Model C-KWE, serta fallback luring (`/offline`).
- **Pos Bantuan PPUR** — pencarian DPT (mendukung *TPS scoping* per operator), penerbitan token acak 6-karakter CSPRNG (bebas `0`/`O`/`1`/`I`), pencabutan & pemulihan hak pilih.
- **Dashboard KPUM** — monitoring partisipasi (*turnout*), impor DPT CSV anti-duplikasi, *Emergency Freeze*, *Pleno Unlock*, upload foto paslon *auto-crop portrait* 3:4 WebP (`sharp`), dan cetak Berita Acara Model C-KWE.
- **Monitor Panwaslu & Saksi** — tema terang *flat editorial* selaras seluruh aplikasi, feed audit log via SSE (*singleton snapshot hub*), verifikator rantai hash inkremental, penanganan sengketa, dan *Alert Center*.
- **Keamanan & Audit Hardening** — sesi HMAC-SHA256 `HttpOnly` + `Secure`, 2FA TOTP (RFC 6238), validasi Zod (`readJson`) di seluruh route API, `rate-limit` persisten (`RateLimitBucket` / opsional Upstash Redis), `/api/kiosk/*` dipensiunkan (`410 Gone`), serta helper kontras otomatis `textOn()`.
- **Integrasi Portal Parlemen Chronicles** — tautan kembali via `NEXT_PUBLIC_CHRONICLES_URL` (default `https://chronicles.dpmcwe.workers.dev`) dan `GET /api/public/portal` dengan header `Cache-Control: public, s-maxage=30, stale-while-revalidate=60` untuk konsumsi status live oleh `/pemira` di Portal Chronicles.

---

## Tech Stack & Arsitektur Database Dual-Mode

| Komponen | Teknologi | Keterangan |
| :-- | :-- | :-- |
| Framework | Next.js `16.1` (App Router, Turbopack) | SSR & API Route Handlers |
| Frontend | React `19` + TypeScript `5` + Tailwind CSS `v4` | Tema hibrida *Parlemen Chronicles* + Radix/shadcn |
| ORM & DB | Prisma `6` + SQLite lokal / Turso LibSQL | Dual-mode via [`src/lib/db.ts`](src/lib/db.ts) |
| Kriptografi | Node.js `crypto` bawaan | SHA-256, `scrypt`, Ed25519 (RFC 8032), AES-256-GCM, TOTP |
| Media & PDF | `sharp` + `pdf-lib` + `qrcode` | Sanitasi foto WebP & Berita Acara C-KWE |
| Pengujian | Vitest `5` | 10 test suite (**89 unit tests**) |

```mermaid
flowchart LR
    App["Next.js App (Smart Pemira)"] -->|Deteksi Environment| Resolver{"Ada TURSO_DATABASE_URL?"}
    Resolver -->|Tidak (Lokal)| SQLite["SQLite Lokal (db/custom.db)"]
    Resolver -->|Ya (Produksi/Vercel)| Turso["Turso LibSQL Cloud"]
    App -->|"GET /api/public/portal"| Chronicles["Parlemen Chronicles (/pemira)"]
```

---

## Menjalankan di Lokal & Verifikasi

```bash
npm install
npx prisma generate
npm run db:seed
npm run dev
```

Pengujian & build:

```bash
npx tsc --noEmit    # TypeScript strict check
npm run lint        # ESLint
npm test            # Unit test Vitest (10 file / 89 tes)
npm run build       # Production build Next.js
```

Panduan deployment produksi (**Vercel + Turso**) dan *checklist hardening* pra-hari-H tersedia di [`DEPLOYMENT.md`](DEPLOYMENT.md).

---

## Struktur Direktori

```text
├── prisma/schema.prisma          # Skema database Zero-Knowledge & RBAC
├── db/custom.db                  # SQLite lokal untuk dev
├── public/manifest.json          # PWA manifest (Linen + Field)
├── src/
│   ├── app/
│   │   ├── api/                  # Route handlers (auth, admin, ppur, pemilih, tally, public, ...)
│   │   ├── fonts/                # Font woff2 self-hosted (Bricolage, Jakarta, Playfair)
│   │   ├── pemilih/              # Bilik suara online (BYOD, offline-first)
│   │   ├── cek-struk/            # Verifikasi struk suara mandiri
│   │   ├── verifikasi/           # Portal verifikasi terpadu (Struk & Berita Acara multisig)
│   │   ├── verify/               # Verifikasi QR Berita Acara C-KWE
│   │   ├── offline/              # Fallback service worker saat luring
│   │   └── page.tsx              # Login-first RBAC shell multi-terminal
│   ├── components/
│   │   ├── botanical/            # BotanicalSprig & ChroniclesBrandMark
│   │   ├── auth/                 # LoginScreen, ChangePassword, 2FA TOTP
│   │   ├── pemilih/              # Bilik suara & QR scanner
│   │   ├── ppur/                 # Meja DPT & penerbitan token
│   │   ├── kpum/                 # Dashboard KPUM, kandidat, multisig, C-KWE
│   │   ├── pleno/                # Monitor Panwaslu & Alert Center
│   │   ├── admin/                # Manajemen operator & reset pemilu
│   │   ├── public-portal/        # Portal publik & alat verifikasi
│   │   └── shared/               # HelpGuideDialog & UX primitives
│   └── lib/
│       ├── constants/            # Warna surat suara, prodi, CHRONICLES_URL
│       ├── crypto/               # Hash chain, multisig, receipt, token, jitter
│       ├── db/                   # Ballot, monitor, tally, reset services
│       ├── server/               # Auth, BA signing, snapshot hub, rate limit, TOTP
│       └── utils/contrast.ts     # Helper kontras WCAG AA otomatis
├── scripts/                      # seed, push-turso, ba-keygen, E2E & load tests
├── tests/unit/                   # 10 unit test suite (Vitest)
└── DEPLOYMENT.md                 # Panduan deployment Vercel + Turso
```

---

© 2026 Komisi Pemilihan Umum Mahasiswa (KPUM) & Tim ITPO — Politeknik Kelapa Sawit Citra Widya Edukasi · Bagian dari ekosistem **Parlemen Chronicles**.
