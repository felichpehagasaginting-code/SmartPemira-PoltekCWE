# Panduan Deployment Smart Pemira (Turso + Vercel)

Panduan langkah demi langkah mendeploy **Smart Pemira — Poltek CWE** secara gratis menggunakan **Turso** (SQLite Cloud) dan **Vercel** (Serverless Next.js Hosting).

---

## 1. Buat Database di Turso (Gratis)

1. Buka [turso.tech](https://turso.tech) dan masuk (*Sign in*) menggunakan akun GitHub Anda.
2. Di dashboard Turso, klik **Create Database**:
   - Nama database: `smart-pemira` (atau nama pilihan Anda).
   - Pilih lokasi server terdekat (misalnya: `Singapore (sin)`).
3. Setelah database dibuat, buka tab database untuk mendapatkan:
   - **Database URL**: contoh `libsql://smartpemira-[org].turso.io`
   - **Auth Token**: klik tombol **Create Token** / **Generate Token**, lalu salin token yang muncul.

---

## 2. Inisialisasi Skema & Data ke Turso

Project ini sudah dilengkapi skrip otomatis `scripts/push-turso.ts` yang menjalankan pembuatan tabel (DDL) dan pengisian data awal (seeding) sekaligus.

Jalankan perintah berikut di terminal komputer lokal Anda:

### PowerShell (Windows):
```powershell
$env:TURSO_DATABASE_URL="libsql://<NAMA-DB>-<ORG>.turso.io"
$env:TURSO_AUTH_TOKEN="<TOKEN_TURSO_ANDA>"

npm run db:turso:push
```

### Bash (macOS / Linux):
```bash
TURSO_DATABASE_URL="libsql://<NAMA-DB>-<ORG>.turso.io" \
TURSO_AUTH_TOKEN="<TOKEN_TURSO_ANDA>" \
npm run db:turso:push
```

Skrip ini akan secara otomatis:
1. Membaca `prisma/schema.prisma` dan menghasilkan DDL SQL.
2. Mengeksekusi pembuatan seluruh tabel dan indeks ke Turso cloud.
3. Melakukan seeding data awal (5 Program Studi, 5 TPS online dengan rantai hash, 14 Kandidat, 44 DPT Pemilih, dan akun operator demo).

---

## 3. Deploy ke Vercel (Gratis)

1. Masuk ke [vercel.com](https://vercel.com) menggunakan akun GitHub Anda.
2. Klik tombol **Add New...** -> **Project**.
3. Pilih repositori **`SmartPemira-PoltekCWE`** dari daftar repositori GitHub Anda, lalu klik **Import**.
4. Pada bagian **Configure Project**:
   - **Framework Preset**: `Next.js` (otomatis terdeteksi).
   - **Root Directory**: `./` (default).
   - **Build Command**: `npm run vercel-build` (atau biarkan default Vercel).
5. Buka bagian **Environment Variables** dan tambahkan 3 variabel berikut:

| Key | Value | Keterangan |
|---|---|---|
| `TURSO_DATABASE_URL` | `libsql://<NAMA-DB>-<ORG>.turso.io` | URL database Turso Anda |
| `TURSO_AUTH_TOKEN` | `<TOKEN_TURSO_ANDA>` | Token autentikasi Turso |
| `DATABASE_URL` | `libsql://<NAMA-DB>-<ORG>.turso.io?authToken=<TOKEN>` | Connection string lengkap |
| `BLOB_READ_WRITE_TOKEN` | *(Opsional)* `vercel_blob_rw_...` | Jika diisi, foto paslon diunggah ke Vercel Blob CDN; jika kosong, otomatis memakai Turso BLOB (`CandidatePhoto`) |
| `NEXT_PUBLIC_CHRONICLES_URL` | *(Opsional)* `https://chronicles.dpmcwe.workers.dev` | Tautan kembali ke Portal Parlemen Chronicles (default mengarah ke domain produksi Chronicles) |

6. Klik tombol **Deploy**.
7. Tunggu build selesai (~1-2 menit). Domain produksi saat ini: **`https://smart-pemira-poltek-cwe.vercel.app`** (terhubung dua arah dengan **`https://chronicles.dpmcwe.workers.dev/pemira`** via `NEXT_PUBLIC_CHRONICLES_URL` dan `GET /api/public/portal`).

---

## 4. Kredensial Akses & Verifikasi Pasca-Deploy

Setelah deployment sukses, buka domain Vercel yang diberikan. Sistem langsung siap digunakan dengan kredensial demo berikut:

| Peran | Username | Password | Deskripsi Tugas |
|---|---|---|---|
| **ITPO** | `itpo` | `itpo123` | Administrator Sistem, Monitoring, Reset & Arsip Pemilu |
| **KPUM** | `kpum` | `kpum123` | Dashboard Utama, Import DPT, Pleno Unlock, Berita Acara |
| **PPUR** | `ppur` | `ppur123` | Pos Bantuan, Verifikasi Identitas & Penerbitan Token Pemilih |
| **PANWASLU** | `panwaslu` | `panwaslu123` | Pengawasan Real-Time, Audit Trail Kriptografi, Penanganan Sengketa |
| **SAKSI** | `saksi01` | `saksi123` | Saksi Paslon (Monitoring turnout & hash chain read-only) |

> **Catatan Bilik Suara:** Endpoint lama `/api/kiosk/*` telah dipensiunkan (`410 Gone`). Pemilih mengakses bilik suara online langsung di **`/pemilih`** memakai token 6-karakter CSPRNG dari PPUR.
>
> **Catatan CI yang diketahui (pre-existing):** `scripts/e2e-test.ts:77` masih mencari pemilih prodi `TPTP` sementara `scripts/seed.ts` saat ini hanya memuat 6 DPT `TRPL`; workflow `.github/workflows/backup-scheduled.yml` juga sudah gagal sejak sebelum sinkronisasi tema (perlu pengecekan secret Turso).

---

## 5. Checklist Security Hardening Pra-Hari-H (Wajib!)

Sebelum membuka gerbang pemungutan suara resmi di *production*:

1. **Ganti Seluruh Sandi Default Demo**:
   - Login dengan masing-masing akun (`itpo`, `kpum`, `ppur`, `panwaslu`, `saksi01`) dan klik tombol **SANDI** di navbar atas untuk mengganti password default (`*123`).
   - Atau gunakan akun `itpo` pada tab **Manajemen Operator** untuk mereset sandi petugas (petugas otomatis dipaksa ganti sandi saat login berikutnya).
2. **Aktifkan 2FA TOTP untuk Akun Kritis**:
   - Wajib aktifkan autentikasi dua faktor (**2FA TOTP**) pada akun `kpum`, `itpo`, dan `panwaslu` melalui dialog pengaturan keamanan agar akses pembukaan Pleno Vault & Emergency Freeze terlindungi lapis kedua.
3. **Verifikasi Kunci Penandatanganan Ed25519 (Serverless Env)**:
   - Di Vercel (filesystem *read-only*), wajib pasang environment variable **`PEMIRA_BA_PRIVATE_KEY_PEM`** (dan opsional `PEMIRA_BA_PUBLIC_KEY_PEM`) yang diambil dari output `npx tsx scripts/ba-keygen.ts` agar kunci penandatanganan Berita Acara persisten di setiap *cold start*. Cek statusnya di `/api/health` (`crypto.baKeySource: "env"`).
4. **Pastikan Mode Demo Nonaktif di Produksi**:
   - Jangan menyetel `NEXT_PUBLIC_DEMO_MODE=true` di lingkungan produksi agar panel Matriks Akun Demo otomatis tersembunyi di halaman login.
5. **Rate Limiter Lintas Instance (Opsional Redis)**:
   - Sistem mendukung sinkronisasi lockout otomatis ke tabel `RateLimitBucket` di Turso. Untuk trafik sangat tinggi, dapat menambahkan `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`.
6. **Uji Backup & Restore Turso (Otomatis Hari-H)**:
   - Jalankan `npm run db:turso:backup --sync-local` secara manual sebelum hari-H, dan pasang GitHub Secrets (`TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`) agar workflow terjadwal `.github/workflows/backup-scheduled.yml` berjalan otomatis.
