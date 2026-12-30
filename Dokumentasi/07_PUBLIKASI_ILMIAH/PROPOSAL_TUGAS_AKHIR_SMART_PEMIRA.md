# PROPOSAL TUGAS AKHIR MATA KULIAH

## RANCANG BANGUN BASIS DATA *ZERO-KNOWLEDGE* DENGAN RANTAI HASH SHA-256 DAN TRANSAKSI ATOMIK ACID PADA SISTEM *E-VOTING* SMART PEMIRA POLITEKNIK KELAPA SAWIT CITRA WIDYA EDUKASI

**Mata Kuliah:** Pemrograman Database Terapan (Semester 3)  
**Dosen Pengampu:** Ahmad Rizal, S.T., M.M.S.I.  
**Program Studi:** Teknologi Rekayasa Perangkat Lunak (TRPL)  
**Institusi:** Politeknik Kelapa Sawit Citra Widya Edukasi, Bekasi — 2026

### Anggota Kelompok

| No | Nama Lengkap | NIM | Peran |
| :---: | :--- | :---: | :--- |
| 1 | Felich Pehagasa Ginting | 202515026 | Project Manager |
| 2 | Evanuel Syaputra Saragih | 202515022 | Anggota |
| 3 | Sri Wahyuni | 202515056 | Anggota |
| 4 | Richo Dwi Putra Bukit | 202515049 | Anggota |
| 5 | Putri Abelia | 202515043 | Anggota |
| 6 | Rizky Fadhilah | 202515051 | Anggota |

---

## HALAMAN PERSETUJUAN

Proposal Tugas Akhir Mata Kuliah **Pemrograman Database Terapan** (Semester 3) dengan judul **"Rancang Bangun Basis Data *Zero-Knowledge* dengan Rantai Hash SHA-256 dan Transaksi Atomik ACID pada Sistem *E-Voting* Smart Pemira Politeknik Kelapa Sawit Citra Widya Edukasi"** telah disusun oleh kelompok mahasiswa di atas dan diajukan kepada Dosen Pengampu untuk dinilai sebagai rencana pengerjaan proyek akhir semester.

- **Bekasi, Desember 2026**
- **Mengetahui, Dosen Pengampu Mata Kuliah Pemrograman Database Terapan:** Ahmad Rizal, S.T., M.M.S.I.
- **Perwakilan Kelompok (Project Manager):** Felich Pehagasa Ginting (NIM. 202515026)

---

## ABSTRAK

**Judul:** Rancang Bangun Basis Data *Zero-Knowledge* dengan Rantai Hash SHA-256 dan Transaksi Atomik ACID pada Sistem *E-Voting* Smart Pemira Politeknik Kelapa Sawit Citra Widya Edukasi  
**Mata Kuliah:** Pemrograman Database Terapan (Semester 3) — Dosen Pengampu: Ahmad Rizal, S.T., M.M.S.I.

Pemilihan Umum Raya Mahasiswa (Pemira) di Politeknik Kelapa Sawit Citra Widya Edukasi (Poltek CWE) membutuhkan penyimpanan data yang mampu mencatat hak pilih mahasiswa tanpa membuka tautan antara identitas pemilih dan pilihan kandidat. Pada aplikasi basis data relasional biasa, tabel suara umumnya menyimpan kunci asing `voter_id` atau `nim` sehingga pengelola basis data dapat membaca pilihan pemilih. Proyek tugas akhir mata kuliah Pemrograman Database Terapan ini merancang dan mengimplementasikan basis data **Smart Pemira** menggunakan **13 entitas Prisma** dengan arsitektur *zero-knowledge ballot isolation* yang meniadakan seluruh kunci asing antara tabel daftar pemilih (`Voter`) dan kotak suara (`BallotBox`) maupun kredensial bilik (`VotingToken`). Konsistensi penulisan dijaga oleh **transaksi atomik ACID 6-langkah** yang menghapus kolom jembatan sementara (`pendingTokenHash = NULL`) bersamaan dengan penulisan tiga surat suara dan pembaruan kepala rantai hash **SHA-256** pada lima TPS virtual program studi. Proyek ini juga menerapkan kueri agregasi *re-vote* model Estonia (`latest-ballot-wins` berbasis `voteVersion`), penyimpanan biner **BLOB WebP** (`CandidatePhoto`), *audit log* *append-only*, tabel pembatas laju persisten (`RateLimitBucket`), serta mesin **Dual-Mode** (SQLite WAL lokal dan Turso LibSQL). Validasi mencakup 10 suite pengujian otomatis Vitest (89 kasus uji) yang membuktikan isolasi data, integritas rantai hash, dan keamanan akses.

**Kata kunci:** basis data terapan, *zero-knowledge*, transaksi ACID, *SHA-256 hash chaining*, Prisma ORM, SQLite/LibSQL.

---

## KATA PENGANTAR

Puji syukur penulis panjatkan ke hadirat Tuhan Yang Maha Esa karena atas rahmat-Nya proposal tugas akhir mata kuliah **Pemrograman Database Terapan** (Semester 3) ini dapat diselesaikan. Proposal ini merinci rancangan basis data dan arsitektur aplikasi **Smart Pemira** sebagai proyek kelompok yang menekankan penerapan praktis normalisasi, pemodelan ERD, transaksi atomik ACID, pengindeksan, integritas data kriptografis, serta kueri agregasi pada studi kasus pemilihan umum mahasiswa Poltek CWE.

Ucapan terima kasih penulis sampaikan kepada Bapak **Ahmad Rizal, S.T., M.M.S.I.** selaku Dosen Pengampu mata kuliah Pemrograman Database Terapan atas arahan materi perkuliahan, orang tua atas dukungan dan doa, serta seluruh anggota kelompok yang telah berkolaborasi dalam perancangan skema, implementasi, dan penyusunan dokumen ini.

Penulis menyadari proposal ini masih memiliki ruang untuk penyempurnaan. Masukan dari dosen pengampu sangat diharapkan agar implementasi proyek akhir semester 3 ini berjalan tepat sasaran.

Bekasi, Desember 2026  
**Kelompok Smart Pemira — Project Manager**

---

## BAB I PENDAHULUAN

### 1.1 Latar Belakang

Pemilihan Umum Raya Mahasiswa (Pemira) di Politeknik Kelapa Sawit Citra Widya Edukasi (Poltek CWE) memilih tiga kategori kepemimpinan sekaligus, yaitu Dewan Perwakilan Mahasiswa (DPM), Presiden dan Wakil Presiden Badan Eksekutif Mahasiswa (BEM), serta Ketua Himpunan Mahasiswa (HIMA) pada lima program studi (TPTP, TPHP, MANLOG, BD, dan TRPL) [1]. Ketika proses pemungutan suara dipindahkan ke sistem digital, tantangan utama bukan sekadar membangun formulir web, melainkan **merancang basis data** yang memenuhi dua kebutuhan yang tampak bertentangan: mencatat siapa yang sudah memakai hak pilih agar tidak memilih dua kali, sekaligus menjamin bahwa tidak seorang pun — termasuk administrator basis data — dapat menelusuri siapa memilih siapa.

Pada pendekatan basis data relasional konvensional, tabel hasil suara kerap terhubung langsung dengan tabel pemilih melalui kunci asing (`voter_id` atau `nim`). Selain berisiko membocorkan kerahasiaan suara, pengubahan satu baris di tabel suara sulit dideteksi bila tidak ada mekanisme jejak integritas. Dari sudut pandang mata kuliah **Pemrograman Database Terapan**, studi kasus ini menuntut penerapan nyata beberapa konsep inti: pemisahan domain tabel (isolasi *zero-knowledge*), transaksi atomik **ACID** lintas tabel [2], perancangan constraint unik dan indeks strategis [3], kueri agregasi bersyarat (*latest-ballot-wins* untuk *re-vote* dan aturan calon tunggal >50%) [1], [4], serta pengelolaan media biner **BLOB** dan mesin basis data ganda (*dual-mode* SQLite/LibSQL).

Berdasarkan permasalahan tersebut, kelompok kami mengajukan proyek tugas akhir semester 3 berupa perancangan dan implementasi basis data sistem *e-voting* **Smart Pemira**. Proyek ini menerjemahkan aturan Pemira Poltek CWE ke dalam **13 model Prisma**, dilengkapi rantai hash linier **SHA-256** per program studi [5], *audit log* *append-only*, serta antarmuka operasional yang memanfaatkan seluruh rancangan basis data tersebut.

### 1.2 Rumusan Masalah dan Tujuan

**Rumusan Masalah:**
1. Bagaimana merancang skema basis data relasional yang mampu mencegah pemungutan ganda sekaligus memutus total relasi antara identitas pemilih (`Voter`) dan surat suara (`BallotBox`)?
2. Bagaimana menjaga konsistensi penulisan token, suara, status pemilih, kepala rantai hash, dan catatan audit dalam satu operasi atomik tanpa kondisi balapan (*race condition*)?
3. Bagaimana menyusun kueri agregasi yang akurat untuk skema *re-vote* (*latest-ballot-wins*) serta perhitungan calon tunggal melawan Kotak Kosong (>50%)?
4. Bagaimana memverifikasi keutuhan data di level basis data tanpa infrastruktur *blockchain* yang berat?

**Tujuan Proyek:**
1. Merancang ERD dan kamus data 13 entitas berbasis doktrin *zero-knowledge ballot isolation*.
2. Mengimplementasikan transaksi atomik ACID 6-langkah, indeks komposit, constraint unik, penyimpanan BLOB WebP (`CandidatePhoto`), serta tabel pembatas laju persisten (`RateLimitBucket`).
3. Membangun kueri rekapitulasi *latest-ballot-wins* dan verifikasi rantai hash SHA-256 terpisah pada lima TPS virtual program studi.
4. Menguji integritas skema, transaksi, dan aturan bisnis menggunakan 10 suite pengujian otomatis Vitest (89 kasus uji).

### 1.3 Ruang Lingkup dan Batasan

- Cakupan utama proyek adalah perancangan, pemrograman, dan pengujian basis data pada aplikasi Smart Pemira (3 kategori surat suara, 5 program studi, 5 peran operator RBAC).
- Fitur pendukung seperti antarmuka responsif, autentikasi dua faktor TOTP (RFC 6238), dan tanda tangan Berita Acara Model C-KWE berbasis Ed25519 (RFC 8032) diimplementasikan secukupnya sebagai lapisan pelengkap arsitektur.
- Sesuai lingkup tugas akhir mata kuliah semester 3, dokumen ini berfokus pada rekayasa perangkat lunak dan basis data (tidak mencakup pengadaan perangkat keras produksi maupun anggaran belanja kampus).
- Pengujian dijalankan pada data simulasi terstruktur dan lingkungan lokal/cloud uji.

---

## BAB II LANDASAN TEORI

### 2.1 Basis Data Relasional, Normalisasi, dan Transaksi ACID

Basis data relasional mengelola data dalam bentuk tabel terstruktur dengan kunci utama (*primary key*), kunci asing (*foreign key*), constraint unik, dan indeks untuk mempercepat pencarian [2]. Pada sistem dengan penulisan konkuren tinggi, keandalan data dijaga oleh properti transaksi **ACID**: *Atomicity* (seluruh perintah berhasil bersama atau batal seluruhnya), *Consistency* (constraint dan invarian tetap terpenuhi), *Isolation* (transaksi paralel tidak saling mengganggu), dan *Durability* (perubahan yang di-*commit* tersimpan permanen) [2], [3]. Dalam Prisma ORM, hal ini diwujudkan melalui blok `$transaction` saat memproses pengiriman surat suara.

### 2.2 Arsitektur *Zero-Knowledge Ballot* dan *Re-vote* Model Estonia

Untuk menjaga asas kerahasiaan suara sesuai UUD IKM Poltek CWE [1], tabel identitas pemilih (`Voter`) dipisahkan sepenuhnya dari tabel surat suara (`BallotBox`). Otorisasi masuk bilik menggunakan token sekali-pakai 6 karakter berbasis CSPRNG [6] (alfabet Crockford Base32, ruang kunci `32^6 = 1.073.741.824` kombinasi, TTL 10 menit). Basis data hanya menyimpan nilai hash SHA-256 (`tokenHash`). Untuk menekan risiko paksaan (*coercion*), diadopsi mekanisme *re-voting* model Estonia yang dianalisis Springall *et al.* [4]: selama voting dibuka, pemilih dapat mengirim ulang suara dan kueri rekapitulasi hanya menghitung versi tertinggi (`voteVersion`) per token (*latest-ballot-wins*).

### 2.3 Integritas Data SHA-256 *Hash Chaining* dan Dual-Mode SQLite/LibSQL

Pengubahan data secara diam-diam di basis data dapat dideteksi menggunakan rantai hash linier berbasis **SHA-256** (NIST FIPS PUB 180-4) [5]. Setiap baris `BallotBox` pada TPS virtual prodi *p* menyimpan `ballotHash` yang bergantung pada hash baris sebelumnya (`H_{i-1}`), UUID acak, kategori, kandidat/kotak kosong, waktu teracak (*temporal jitter* 30–180 detik), dan garam kriptografis unik prodi (`Tps.chainSalt`). Pengubahan satu bit memutus rantai blok berikutnya dalam pemeriksaan linier *O(N)*.

Untuk fleksibilitas pengujian dan penerapan, sistem memakai pola **Dual-Mode Database**: SQLite lokal dengan mode *Write-Ahead Logging* (WAL) saat dijalankan di intranet/komputer lokal, serta Turso LibSQL (`@libsql/client`) ketika dijalankan pada lingkungan cloud daring. Fitur keamanan pelengkap meliputi tanda tangan digital **Ed25519** (RFC 8032) [7] untuk Berita Acara Model C-KWE dan **TOTP** (RFC 6238) [8] untuk akun petugas.

### 2.4 Ringkasan Studi Terdahulu

| Studi & Tahun | Pendekatan Data | Kelebihan | Keterbatasan | Penerapan di Smart Pemira |
| :--- | :--- | :--- | :--- | :--- |
| Oprea *et al.* (2023) [9] | Blockchain Ethereum | Buku besar tak terubah | Biaya gas & operasional node berat | Rantai hash SHA-256 ringan di tabel SQL |
| Chaabane *et al.* (2022) [10] | Blockchain PoA (Raspberry Pi) | Hemat energi di lab | Butuh klaster perangkat khusus | SQLite WAL / Turso LibSQL tanpa klaster |
| Balogun & Ayegbusi (2026) [11] | Web PHP + MySQL | Praktis & cepat untuk kampus | Relasi terpusat tanpa *zero-knowledge* | Isolasi `0:0` `Voter`–`BallotBox` + `hash chain` |
| Singh (2026) [12] | *Blind sig.* & *permissioned ledger* | Verifikasi *end-to-end* | Komputasi klien & ledger kompleks | Klien web ringan + struk 12 karakter |

### 2.5 Perangkat dan Teknologi Pengembangan

- **Basis Data & ORM:** Prisma ORM 6.11.1, SQLite (mode WAL), Turso LibSQL (`@libsql/client` & `@prisma/adapter-libsql`).
- **Aplikasi & Validasi:** Next.js 16 (App Router), React 19, TypeScript 5, Zod 4 (`readJson`), Tailwind CSS v4.
- **Kriptografi & Media:** `node:crypto` (CSPRNG, SHA-256, `scrypt`, AES-256-GCM, Ed25519), WebCrypto API, `sharp` (kompresi foto WebP 3:4 ke BLOB).
- **Pengujian & Laporan:** Vitest 5 (10 suite / 89 uji), `pdf-lib` & `qrcode`.

---

## BAB III PERANCANGAN BASIS DATA DAN SISTEM

### 3.1 Kebutuhan Fungsional dan Non-Fungsional Database

**Kebutuhan Fungsional (KF1–KF6):**
- **KF1 — Manajemen DPT & Kandidat:** Impor CSV anti-duplikasi NIM (`@@unique`), pengelolaan paslon DPM/BEM/HIMA, serta penyimpanan foto biner WebP 3:4 (`CandidatePhoto`).
- **KF2 — Penerbitan & Scoping Token:** Pembuatan token CSPRNG 6 karakter (`tokenHash` unik), TTL 10 menit, dan pembatasan wilayah TPS per petugas PPUR.
- **KF3 — Penyimpanan Suara Anonim & Re-vote:** Penulisan 3 surat suara dalam satu `$transaction`, peningkatan `voteVersion`, dan fitur *Kunci Suaraku* (`lockedAt`).
- **KF4 — Rantai Hash & Audit Log:** Pembaruan `Tps.lastChainHash` berantai SHA-256 + pencatatan peristiwa *append-only* di `AuditLog` bebas pilihan kandidat.
- **KF5 — Vault Lock & Rekapitulasi Pleno:** Penguncian endpoint hasil (`HTTP 423`) hingga `plenoUnlocked = true`, agregasi *latest-ballot-wins*, serta resolusi calon tunggal (>50%).
- **KF6 — Pengesahan, Arsip & Pembatas Laju:** Penyimpanan tanda tangan multi-sig Ed25519 (`ElectionSetting`), kapsul arsip (`ElectionArchive`), tiket sengketa (`ElectionIncident`), dan *rate limit* persisten (`RateLimitBucket`).

**Kebutuhan Non-Fungsional (KNF1–KNF4):**
- **KNF1 — Isolasi *Zero-Knowledge*:** Nol kolom `voterId`/`nim` di `BallotBox` dan `VotingToken`; `pendingTokenHash` wajib di-`NULL`-kan secara atomik saat suara masuk.
- **KNF2 — Integritas & ACID:** Transaksi penulisan suara bebas kondisi balapan, nol pecahan rantai (*hash-chain fork*), dan validasi skema Zod di seluruh mutasi API.
- **KNF3 — Kinerja & Indeks:** Indeks komposit pada kueri panas (`BallotBox`, `VotingToken`, `AuditLog`) agar verifikasi dan rekapitulasi tetap responsif.
- **KNF4 — Keamanan Akses:** Kata sandi di-hash `scrypt`, rahasia 2FA TOTP terenkripsi AES-256-GCM, dan rute usang `/api/kiosk/*` mengembalikan `HTTP 410 Gone`.

### 3.2 Entity Relationship Diagram (ERD) Zero-Knowledge

Diagram ERD lengkap 13 entitas disematkan sebagai gambar beresolusi tinggi (`erd-smart-pemira-zk.png`, 3200×2027 px) pada dokumen Word (`Gambar 1`), dirender langsung dari `prisma/schema.prisma` menggunakan skrip `scripts/generate-erd-png.ts` (`sharp`).

### 3.3 Kamus Data Ringkas, Constraint, dan Indexing

Skema terdiri dari **13 model Prisma**: `StudyProgram`, `Tps`, `Voter`, `VotingToken`, `BallotBox`, `Candidate`, `CandidatePhoto`, `AuditLog`, `ElectionIncident`, `ElectionSetting`, `ElectionArchive`, `Operator`, dan `RateLimitBucket`. Sorotan perancangan kunci mencakup:
- **Relasi `0:0` (*Zero-Knowledge Barrier*):** Tidak ada FK dari `Voter` ke `VotingToken` maupun `BallotBox`.
- **Jembatan Transien Terhapus:** `Voter.pendingTokenHash` diisi saat penerbitan token dan dikosongkan (`NULL`) pada transaksi atomik yang sama saat surat suara di-*commit*.
- **Constraint Unik Strategis:** `Voter.nim`, `Tps.chainSalt`, `VotingToken.tokenHash`, `CandidatePhoto(candidateId, role)` + `ON DELETE CASCADE`, `ElectionIncident.ticketNumber`, `ElectionArchive.archiveCode`, dan `Operator.username`.
- **Indeks Komposit Kueri:** `VotingToken(status, expiresAt)`, `BallotBox(tpsId, createdAt)`, `BallotBox(tokenId, voteVersion)`, `AuditLog(event, createdAt)`, dan `ElectionIncident(status, createdAt)`.

### 3.4 Transaksi Atomik ACID 6-Langkah dan Query Agregasi

Setiap pengiriman surat suara di `/pemilih` dieksekusi di dalam satu blok transaksi basis data (`prisma.$transaction`):
1. Validasi `tokenHash` aktif (TTL 10 menit untuk akses pertama) atau memenuhi syarat *re-vote* (`lockedAt == null` dan belum `REVOKED`).
2. Pemeriksaan *server-side* bahwa kandidat HIMA sesuai `VotingToken.studyProgramId`.
3. Perhitungan `ballotHash` berantai SHA-256 per TPS dengan *temporal jitter* (30–180 detik).
4. Penyisipan 3 baris `BallotBox` (`DPM`, `PRESMA`, `HIMA`) tanpa kolom identitas + pembaruan `Tps.lastChainHash`.
5. Pembaruan `VotingToken` (`USED`, `revoteCount++`) dan pembersihan `Voter.pendingTokenHash = NULL`, `hasVoted = true`, `status = "SUDAH_MEMILIH"`.
6. Penulisan `AuditLog` (`BALLOT_SUBMITTED`, tanpa nama kandidat) serta pengembalian kode struk 12 karakter (awalan `ballotHash`).

Pada tahap rekapitulasi pleno, query agregasi *latest-ballot-wins* mengelompokkan baris `BallotBox` berdasarkan `tokenId` (mengecualikan token berstatus `REVOKED`) lalu mengambil **hanya** baris dengan `voteVersion` tertinggi per kategori. Untuk kategori calon tunggal, hasil bernilai `TERPILIH` jika suara sah kandidat `> 50%` dan `MANDAT_KEMBALI_KE_MUSYAWARAH_MAHASISWA` jika `≤ 50%`.

### 3.5 Pratinjau Antarmuka Utama

Dokumen Word memuat 3 tangkapan layar utama v2 di Bab III (`pemira-v2-login.png`, `pemira-v2-booth-mobile.png`, `pemira-v2-verifikasi.png`) dan galeri lengkap 17 tangkapan layar modul tambahan pada **Lampiran 2** (total **22 gambar** termasuk ERD dan diagram transaksi).

---

## BAB IV RENCANA PENGUJIAN DAN JADWAL PENGERJAAN

### 4.1 Rencana dan Hasil Pengujian Database

| Kode | Suite Uji | Fokus Verifikasi Basis Data | Hasil Tercatat |
| :--- | :--- | :--- | :--- |
| UJ-01 | `token.test.ts` | Format CSPRNG 6-karakter, alfabet Crockford, hashing SHA-256 | Lulus |
| UJ-02 | `ballot-service.test.ts` | Transaksi atomik, *re-vote* `latest-ballot-wins`, *Kunci Suaraku*, isolasi prodi | Lulus |
| UJ-03 | `hash-chain.test.ts` | Verifikasi rantai SHA-256 & deteksi manipulasi 1 blok | Lulus |
| UJ-04 | `receipt.test.ts` | Pencarian prefiks struk 12 karakter pada `BallotBox.ballotHash` | Lulus |
| UJ-05 | `rate-limit.test.ts` | Jendela waktu & *lockout* persisten pada `RateLimitBucket` | Lulus |
| UJ-06 | `totp.test.ts` | Enkripsi AES-256-GCM & hash `scrypt` kode cadangan `Operator` | Lulus |
| UJ-07 | `ba-signing.test.ts` & `multisig.test.ts` | Kanonikal & verifikasi tanda tangan Ed25519 Berita Acara | Lulus |
| UJ-08 | `panwaslu-triage.test.ts` & `alerts.test.ts` | Hak akses & logika tiket sengketa `ElectionIncident` | Lulus |

Total pengujian otomatis: **10 file suite / 89 kasus uji Vitest**.

### 4.2 Jadwal Pengerjaan Kelompok (8 Minggu)

| Fase | Minggu | Aktivitas Utama | Luaran |
| :--- | :---: | :--- | :--- |
| 1. Analisis & Desain DB | 1–2 | Studi aturan Pemira, perancangan ERD 13 entitas, normalisasi & kamus data | ERD, `schema.prisma`, proposal |
| 2. Implementasi Inti | 3–5 | Migrasi Prisma Dual-Mode, transaksi atomik 6-langkah, BLOB WebP, `AuditLog`, `RateLimitBucket` | Backend API & skema aktif |
| 3. Pengujian Integritas | 6–7 | Uji unit Vitest (89 uji), simulasi *re-vote*, uji tamper rantai hash, integrasi UI | Laporan uji lulus |
| 4. Dokumentasi & Demo | 8 | Finalisasi proposal/laporan, galeri tangkapan layar, dan presentasi akhir semester 3 | Berkas final & demo aplikasi |

### 4.3 Pembagian Tugas Tim Kelompok

Kelompok terdiri dari enam mahasiswa Program Studi TRPL Poltek CWE dengan **Felich Pehagasa Ginting (202515026)** sebagai **Project Manager** dan lima rekan lainnya berstatus **Anggota** (rincian pembagian teknis per modul akan diperbarui saat pelaksanaan berjalan).

---

## DAFTAR PUSTAKA

Format IEEE bernomor `[1]`–`[12]` sesuai urutan kemunculan pada naskah:
1. UUD IKM Poltek CWE & Ketetapan DPM No. 005/DPM-CWE/KEP/VII/2024 (2024).
2. A. Silberschatz, H. F. Korth, and S. Sudarshan, *Database System Concepts*, 7th ed. McGraw-Hill, 2020.
3. M. Kleppmann, *Designing Data-Intensive Applications*. O'Reilly Media, 2017.
4. D. Springall *et al.*, "Security Analysis of the Estonian Internet Voting System," *Proc. ACM CCS*, 2014, pp. 703–715.
5. NIST, "Secure Hash Standard (SHS)," FIPS PUB 180-4, Aug. 2015.
6. E. Barker and J. Kelsey, "Recommendation for Random Number Generation," NIST SP 800-90A Rev. 1, Jun. 2015.
7. S. Josefsson and I. Liusvaara, "Edwards-Curve Digital Signature Algorithm (EdDSA)," IETF RFC 8032, Jan. 2017.
8. D. M'Raihi *et al.*, "TOTP: Time-Based One-Time Password Algorithm," IETF RFC 6238, May 2011.
9. S.-V. Oprea *et al.*, "Conceptual Architecture of a Blockchain Solution for E-Voting...," *IEEE Access*, vol. 11, pp. 18461–18474, Feb. 2023.
10. F. Chaabane *et al.*, "Low Power Blockchained E-Vote Platform for University Environment," *Future Internet*, vol. 14, no. 9, Art. no. 269, Sep. 2022.
11. A. B. Balogun and O. A. Ayegbusi, "Web-Based E-Voting System for Student Union Elections...," *IJASER*, vol. 7, no. 2, pp. 68–85, 2026.
12. P. K. Singh, "D-Voting: An End-to-End Verifiable Electronic Voting System...," Tech. Rep., 2026.

---

## LAMPIRAN

- **Lampiran 1:** Potongan Skema Basis Data Inti (`prisma/schema.prisma`) untuk model `Tps`, `Voter`, `VotingToken`, `BallotBox`, `CandidatePhoto`, dan `RateLimitBucket`.
- **Lampiran 2:** Galeri Tangkapan Layar Lengkap Modul Sistem Smart Pemira (17 gambar tambahan melengkapi Gambar 3–5 pada Bab III).
