# Smart Pemira — E-Voting Zero-Knowledge Ballot
### Politeknik Kelapa Sawit Citra Widya Edukasi (Poltek CWE) · Ekosistem Parlemen Chronicles

[![Next.js](https://img.shields.io/badge/Next.js-16.1-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0-61dafb?logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma)](https://www.prisma.io/)
[![Turso](https://img.shields.io/badge/Turso-LibSQL-4FF8D2?logo=turso)](https://turso.tech/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Vitest](https://img.shields.io/badge/Vitest-93%20tests-6E9F18?logo=vitest)](https://vitest.dev/)

- **Aplikasi Smart Pemira (live):** [smart-pemira-poltek-cwe.vercel.app](https://smart-pemira-poltek-cwe.vercel.app)
- **Bilik suara mahasiswa (BYOD):** [smart-pemira-poltek-cwe.vercel.app/pemilih](https://smart-pemira-poltek-cwe.vercel.app/pemilih)
- **Portal verifikasi publik:** [smart-pemira-poltek-cwe.vercel.app/verifikasi](https://smart-pemira-poltek-cwe.vercel.app/verifikasi) · [Cek struk](https://smart-pemira-poltek-cwe.vercel.app/cek-struk)
- **Terhubung dengan Portal DPM:** [chronicles.dpmcwe.workers.dev/pemira](https://chronicles.dpmcwe.workers.dev/pemira)

Platform e-voting berbasis web yang mengedepankan **privasi pemilih mutlak (Zero-Knowledge)**, **auditabilitas kriptografis waktu-nyata (SHA-256 Hash Chaining)**, **re-vote model Estonia**, serta identitas visual yang setema dan tersinkron dua arah dengan **Parlemen Chronicles**.

---

## Pratinjau Antarmuka & ERD

| Gerbang Login & Portal Utama | Portal Verifikasi Publik | Bilik Suara Mobile (375 px) |
| :---: | :---: | :---: |
| ![Login Smart Pemira](Dokumentasi/05_WIREFRAME_DAN_MOCKUP_UIUX/assets/pemira-v2-login.png) | ![Verifikasi Publik](Dokumentasi/05_WIREFRAME_DAN_MOCKUP_UIUX/assets/pemira-v2-verifikasi.png) | <img src="Dokumentasi/05_WIREFRAME_DAN_MOCKUP_UIUX/assets/pemira-v2-booth-mobile.png" width="180" alt="Bilik Suara Mobile" /> |

**Entity Relationship Diagram (13 Entitas Prisma — Zero-Knowledge Barrier):**

![ERD Smart Pemira Zero-Knowledge](Dokumentasi/05_WIREFRAME_DAN_MOCKUP_UIUX/assets/erd-smart-pemira-zk.png)

---

## Lima Hukum Arsitektur Sistem

Lima aturan arsitektur yang tidak dapat dilanggar (*non-negotiable invariants*):

1. **Hukum 1: Pemisahan Mutlak Identitas & Suara (Zero-Knowledge)**
   - Tidak ada relasi (*Foreign Key*) antara data pemilih (`Voter`/NIM) dengan surat suara (`BallotBox`) maupun token pemilihan (`VotingToken`). Kolom jembatan sementara `pendingTokenHash` dikosongkan (`NULL`) secara atomik saat suara di-*commit*.
2. **Hukum 2: Rantai Hash Audit Per TPS (SHA-256 Chaining)**
   - Setiap surat suara disambungkan secara atomik ke rantai hash SHA-256 per TPS virtual prodi (`prevHash || id || category || candidateId || ts || salt`) dengan *temporal jitter* 30–180 detik.
3. **Hukum 3: Perlakuan Calon Tunggal & Status Seri**
   - Mendukung calon tunggal berhadapan dengan opsi resmi **Suara Kosong**. Calon tunggal terpilih jika meraih suara **> 50%**. Jika ≤ 50%, sistem menetapkan `MANDAT_KEMBALI_KE_MUSYAWARAH_MAHASISWA` (Pasal 9 ayat 4 UUD IKM Poltek CWE).
4. **Hukum 4: Validasi Hak Suara Ketat (Server-Side Prodi Filter)**
   - Pemilih hanya melihat surat suara HIMA sesuai Program Studinya masing-masing; filter ditegakkan di sisi server.
5. **Hukum 5: Kunci Rekapitulasi Pleno (Pleno Vault Lock)**
   - Hasil penghitungan suara terkunci (`HTTP 423 Locked`) selama pemungutan berlangsung. Rekapitulasi hanya terbuka setelah Ketua KPUM melakukan *Pleno Unlock* resmi.

---

## Peran & Akses Terminal (RBAC)

| Peran | Ruang Akses Utama | Wewenang Inti |
| :-- | :-- | :-- |
| **Pemilih (BYOD)** | `/pemilih` | Masuk via token/QR 6-karakter, *Mode Latihan*, pilih DPM → BEM → HIMA, *re-vote*, kunci suara final |
| **Publik** | `/verifikasi`, `/cek-struk`, `/verify` | Cek struk 12-karakter, audit Berita Acara Model C-KWE & multi-signature Ed25519 tanpa login |
| **PPUR** | Meja Registrasi PPUR | Verifikasi DPT (dibatasi *TPS scoping* per prodi), terbitkan & cabut token |
| **KPUM** | Dashboard KPUM | Kelola DPT CSV, CRUD paslon & foto BLOB WebP 3:4, *Emergency Freeze*, *Pleno Unlock*, Berita Acara |
| **Panwaslu** | Monitor Panwaslu | Pantau 5 rantai hash, feed audit log SSE, kelola tiket sengketa & *Alert Center* |
| **Saksi** | Monitor & Multi-Sig | Verifikasi hasil pleno terbuka & ikut menandatangani Berita Acara Model C-KWE |
| **ITPO** | Administrasi Sistem | Manajemen operator RBAC, arsip/reset periode (*Segel & Reset*), dan pemeliharaan teknis |

---

## Tema & Identitas Visual (Selaras Parlemen Chronicles)

Smart Pemira memakai **gaya hibrida** yang berbagi token **Linen + Field + Poppy** dan 3 font *self-hosted* `.woff2` dari **Parlemen Chronicles**:

- **Palet inti:** Linen (`#F1EBE0`), Lembar (`#FBF7F0`), Garis (`#D7CEC0`), Tinta (`#1E1B18`), Redam (`#554E45`), Field (`#22301F`), Poppy grafis (`#D9472B`), Poppy teks/tombol (`#A8341F`, kontras AA ≥ 5.57:1), Lulus (`#2D6A4F`), Gagal (`#9B2C2C`).
- **Elevasi hibrida:** halaman login, publik, verifikasi, dan dashboard operator bergaya *flat editorial* (`1px` border, tanpa bayangan offset). Khusus **bilik suara `/pemilih`** memakai kartu/tombol `border-[1.5px]` + `shadow-[2px_2px_0px_#1E1B18]` ringan agar mantap disentuh di ponsel.
- **Tipografi:** `Bricolage Grotesque` (`--font-display`), `Plus Jakarta Sans` (`--font-sans`), `Playfair Display 600` (`--font-serif`, khusus lockup `Chronicles`), dan *system monospace* `tabular-nums` untuk token/struk/hash.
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

- **Bilik Suara Online (`/pemilih`, 100% BYOD)** — alur DPM → BEM → HIMA + opsi *Suara Kosong*, pindai QR slip PPUR (`BarcodeDetector`), simpan draf otomatis di `localStorage` saat offline (`/offline`), mode latihan tanpa mencatat suara, *re-vote* model Estonia (`latest-ballot-wins`), dan tombol kunci suara final (*Kunci Suaraku*).
- **Verifikasi Publik (`/verifikasi`, `/cek-struk`, `/verify`)** — cek struk 12 karakter tanpa membuka isi pilihan, audit tanda tangan **Ed25519 Multi-Signature** Berita Acara Model C-KWE, serta pengecekan keutuhan 5 rantai hash prodi.
- **Pos Bantuan PPUR** — pencarian DPT (*TPS scoping* per operator), penerbitan token acak 6-karakter CSPRNG (alfabet Crockford tanpa `0`/`O`/`1`/`I`), pencabutan & pemulihan hak pilih.
- **Dashboard KPUM & CRUD Foto BLOB** — monitoring *turnout*, impor DPT CSV anti-duplikasi, *Emergency Freeze*, *Pleno Unlock*, CRUD paslon dengan validasi nomor urut unik (`409`), upload foto *auto-portrait* 3:4 WebP via `sharp` (batas 4 MB aman Vercel, transaksi atomik, fallback SVG ter-escape & bersandbox), serta cetak Berita Acara Model C-KWE.
- **Monitor Panwaslu & Saksi** — tema terang *flat editorial* selaras seluruh aplikasi, feed audit log via SSE (*singleton snapshot hub*), verifikator rantai hash inkremental, penanganan sengketa (`INC-*`), dan *Alert Center*.
- **Keamanan & Audit Hardening** — sesi HMAC-SHA256 `HttpOnly` + `Secure`, 2FA TOTP (RFC 6238, AES-256-GCM at-rest), validasi Zod (`readJson`) di seluruh route API, *rate-limit* persisten (`RateLimitBucket`), `/api/kiosk/*` dipensiunkan (`410 Gone`), serta helper kontras otomatis `textOn()`.
- **Integrasi Portal Parlemen Chronicles** — tautan kembali via `NEXT_PUBLIC_CHRONICLES_URL` (default `https://chronicles.dpmcwe.workers.dev`) dan `GET /api/public/portal` dengan header `Cache-Control: public, s-maxage=30, stale-while-revalidate=60` untuk konsumsi status live oleh `/pemira` di Portal Chronicles.

---

## Tech Stack & Arsitektur Database Dual-Mode

| Komponen | Teknologi | Keterangan |
| :-- | :-- | :-- |
| Framework | Next.js `16.1` (App Router) | SSR & 43 API Route Handlers |
| Frontend | React `19` + TypeScript `5` + Tailwind CSS `v4` | Tema hibrida *Parlemen Chronicles* + Radix/shadcn |
| ORM & DB | Prisma `6` + SQLite lokal / Turso LibSQL | **13 entitas** Zero-Knowledge, dual-mode via [`src/lib/db.ts`](src/lib/db.ts) |
| Kriptografi | Node.js `crypto` + WebCrypto API | SHA-256, `scrypt`, Ed25519 (RFC 8032), AES-256-GCM, TOTP |
| Media & PDF | `sharp` + `pdf-lib` + `qrcode` | Sanitasi foto WebP 3:4 & Berita Acara C-KWE |
| Pengujian | Vitest `5` | **11 test suite / 93 tes otomatis** |

```mermaid
flowchart LR
    App["Next.js App (Smart Pemira)"] -->|Deteksi Environment| Resolver{"Ada TURSO_DATABASE_URL?"}
    Resolver -->|Tidak (Lokal)| SQLite["SQLite Lokal (db/custom.db)"]
    Resolver -->|Ya (Produksi/Vercel)| Turso["Turso LibSQL Cloud"]
    App -->|"GET /api/public/portal"| Chronicles["Parlemen Chronicles (/pemira)"]
```

---

## Menjalankan di Lokal & Skrip Penting

```bash
npm install
npx prisma generate
npm run db:seed
npm run dev
```

| Perintah | Fungsi |
| :-- | :-- |
| `npm run dev` | Jalankan server lokal di `http://localhost:3000` |
| `npx tsc --noEmit` | Pemeriksaan tipe TypeScript ketat |
| `npm run lint` | Pemeriksaan ESLint |
| `npm test` | Jalankan **11 file / 93 tes** Vitest (DB uji terisolasi di `/tmp`) |
| `npm run build` | Build produksi Next.js (fallback Windows: `npx next build --webpack`) |
| `npm run test:smoke` / `test:load` | Uji smoke & uji beban konkuren |
| `npm run db:turso:push` / `backup` / `restore` | Sinkronisasi, cadangan dingin, & *restore-drill* Turso LibSQL |
| `npm run generate:proposal` | Regenerasi `Proposal TA PD Terapan.docx` |
| `npm run generate:erd` | Regenerasi diagram `ERD_SMART_PEMIRA_POLTEK_CWE.drawio` |

Panduan deployment produksi (**Vercel + Turso**) dan *checklist hardening* pra-hari-H tersedia di [`DEPLOYMENT.md`](DEPLOYMENT.md).

---

## Dokumentasi & Proposal Proyek

- **Proposal Tugas Akhir (Word):** [`Proposal TA PD Terapan.docx`](Proposal%20TA%20PD%20Terapan.docx) *(Semester 3 — Pemrograman Database Terapan)*
- **Naskah Master Proposal (Markdown):** [`Dokumentasi/07_PUBLIKASI_ILMIAH/PROPOSAL_TUGAS_AKHIR_SMART_PEMIRA.md`](Dokumentasi/07_PUBLIKASI_ILMIAH/PROPOSAL_TUGAS_AKHIR_SMART_PEMIRA.md)
- **Master Index Dokumentasi (Folder 01–10):** [`Dokumentasi/README.md`](Dokumentasi/README.md)
- **ERD Visual & Kamus Data:** [`erd-smart-pemira-zk.png`](Dokumentasi/05_WIREFRAME_DAN_MOCKUP_UIUX/assets/erd-smart-pemira-zk.png) · [`ERD_DAN_KAMUS_DATA_ZERO_KNOWLEDGE.md`](Dokumentasi/04_ENTITY_RELATIONSHIP_DIAGRAM_ERD/ERD_DAN_KAMUS_DATA_ZERO_KNOWLEDGE.md)
- **Referensi BibTeX (IEEE):** [`Dokumentasi/07_PUBLIKASI_ILMIAH/REFERENCES.bib`](Dokumentasi/07_PUBLIKASI_ILMIAH/REFERENCES.bib)

---

## Tim Penyusun (TRPL — Semester 3, 2026)

**Mata Kuliah:** Pemrograman Database Terapan  
**Dosen Pengampu:** Ahmad Rizal, S.T., M.M.S.I.

| No | Nama Mahasiswa | NIM | Status |
| :---: | :--- | :---: | :---: |
| 1 | Felich Pehagasa Ginting | 202515026 | Project Manager |
| 2 | Evanuel Syaputra Saragih | 202515022 | Anggota |
| 3 | Sri Wahyuni | 202515056 | Anggota |
| 4 | Richo Dwi Putra Bukit | 202515049 | Anggota |
| 5 | Putri Abelia | 202515043 | Anggota |
| 6 | Rizky Fadhilah | 202515051 | Anggota |

---

## Struktur Direktori

```text
├── prisma/schema.prisma              # Skema database Zero-Knowledge (13 entitas) & RBAC
├── db/custom.db                      # SQLite lokal untuk dev (jangan ikut di-commit)
├── public/manifest.json              # PWA manifest (Linen + Field)
├── Dokumentasi/                      # Suite dokumentasi 01–10, ERD draw.io/PNG, proposal & aset
├── Proposal TA PD Terapan.docx       # Proposal Tugas Akhir Semester 3 (format Word)
├── src/
│   ├── app/
│   │   ├── api/                      # 43 route handlers (auth, admin, ppur, pemilih, tally, public, ...)
│   │   ├── fonts/                    # Font woff2 self-hosted (Bricolage, Jakarta, Playfair)
│   │   ├── pemilih/                  # Bilik suara online (BYOD, offline-first)
│   │   ├── cek-struk/                # Verifikasi struk suara mandiri
│   │   ├── verifikasi/               # Portal verifikasi terpadu (Struk & Berita Acara multisig)
│   │   ├── verify/                   # Verifikasi QR Berita Acara C-KWE
│   │   ├── offline/                  # Fallback service worker saat luring
│   │   └── page.tsx                  # Login-first RBAC shell multi-terminal
│   ├── components/                   # botanical, auth, pemilih, ppur, kpum, pleno, admin, public-portal, shared
│   └── lib/                          # constants, crypto, db services, server, schemas, utils/contrast.ts
├── scripts/                          # seed, push-turso, ba-keygen, generate-proposal, generate-erd-png, E2E/load
├── tests/unit/                       # 11 test suite (93 tes Vitest)
└── DEPLOYMENT.md                     # Panduan deployment Vercel + Turso
```

---

© 2026 Tim Smart Pemira — Program Studi Teknologi Rekayasa Perangkat Lunak, Politeknik Kelapa Sawit Citra Widya Edukasi · Bagian dari ekosistem **Parlemen Chronicles**.
