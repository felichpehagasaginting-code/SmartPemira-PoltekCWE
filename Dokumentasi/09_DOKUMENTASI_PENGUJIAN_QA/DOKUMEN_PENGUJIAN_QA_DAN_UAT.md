# DOKUMEN PENGUJIAN PERANGKAT LUNAK (STP / STD / UAT)
## SISTEM E-VOTING SMART PEMIRA — POLITEKNIK KELAPA SAWIT CITRA WIDYA EDUKASI

**Dokumen Referensi**: SP-CWE-DOC-09  
**Klasifikasi**: Dokumen Pengujian Kualitas (*Quality Assurance & Security Verification*)  
**Versi**: 2.0.0 (Selaras Produksi — 10 Suite / 89 Unit Test + Pemetaan IEEE 829-2008)  
**Target Sistem**: Next.js 16 (App Router) + Prisma ORM + Turso LibSQL Cloud  

---

## 1. Tujuan & Ruang Lingkup Pengujian

Dokumen ini merangkum strategi pengujian (*Software Test Plan*), skenario uji fungsional (*Black-Box & User Acceptance Testing*), serta pengujian otomatis (*Unit, Integration, Smoke,* dan *Load Test*) untuk memastikan sistem **Smart Pemira Poltek CWE** siap digunakan secara stabil, aman, dan berintegritas pada Hari-H Pemira.

Cakupan utama pengujian meliputi:
1. **Integritas Kriptografi & Zero-Knowledge**: Pemisahan mutlak identitas pemilih (`Voter`) dan kotak suara (`BallotBox`), rantai hash `SHA-256`, tanda tangan digital `Ed25519`, serta *2FA TOTP* terenkripsi `AES-256-GCM`.
2. **Alur Pemilu 100% Online (BYOD)**: Penerbitan token PPUR, pencoblosan 3 surat suara (DPM, PRESMA, HIMA) + opsi Suara Kosong, model *Re-vote Estonia*, dan *Kunci Suaraku*.
3. **Manajemen Paslon & BLOB Storage**: CRUD Paslon dan pengunggahan foto potret 3:4 terkompresi WebP ke tabel `CandidatePhoto`.
4. **Ketahanan Beban & Keamanan**: *Rate limiter* ramah NAT Wi-Fi kampus (`campusNatLimit`), *Emergency Freeze* (`HTTP 423`), dan konsistensi rantai hash pada trafik bersamaan.

---

## 2. Pengujian Otomatis (*Unit & Integration Tests*)

Pengujian otomatis dijalankan menggunakan **Vitest** (`npm test`) terhadap **10 berkas pengujian (89 kasus uji lulus 100%)** di direktori `tests/unit/`:

| Berkas Pengujian | Fokus Modul & Verifikasi | Cakupan Utama |
| :--- | :--- | :--- |
| `tests/unit/ballot-service.test.ts` | Transaksi atomik pemungutan suara | Validasi token, pembersihan `pendingTokenHash`, penulisan `BallotBox` dengan *time jitter*, *re-vote* Estonia (`voteVersion`), dan *Kunci Suaraku*. |
| `tests/unit/hash-chain.test.ts` | Rantai integritas `SHA-256` per prodi | Verifikasi konsistensi blok genesis hingga blok terakhir serta deteksi *tampering* bila satu blok diubah. |
| `tests/unit/token.test.ts` | Generator token CSPRNG 6 karakter | Entropi token (30-bit Crockford Base32), hashing `SHA-256` token, dan kedaluwarsa TTL (10 menit). |
| `tests/unit/totp.test.ts` | Autentikasi 2FA TOTP (RFC 6238) | Enkripsi secret `AES-256-GCM`, verifikasi kode OTP 6 digit, dan penggunaan *backup codes* sekali pakai. |
| `tests/unit/ba-signing.test.ts` | Tanda tangan digital Berita Acara | Kanonikal payload Berita Acara Model C-KWE dan verifikasi tanda tangan `Ed25519` (RFC 8032). |
| `tests/unit/multisig.test.ts` | Multi-signature Pleno | Pengumpulan tanda tangan elektronik kolektif KPUM, Panwaslu, DPM, dan Saksi serta verifikasi kuorum. |
| `tests/unit/panwaslu-triage.test.ts` | Manajemen sengketa & triage | Pelaporan insiden (`ElectionIncident`), nomor tiket unik, dan pembaruan status penanganan Panwaslu. |
| `tests/unit/alerts.test.ts` | Pusat peringatan (*Alert Center*) | Evaluasi otomatis kondisi *freeze*, anomali login, kepatuhan 2FA, dan integritas rantai. |
| `tests/unit/rate-limit.test.ts` | Pembatas laju persisten `RateLimitBucket` | Pengujian batas agregat IP kampus (`campusNatLimit` 300 req/menit) vs pembatasan ketat per-token (6 req/menit) dan *exponential lockout*. |
| `tests/unit/receipt.test.ts` | Verifikasi struk suara digital | Pencocokan kode struk 12-karakter Crockford Base32 tanpa membocorkan pilihan kandidat. |

### Perintah Eksekusi Pengujian Otomatis
```bash
# 1. Jalankan seluruh unit & integration tests (Vitest)
npm test

# 2. Jalankan smoke test alur end-to-end
npm run test:smoke

# 3. Jalankan simulasi beban (Load Test)
npm run test:load
```

---

## 3. Pengujian Beban (*Load & Stress Testing*)

Pengujian beban disiapkan melalui dua skenario di repositori:
1. **Skrip Load Test Internal (`scripts/load-test.ts`)**: Menguji ketahanan transaksi database saat puluhan hingga ratusan pemilih mengirimkan suara secara bersamaan, memverifikasi tidak terjadinya *hash-chain fork* pada kelima rantai prodi (`TPTP`, `TPHP`, `MANLOG`, `BD`, `TRPL`).
2. **Skrip k6 (`tests/load/k6-ballot-submit.js`)**: Menguji latensi endpoint `/api/pemilih/validate` dan `/api/pemilih/submit` di bawah beban konkuren.

---

## 4. Matriks Skenario UAT (*User Acceptance Testing* — Black-Box)

Daftar periksa verifikasi manual yang wajib dijalankan bersama **KPUM, Panwaslu, PPUR, dan ITPO** pada H-1 sebelum gerbang voting dibuka:

| ID Uji | Modul / Aktor | Skenario Pengujian | Ekspektasi Hasil | Status |
| :--- | :--- | :--- | :--- | :---: |
| **UAT-01** | **RBAC & Login (`/`)** | Login masing-masing akun (`itpo`, `kpum`, `ppur`, `panwaslu`, `saksi01`) | Diarahkan otomatis ke terminal sesuai peran; endpoint peran lain mengembalikan `403 Forbidden`. | [ ] |
| **UAT-02** | **Keamanan 2FA & Sandi** | Ganti sandi default via menu **SANDI** dan aktifkan **2FA TOTP** pada akun `kpum` & `itpo` | Login berikutnya meminta kode 6 digit TOTP dari aplikasi Authenticator. | [ ] |
| **UAT-03** | **CRUD Paslon & Foto BLOB** | Di tab **Kandidat** KPUM, tambah/edit paslon lalu unggah foto JPG/PNG (>2MB) untuk Ketua & Wakil | Foto otomatis terkompresi WebP 3:4, tersimpan di `CandidatePhoto`, dan langsung tampil di `/pemilih` & Portal Publik. | [ ] |
| **UAT-04** | **Import DPT CSV** | Di tab **Manajemen DPT** KPUM, unggah daftar mahasiswa ber-NIM format CSV | Mahasiswa baru masuk dengan status `BELUM_MEMILIH`; NIM duplikat ditolak aman. | [ ] |
| **UAT-05** | **Meja PPUR & Token QR** | PPUR verifikasi NIM pemilih `BELUM_MEMILIH` lalu klik **TERBITKAN TOKEN + QR** | Muncul slip token 6 karakter + QR Code; status pemilih berubah menjadi `DALAM_ANTREAN`. | [ ] |
| **UAT-06** | **Pemilih BYOD & Suara Kosong** | Buka `/pemilih`, masukkan token, pilih paslon DPM & BEM serta **Suara Kosong** di HIMA, lalu kirim | Suara tersimpan di 3 surat suara; muncul **Struk Digital** berkode verifikasi; status menjadi `SUDAH_MEMILIH`. | [ ] |
| **UAT-07** | **Model Re-vote Estonia** | Masukkan kembali token yang sama sebelum `votingOpen = false`, ubah pilihan, lalu klik **KUNCI SUARAKU** | Suara tercatat sebagai `voteVersion = 2`; setelah dikunci, token berstatus `LOCKED` dan tidak bisa dipakai lagi. | [ ] |
| **UAT-08** | **Emergency Freeze** | Panwaslu/KPUM menekan **AKTIFKAN EMERGENCY FREEZE** | Akses bilik `/pemilih` langsung diblokir dengan pesan `HTTP 423 Locked` dalam hitungan detik. | [ ] |
| **UAT-09** | **Pleno & Berita Acara C-KWE** | KPUM menutup voting lalu menekan **BUKA BRANKAS SIDANG PLENO** | Hasil *tally* 5 prodi terbuka, *Multisig Ed25519* dapat ditandatangani, dan PDF Berita Acara + QR terunduh rapi. | [ ] |
| **UAT-10** | **Cek Struk & Verifikasi Publik** | Buka `/cek-struk`, `/verifikasi` (atau `/verify`), dan `/offline` dengan kode struk & tanda tangan BA | Sistem menyatakan struk/dokumen **SAH** tanpa menampilkan nama paslon yang dipilih; `/offline` tampil utuh saat jaringan terputus. | [ ] |

---

## 5. Rencana Kasus Uji Standar IEEE 829-2008 (Pemetaan Kode TRPL `KF`/`KNF` ↔ `TP`)

Sesuai pedoman pengujian perangkat lunak Prodi TRPL Poltek CWE (berbasis IEEE Std 829-2008), tabel berikut memetakan kebutuhan fungsional (`KF1`–`KF8`) dan non-fungsional (`KNF1`–`KNF6`) ke nomor test case (`TP1`–`TP14`):

| Kode Kebutuhan | Kode Uji | Nama Kasus Uji | Masukan / Aksi | Keluaran yang Diharapkan | Metode Verifikasi |
| :---: | :---: | :--- | :--- | :--- | :--- |
| **KF1** | **TP1** | Aktivasi *Emergency Freeze* & Segel Periode | KPUM/ITPO mengaktifkan *freeze* lalu mencoba submit suara di `/pemilih` | Endpoint `/api/pemilih/*` mengembalikan `HTTP 423 Locked`; segel periode membuat baris `ElectionArchive` | Vitest + UAT-08 |
| **KF2** | **TP2** | Impor Massal DPT CSV & Tolak NIM Ganda | Unggah CSV berisi data valid + 1 NIM duplikat pada tab Manajemen DPT | Baris valid masuk `BELUM_MEMILIH`; duplikat ditolak aman tanpa korupsi data | UAT-04 |
| **KF3** | **TP3** | CRUD Paslon, Foto BLOB WebP & Kotak Kosong | Tambah paslon tunggal + unggah foto $>2\text{ MB}$ | Foto terkompresi WebP 3:4 ke `CandidatePhoto`; opsi Kotak Kosong otomatis aktif | UAT-03 |
| **KF4** | **TP4** | Penerbitan Token CSPRNG & PPUR TPS Scoping | Petugas PPUR TPS `TRPL` menerbitkan token mahasiswa `TRPL` dan mencoba mahasiswa `TPTP` | Token 6 karakter + QR terbit untuk `TRPL`; permintaan lintas TPS ditolak `HTTP 403` | `token.test.ts` + UAT-05 |
| **KF5** | **TP5** | Alur BYOD `/pemilih` (DPM→BEM→HIMA) & Re-vote | Input token valid, pilih 3 surat suara, kirim, lalu ubah pilihan & klik **Kunci Suaraku** | Transaksi atomik menghasilkan `voteVersion = 2`, struk 12 karakter, lalu token `LOCKED` | `ballot-service.test.ts` + UAT-06/07 |
| **KF6** | **TP6** | Pleno Vault Lock 423 & Deteksi Tamper Rantai | Kueri `/api/tally` saat `plenoUnlocked = false`; ubah 1 field blok pada uji tamper | `HTTP 423 Locked` sebelum pleno; `verifyChain()` mendeteksi tepat indeks blok yang diubah | `hash-chain.test.ts` + UAT-09 |
| **KF7** | **TP7** | Kanonikal Model C-KWE & Multi-Signature Ed25519 | Penandatanganan kolektif WebCrypto Ed25519 KPUM, Panwaslu, Saksi, DPM | Tanda tangan terverifikasi valid terhadap kunci publik hingga kuorum terpenuhi | `ba-signing.test.ts`, `multisig.test.ts` |
| **KF8** | **TP8** | Live Audit Panwaslu, Triage Sengketa & Cek Struk | Kirim laporan sengketa + verifikasi kode struk di `/cek-struk` | Nomor tiket `INC-*` terbit, status audit tercatat tanpa nama paslon, struk berstatus SAH | `panwaslu-triage.test.ts`, `receipt.test.ts` |
| **KNF1** | **TP9** | Isolasi Zero-Knowledge & Enkripsi 2FA AES-GCM | Inspeksi skema `BallotBox`/`VotingToken` & uji verifikasi TOTP + backup codes | Nol kolom `voterId`/`nim` di kotak suara; secret TOTP terenkripsi `iv:tag:ct` | `totp.test.ts` + Audit Skema |
| **KNF2** | **TP10** | Uji Beban Konkuren & Anti-Fork Rantai Hash | Simulasi 50–300 pemilih serentak (`scripts/load-test.ts`, `k6-ballot-submit.js`) | Latensi $p95 < 300\text{ ms}$, error rate $0\%$, 0 *chain fork* pada 5 prodi | Load Test & k6 |
| **KNF3** | **TP11** | Rate Limiting Persisten `RateLimitBucket` & Zod | Kirim 5 login gagal beruntun; kirim payload JSON cacat ke endpoint mutasi | Login terkunci `HTTP 429` persisten; payload cacat ditolak `HTTP 400` oleh Zod `readJson` | `rate-limit.test.ts` + Audit A1–A10 |
| **KNF4** | **TP12** | Ketahanan Offline PWA & Dual-Mode Database | Putuskan koneksi saat di `/pemilih` dan uji halaman `/offline` serta `db:turso:restore` | Draf pilihan aman di `localStorage`, `/offline` tetap tampil, simulasi restore `PASS` | Runbook SOP + UAT |
| **KNF5** | **TP13** | Audit Kontras WCAG AA & Responsif 375px/1440px | Uji rasio kontras Linen/Field/Poppy/8 warna ballot & inspeksi viewport 375px dan 1440px | Kontras teks $\ge 5.52:1$ (semua lulus WCAG AA), nol *horizontal overflow* | Audit UI Playwright & `textOn()` |
| **KNF6** | **TP14** | Deprekasi Kiosk Lama & Verifikasi Publik Independen | Akses `/api/kiosk/*` dan verifikasi dokumen BA di `/verifikasi` tanpa login | `/api/kiosk/*` mengembalikan `HTTP 410 Gone`; `/verifikasi` memvalidasi Ed25519 tanpa rahasia server | Smoke Check + UAT-10 |
