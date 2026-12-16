# Project context (isi per project; AI wajib baca)
Tujuan: Platform E-Voting Zero-Knowledge Ballot (Smart Pemira) untuk Politeknik Kelapa Sawit Citra Widya Edukasi (Poltek CWE) dengan auditabilitas SHA-256 hash chaining, re-vote model Estonia, Pleno Vault Lock, tanda tangan Ed25519 + Multi-Sig Berita Acara C-KWE, serta RBAC 5 peran operator.
Stack dan versi: Next.js ^16.1.1 (App Router) + React ^19.0.0 + TypeScript ^5 + Tailwind CSS ^4 + Radix UI/shadcn + Prisma ^6.11.1 (Dual-mode SQLite lokal / Turso LibSQL `@libsql/client` ^0.18.0) + Vitest ^5.0.5 + sharp ^0.34.3.
Command: install=npm install | dev=npm run dev | lint=npm run lint | test=npm test (npx vitest run --run) | build=npm run build (Windows fallback: npx next build --webpack)
Struktur folder penting:
- `prisma/schema.prisma`: skema Zero-Knowledge (`Voter`, `VotingToken`, `BallotBox`, `Tps`, `Candidate`, `CandidatePhoto`, `AuditLog`, `ElectionIncident`, `ElectionSetting`, `ElectionArchive`, `Operator`, `RateLimitBucket`).
- `src/app/api/**`: Route handlers API (`auth`, `admin`, `ppur`, `pemilih`, `kiosk`, `tally`, `monitor`, `realtime`, `public`, `itpo`).
- `src/lib/{crypto,db,server,constants,schemas}`: logika inti (hash chain, Ed25519, multisig, TOTP 2FA, HMAC auth, rate-limit, ballot/tally/monitor/reset services).
- `src/components/{auth,pemilih,ppur,kpum,pleno,admin,public-portal,shared,ui}`: modul UI terminal sesuai RBAC & portal pemilih `/pemilih`.
- `tests/unit/*.test.ts` & `scripts/{seed.ts,e2e-test.ts,e2e-features-test.ts}`: unit tests & E2E/load scripts.
Keputusan penting (dan alasannya):
- Lima Hukum Arsitektur non-negotiable: (1) pemisahan mutlak identitas `Voter` & `BallotBox`/`VotingToken`, (2) SHA-256 hash chaining per TPS virtual prodi, (3) dukungan calon tunggal vs Kotak Kosong (>50% menang, ≤50% `MANDAT_KEMBALI_KE_MUSYAWARAH_MAHASISWA`), (4) filter kandidat HIMA prodi di server, (5) Pleno Vault Lock (`423 Locked`) sebelum Pleno Unlock oleh Ketua KPUM.
- Dual-mode DB adapter di `src/lib/db.ts` (SQLite lokal `db/custom.db` vs Turso LibSQL Cloud).
- `serverExternalPackages` di `next.config.ts` mencakup Prisma/LibSQL dan `sharp` (sanitasi upload foto kandidat ke WebP statis).
Jangan disentuh:
- Invarian Lima Hukum Arsitektur (terutama larangan relasi FK antara `Voter` dan `BallotBox`/`VotingToken`).
- `.github/workflows/ci.yml` kustom milik proyek (berisi E2E server + `e2e-test.ts` + `e2e-features-test.ts`).
- `db/custom.db` agar tidak tercemar data uji saat commit (kecuali memang sengaja memperbarui seed demo).
