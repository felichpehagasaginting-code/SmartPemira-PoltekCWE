# DOKUMEN DESAIN ANTARMUKA: WIREFRAME, MOCKUP UI/UX & SISTEM DESAIN EDITORIAL BOTANICAL HIBRIDA

## SISTEM E-VOTING SMART PEMIRA — POLITEKNIK KELAPA SAWIT CITRA WIDYA EDUKASI
**Dokumen Referensi**: SP-CWE-DOC-05  
**Klasifikasi**: Rekayasa Antarmuka Pengguna (UI/UX Specification)  
**Versi**: 2.0.0 (Editorial Botanical Hibrida — Selaras Visual Parlemen Chronicles)  
**Arah Estetika**: *Editorial Botanical Hibrida* (Kanvas Linen + Aksen Field & Poppy; Editorial Datar pada Dasbor + Taktil Ringan pada Bilik `/pemilih`)  
**Standar Aksesibilitas**: WCAG 2.1 AA/AAA Contrast Compliance & Anti-AI Slop Manifesto  
**Dasar Yuridis & Desain**: `DESIGN.md` v2.0.0 & `PRD.md` (Ketetapan DPM No. 005/DPM-CWE/KEP/VII/2024)  

---

## DAFTAR ISI
1. [Filosofi Desain & Manifesto Anti-AI Slop](#1-filosofi-desain--manifesto-anti-ai-slop)
2. [Arsitektur Tema Ganda (Dual-Environment Theme)](#2-arsitektur-tema-ganda-dual-environment-theme)
3. [Sistem Identitas Warna & Multi-Ballot Color-Coding](#3-sistem-identitas-warna--multi-ballot-color-coding)
4. [Sistem Tipografi & Skala Teks Presisi](#4-sistem-tipografi--skala-teks-presisi)
5. [Spesifikasi Komponen Hybrid (Tactile Neo-Brutalism vs Bento Editorial)](#5-spesifikasi-komponen-hybrid-tactile-neo-brutalism-vs-bento-editorial)
6. [Arsitektur Wireframe Antarmuka Sistem (Low-Fidelity & Structural Layout)](#6-arsitektur-wireframe-antarmuka-sistem-low-fidelity--structural-layout)
   - 6.1 [Wireframe Kiosk Bilik Suara (Touchscreen Ergonomics)](#61-wireframe-kiosk-bilik-suara-touchscreen-ergonomics)
   - 6.2 [Wireframe Meja Registrasi PPUR (Split Bento 60:40)](#62-wireframe-meja-registrasi-ppur-split-bento-6040)
   - 6.3 [Wireframe Dashboard Komisioner KPUM](#63-wireframe-dashboard-komisioner-kpum)
   - 6.4 [Wireframe Live Audit Panwaslu & Layar Pleno](#64-wireframe-live-audit-panwaslu--layar-pleno)
7. [Katalog Mockup Visual Lengkap & Ulasan Interaksi](#7-katalog-mockup-visual-lengkap--ulasan-interaksi)
   - 7.1 [Modul Autentikasi Terpadu & RBAC Petugas](#71-modul-autentikasi-terpadu--rbac-petugas)
   - 7.2 [Modul Meja Registrasi PPUR & Slip Token Digital](#72-modul-meja-registrasi-ppur--slip-token-digital)
   - 7.3 [Modul Kiosk Bilik Suara (Multi-Ballot Wizard & Kotak Kosong)](#73-modul-kiosk-bilik-suara-multi-ballot-wizard--kotak-kosong)
   - 7.4 [Modul Sidang Pleno, Tallying & Berita Acara Elektronik](#74-modul-sidang-pleno-tallying--berita-acara-elektronik)
   - 7.5 [Modul Live Audit Monitor Panwaslu & Rantai Hash](#75-modul-live-audit-monitor-panwaslu--rantai-hash)
   - 7.6 [Modul Portal Publik & Verifikasi Struk Mandiri](#76-modul-portal-publik--verifikasi-struk-mandiri)
8. [Matriks Kepatuhan Aksesibilitas (WCAG AAA) & Micro-Interactions](#8-matriks-kepatuhan-aksesibilitas-wcag-aaa--micro-interactions)
9. [Penerapan 10 Prinsip Heuristik Usability Jakob Nielsen](#9-penerapan-10-prinsip-heuristik-usability-jakob-nielsen)

---

## 1. Filosofi Desain & Manifesto Anti-AI Slop

### 1.1 Visi Estetika: Perpaduan Kearifan Kelapa Sawit & Ketegasan Demokrasi Digital
Politeknik Kelapa Sawit Citra Widya Edukasi (Poltek CWE) adalah institusi pendidikan tinggi vokasi kelapa sawit terdepan di Indonesia. Antarmuka **Smart Pemira** dirancang secara khusus untuk memancarkan identitas kultural institusi perkebunan yang dipadukan dengan standar rekayasa perangkat lunak internasional.

Pendekatan desain yang diterapkan pada produksi v2.0 adalah **Editorial Botanical Hibrida** (selaras secara visual dengan bahasa desain ekosistem Parlemen Chronicles Poltek CWE):
1. **Hangat, Terang & Kredibel**: Menggantikan latar putih steril dengan kanvas kertas hangat **Linen** (`#F1EBE0`) dan permukaan kartu **Lembar** (`#FBF7F0`), dipadukan tinta gelap **Tinta** (`#1E1B18`, rasio kontras $14.45:1$), aksen institusional hijau kebun **Field** (`#22301F`), serta aksen penegas **Poppy** (`#D9472B` grafis / `#A8341F` teks & tombol, kontras $5.57:1$).
2. **Taktil Ringan di Bilik Suara (`/pemilih`)**: Pada layar pemilih BYOD, kartu kandidat dan tombol keputusan memakai garis tepi jelas (`1.5px`) dan bayangan offset ringan (`2px 2px`) sehingga pemilih merasakan kepastian fisik saat memilih tanpa terlihat berat atau berantakan di layar smartphone 375px.
3. **Kerapian Editorial Datar (*Flat Editorial*)**: Pada panel kerja panitia (PPUR, KPUM, Monitor Panwaslu, dan Portal Verifikasi), antarmuka menggunakan batas tipis `1px solid #D7CEC0` (*Garis*) tanpa bayangan jatuh, memprioritaskan hierarki tipografi dan keterbacaan tabel angka (`tabular-nums`).

### 1.2 Doktrin Anti-AI Slop (Pantangan Mutlak Desain)
Untuk memastikan antarmuka terasa dirancang oleh perancang manusia dan bukan hasil generik LLM, proyek Smart Pemira menetapkan 7 pantangan mutlak:
* ❌ **TIDAK ADA Gradasi Ungu-Biru Neon SaaS**: Dilarang menggunakan gradien linier sintetis (*cyberpunk violet/blue*) pada latar belakang, tombol, maupun kartu.
* ❌ **TIDAK ADA Latar Putih Buta (#FFFFFF) sebagai Kanvas**: Warna dasar halaman adalah **Linen** (`#F1EBE0`) dengan permukaan kartu **Lembar** (`#FBF7F0`).
* ❌ **TIDAK ADA Bayangan Blur Kabur**: Dilarang menggunakan `box-shadow: 0 20px 25px rgba(0,0,0,0.15)` yang kotor. Gunakan garis border tipis `1px solid #D7CEC0` di dasbor atau bayangan taktil ringan `2px 2px 0px` khusus di bilik `/pemilih`.
* ❌ **TIDAK ADA Kartu Seragam 3 Kolom Monoton**: Tata letak memiliki variasi bobot visual yang membedakan kartu paslon, opsi Suara Kosong/Kotak Kosong, dan panel status.
* ❌ **TIDAK ADA Glassmorphism Berlebihan**: Dilarang menerapkan *backdrop-blur* berlapis yang mengaburkan teks dan menurunkan kontras keterbacaan.
* ❌ **TIDAK ADA Teks Klise AI**: Dilarang menggunakan kalimat promosi kosong; gunakan bahasa instruktif, lugas, dan konkret (*"Masukkan 6 karakter token dari petugas PPUR"*, *"Suara Anda tercatat di rantai hash prodi"*).
* ❌ **TIDAK ADA Ikon Dekoratif Tanpa Makna**: Setiap ikon harus memiliki fungsi semantik (indikator status, navigasi, atau validasi) serta atribut `aria-hidden="true"` bila dekoratif.

---

## 2. Arsitektur Tema Editorial Terang Terpadu (Unified Light Editorial)

Pada versi produksi v2.0, seluruh lingkungan operasional Smart Pemira — mulai dari bilik pemilih `/pemilih`, meja registrasi PPUR, dashboard komisioner KPUM, portal verifikasi `/verifikasi` & `/cek-struk`, hingga **Monitor Panwaslu & Layar Pleno** — disatukan di bawah satu kanvas terang hangat **Linen** (`#F1EBE0`). Pendekatan ini dipilih berdasarkan uji keterbacaan di ruang sidang terang kampus (proyektor siang hari) dan konsistensi identitas visual institusi, menggantikan tema gelap lama (*Obsidian Forest*) yang menyilaukan atau memantulkan cahaya ruangan.

> **Catatan Arsip Visual**: Beberapa tangkapan layar historis di Bab 7 (dari siklus uji v1.0) masih memperlihatkan tema lama sebelum migrasi ke Editorial Botanical Hibrida v2.0; rujukan warna, tipografi, dan komponen aktif produksi mengacu penuh pada tabel token v2.0 di Bab 2–5.

### 2.1 Spesifikasi Token Warna Editorial Botanical Hibrida (Aktif Produksi)

| Token Warna | Nilai HEX | Nama Visual | Karakter & Penggunaan Spesifik |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` / `--linen` | `#F1EBE0` | **Linen** | Kanvas utama seluruh halaman publik, bilik `/pemilih`, dan dasbor panitia. |
| `--bg-surface` / `--lembar` | `#FBF7F0` | **Lembar** | Permukaan kartu kandidat, panel modal dialog, dan kontainer tabel DPT. |
| `--bg-subtle` | `#E7DFD1` | **Linen Dalam** | Latar belakang input nonaktif, header tabel, dan area sekunder. |
| `--text-primary` / `--tinta` | `#1E1B18` | **Tinta** | Teks judul, nama paslon, border tegas bilik (rasio kontras $14.45:1$ di Linen). |
| `--text-secondary` / `--redam`| `#554E45` | **Redam** | Teks deskripsi visi-misi, sub-label petunjuk, dan timestamp (kontras $6.91:1$). |
| `--border-subtle` / `--garis` | `#D7CEC0` | **Garis** | Garis batas tipis `1px` antar sel tabel dan kartu editorial datar. |
| `--accent-field` | `#22301F` | **Field** | Warna aksen primer institusional (rasio kontras $12.34:1$ dengan teks `#F6F1E6`). |
| `--accent-poppy-graphic` | `#D9472B` | **Poppy (Grafis)** | Khusus aksen grafis/dekoratif non-teks (ikon penanda, indikator bar). |
| `--accent-poppy` | `#A8341F` | **Poppy (Teks/Tombol)** | Warna teks & tombol tindakan penting (kontras $5.57:1$ di Linen; $5.87:1$ dgn `#F6F1E6`). |
| `--status-pass` | `#2D6A4F` | **Lulus / Sah** | Status rantai hash valid, struk terverifikasi, dan hak pilih selesai. |
| `--status-fail` | `#9B2C2C` | **Gagal / Darurat** | Status error validasi, *Emergency Freeze*, dan pencabutan token. |

---

## 3. Sistem Identitas Warna & Multi-Ballot Color-Coding (Muted Botanical WCAG AA)

Pemilih di Poltek CWE menerima 3 surat suara berurutan (**DPM → BEM/Presma → HIMA Prodi**) ditambah opsi **Suara Kosong**. Seluruh 8 pasangan warna surat suara telah dikalibrasi ke palet **Muted Botanical** yang serasi dengan kanvas Linen dan terverifikasi lulus WCAG AA ($\ge 5.47:1$) dibantu fungsi helper `textOn()` untuk pemilihan warna teks otomatis:

### 3.1 Detail Palet Multi-Ballot & Rasio Kontras Terverifikasi

| Kategori Pemilihan | Nama Warna Resmi | Kode Primer HEX | Soft Tint Background | Kontras Teks (WCAG) | Karakter Simbolik |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **1. DPM (Legislatif Mahasiswa)**| **Field Deep** | `#22301F` | `#E4E8DF` | $12.34:1$ (`#F6F1E6` di Primer) | Ketenangan konstitusional & pengawasan yuridis. |
| **2. BEM (Presma & Wapresma)** | **Canopy Green** | `#3A5236` | `#E6ECE3` | $8.42:1$ (`#F6F1E6` di Primer) | Kepemimpinan eksekutif tertinggi kampus. |
| **3. HIMA TPTP / BKS** | **Poppy Terracotta** | `#A8341F` | `#F7E7E2` | $5.87:1$ (`#F6F1E6` di Primer) | Tanah merah perkebunan kelapa sawit agraris. |
| **4. HIMA TPHP** | **Roasted Ochre** | `#8C5A1B` | `#F6ECDD` | $5.52:1$ (`#F6F1E6` di Primer) | Minyak kelapa sawit olahan & energi industri. |
| **5. HIMA MANLOG** | **Harbor Slate Blue** | `#2E4A6B` | `#E5EBF2` | $8.76:1$ (`#F6F1E6` di Primer) | Rantai pasok dan presisi logistik pergudangan. |
| **6. HIMA Bisnis Daring (BD)** | **Deep Teal Leaf** | `#245550` | `#E3ECEA` | $8.11:1$ (`#F6F1E6` di Primer) | Ekosistem bisnis digital agribisnis berkelanjutan. |
| **7. HIMA TRPL** | **Muted Plum Ink** | `#5D3A6A` | `#EFE9F2` | $8.95:1$ (`#F6F1E6` di Primer) | Rekayasa perangkat lunak modern & keandalan sistem. |
| **8. Opsi SUARA / KOTAK KOSONG**| **Warm Charcoal** | `#4A433C` | `#ECE7DD` | $9.41:1$ (`#F6F1E6` di Primer) | Netralitas mutlak tanpa keberpihakan politik. |

---

## 4. Sistem Tipografi & Skala Teks Presisi (Self-Hosted Offline-Safe)

Untuk menjamin tampilan identik 100% saat pemungutan suara berlangsung di jaringan kampus tanpa ketergantungan Google Fonts CDN, seluruh 3 keluarga huruf disajikan secara lokal (**self-hosted `.woff2`** di `src/app/fonts/`) ditambah system monospace `tabular-nums`:

```
[ Playfair Display 600 ] -->  Heading Display Editorial & Judul Utama Hero
[ Bricolage Grotesque ]  -->  Heading Antarmuka, Nomor Urut Paslon, Judul Kartu
[ Plus Jakarta Sans ]    -->  Body Text, Visi-Misi, UI Controls, Label Formulir
[ System Monospace ]     -->  Token 6-Karakter, Struk 12-Karakter, NIM, SHA-256 Hash (tabular-nums)
```

### 4.1 Hierarki & Skala Ukuran Huruf (Typographic Scale)

| Level Antarmuka | Family Token | Ukuran (CSS / Rem) | Weight | Line Height | Tracking | Karakteristik Penggunaan |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **Ballot Number** | `--font-heading` (`Bricolage`) | `48px` (`3.0rem`) | `700` | `1.0` | `-0.03em` | Nomor urut paslon `01`, `02` di kartu coblos `/pemilih`. |
| **Token Display Giant** | `font-mono` | `40px` (`2.5rem`) | `700` | `1.1` | `+0.16em` | Tampilan 6-karakter token di slip PPUR & gerbang `/pemilih`. |
| **H1 Editorial Hero**| `--font-serif` (`Playfair`) | `36px` (`2.25rem`)| `600` | `1.15`| `-0.02em` | Judul utama portal publik dan sidang pleno. |
| **H2 Section / Ballot** | `--font-heading` (`Bricolage`) | `24px` (`1.5rem`) | `700` | `1.25`| `-0.02em` | Judul surat suara (e.g., "Surat Suara DPM"). |
| **H3 Candidate Name** | `--font-heading` (`Bricolage`) | `20px` (`1.25rem`)| `700` | `1.3` | `-0.01em` | Nama lengkap calon ketua/wakil. |
| **Body Large (Petunjuk)**| `--font-sans` (`Plus Jakarta`) | `16px` (`1.0rem`)| `500` | `1.5` | `0.00em` | Panduan langkah pemilih di layar bilik `/pemilih`. |
| **Body Base (Tabel DPT)**| `--font-sans` (`Plus Jakarta`) | `15px` (`0.9375rem`) | `400` | `1.6` | `0.00em` | Isi tabel DPT, visi misi, deskripsi sengketa. |
| **UI Button & Action** | `--font-sans` (`Plus Jakarta`) | `15px` (`0.9375rem`)| `600` | `1.2` | `+0.01em` | Label tombol aksi (*sentence case*). |
| **Mono Data & Hash** | `font-mono` | `13px` (`0.8125rem`)| `500` | `1.4` | `+0.02em` | `tabular-nums` untuk hash SHA-256, kode struk, dan NIM. |

---

## 5. Spesifikasi Komponen Hybrid (Taktil Ringan Bilik vs Editorial Datar Dasbor)

Smart Pemira menerapkan dua dialek komponen yang terkalibrasi sesuai konteks perangkat pengguna:

### 5.1 Dialek A: *Taktil Ringan* (Bilik Suara BYOD `/pemilih`)
* **Karakter**: Tegas, ergonomis untuk layar smartphone 375px maupun tablet/desktop, memberi kepastian sentuh tanpa bobot visual berlebihan.
* **Garis Tepi**: `border-[1.5px] border-[#1E1B18]` (atau warna aksen surat suara saat terpilih).
* **Sudut Kelengkungan**: `rounded-[12px]`.
* **Fisika Bayangan**: Offset ringan `shadow-[2px_2px_0px_#1E1B18]` yang turun halus saat ditekan (`active:translate-x-[1px] active:translate-y-[1px]`).
* **Target Sentuh Ergonomis**: Tinggi minimal tombol tindakan **`44px`–`52px`** dengan kontras teks otomatis melalui helper `textOn()`.

### 5.2 Dialek B: *Editorial Datar* (Portal Publik, PPUR, KPUM, Monitor Panwaslu, Verifikasi)
* **Karakter**: Tenang, rapi, memprioritaskan keterbacaan tabel DPT, metrik partisipasi, rantai hash, dan formulir kerja panitia.
* **Garis Tepi**: `border border-[#D7CEC0]` (*Garis*).
* **Sudut Kelengkungan**: `rounded-[10px]`.
* **Fisika Bayangan**: Bersih tanpa bayangan jatuh (*zero drop shadow*), memanfaatkan kontras permukaan **Lembar** (`#FBF7F0`) di atas kanvas **Linen** (`#F1EBE0`).
* **Kerapian Angka**: Seluruh kolom numerik menggunakan `font-mono tabular-nums` agar rata vertikal.

---

## 6. Arsitektur Wireframe Antarmuka Sistem (Low-Fidelity & Structural Layout)

### 6.1 Wireframe Kiosk Bilik Suara (Touchscreen Ergonomics)
Antarmuka Kiosk Bilik Suara (`/bilik`) dirancang untuk berjalan dalam mode layar penuh (*fullscreen kiosk mode*) tanpa bilah navigasi peramban dan tanpa scrolling vertikal pada resolusi standar ($1280 \times 800$ atau $1920 \times 1080$).

```
+---------------------------------------------------------------------------------------------------+
| [LOGO CWE] SMART PEMIRA 2026   |   SURAT SUARA 1 DARI 3: PRESMA & WAPRESMA   |   SISA WAKTU: [08:42] |
+---------------------------------------------------------------------------------------------------+
|  Petunjuk: Sentuh salah satu kartu pasangan calon di bawah ini, lalu tekan tombol "Lanjutkan".    |
|                                                                                                   |
|  +------------------------------------+   +------------------------------------+                  |
|  | [01] TROPIC GREEN ACCENT           |   | [02] TROPIC GREEN ACCENT           |                  |
|  | +--------------------------------+ |   | +--------------------------------+ |                  |
|  | | [FOTO KETUA]     [FOTO WAKIL]  | |   | | [FOTO KETUA]     [FOTO WAKIL]  | |                  |
|  | +--------------------------------+ |   | +--------------------------------+ |                  |
|  | AHMAD FAUZI & SITI NURHALIZA       |   | BAYU PRATAMA & DEA ANANDA         |                  |
|  | Budidaya Kelapa Sawit (2024)       |   | Teknologi Rekayasa PL (2024)       |                  |
|  |                                    |   |                                    |                  |
|  | VISI: "Mewujudkan BEM CWE Tangguh" |   | VISI: "Digitalisasi Kampus Inovatif" |                |
|  | +--------------------------------+ |   | +--------------------------------+ |                  |
|  | | [ ] PILIH PASANGAN CALON 01     | |   | | [ ] PILIH PASANGAN CALON 02     | |                  |
|  | +--------------------------------+ |   | +--------------------------------+ |                  |
|  +------------------------------------+   +------------------------------------+                  |
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
| [KEMBALI KE BERANDA]                                     [LANJUTKAN KE PEMILIHAN DPM ->] (56px)   |
+---------------------------------------------------------------------------------------------------+
```

### 6.2 Wireframe Meja Registrasi PPUR (Split Bento 60:40)
Panel Meja Registrasi (`/ppur`) membagi layar menjadi dua fokus kerja: 60% sisi kiri untuk pencarian dan verifikasi DPT mahasiswa, 40% sisi kanan untuk antrean bilik dan pencetakan slip token bilateral.

```
+---------------------------------------------------------------------------------------------------+
| SMART PEMIRA PPUR | OPERATOR: M. IKHSAN (TPS 01 - TRPL) | STATUS KONEKSI: [ONLINE LAN] [LOGOUT]   |
+---------------------------------------------------------------------------------------------------+
| [PENCARIAN DPT: KETIK NIM ATAU NAMA MAHASISWA / SCAN KTM] [FILTER PRODI: SEMUA]                  |
+--------------------------------------------------------+------------------------------------------+
| TABEL VERIFIKASI PEMILIH (60% LEBAR)                  | PANEL PENERBITAN TOKEN (40% LEBAR)       |
| +----------+--------------------+-------+------------+ | +--------------------------------------+ |
| | NIM      | NAMA MAHASISWA     | PRODI | STATUS     | | | ANTREAN BILIK SUARA SAAT INI         | |
| +----------+--------------------+-------+------------+ | | - Bilik Suara 01 : [TERISI - 04m 12s] | |
| | 23040101 | Dimas Arya Putra   | TRPL  | [CHECK-IN] | | | - Bilik Suara 02 : [KOSONG / SIAP]   | |
| | 23040102 | Sarah Anggraini    | TRPL  | [SUDAH]    | | +--------------------------------------+ |
| | 23040103 | Rizki Ramadhan     | TRPL  | [ANTREAN]  | | | TINDAKAN VERIFIKASI TERPILIH         | |
| +----------+--------------------+-------+------------+ | | Mahasiswa: Dimas Arya Putra          | |
| Halaman 1 dari 12 [1] 2 3 ... [Next]                  | | NIM      : 23040101 (TRPL 2023)        | |
|                                                        | |                                        | |
| [STATISTIK MEJA]                                       | | [ GENERATE TOKEN BILIK SUARA (TTL 10m) ]| |
| DPT Terdaftar: 284 | Hadir: 189 (66.5%) | Sisa: 95     | +--------------------------------------+ |
+--------------------------------------------------------+------------------------------------------+
```

### 6.3 Wireframe Dashboard Komisioner KPUM
Panel KPUM (`/kpum`) memusatkan kontrol pemilihan: pengelolaan master calon, status pembekuan darurat (*Emergency Freeze*), serta gerbang pembukaan brankas pleno (*Pleno Vault Gate*).

```
+---------------------------------------------------------------------------------------------------+
| SMART PEMIRA KPUM | KETUA KPUM: RIAN HIDAYAT | PERIODE: PEMIRA CWE 2026 | [PENGATURAN] [LOGOUT]   |
+---------------------------------------------------------------------------------------------------+
| [STATUS PEMILIHAN: BERLANGSUNG] [EMERGENCY FREEZE: OFF] | [WAKTU MENUJU PENUTUPAN: 01j 45m 20s]   |
+---------------------------------------------------------------------------------------------------+
| BENTO GRID METRIK EKSEKUTIF KPUM                                                                 |
| +---------------------+ +---------------------+ +---------------------+ +---------------------+ |
| | TOTAL DPT RESMI     | | SUARA MASUK (TURNOUT| | STATUS 5 RANTAI TPS | | BRANKAS PLENO VAULT | |
| | 1.240 MAHASISWA     | | 892 SUARA (71.9%)   | | [5/5 VALID SHA-256] | | [LOCKED 423 SECURE] | |
| +---------------------+ +---------------------+ +---------------------+ +---------------------+ |
|                                                                                                   |
| PANEL SIDANG PLENO & BERITA ACARA C-KWE (FR-07)                                                   |
| +-----------------------------------------------------------------------------------------------+ |
| | Gerbang Brankas Suara terkunci sampai pemungutan suara resmi ditutup oleh SK KPUM.            | |
| | Untuk membuka hasil perolehan suara secara serentak, masukkan Kunci Pleno Digital:           | |
| | [INPUT PLENO SESSION KEY.................................] [ BUKA HASIL SUARA PLENO SEKARANG ] | |
| +-----------------------------------------------------------------------------------------------+ |
+---------------------------------------------------------------------------------------------------+
```

### 6.3B Wireframe Tab Manajemen Kandidat & Modal Upload Foto BLOB (KPUM)
Tab **Kandidat** pada Dashboard KPUM menyediakan operasi CRUD penuh serta dialog unggah foto berbasis BLOB (*Turso `CandidatePhoto` / Vercel Blob*) dengan kompresi otomatis HTML5 Canvas 3:4 WebP.

```
+---------------------------------------------------------------------------------------------------+
| MANAJEMEN CALON & PASLON PEMIRA                                        [ + TAMBAH PASLON BARU ]   |
+---------------------------------------------------------------------------------------------------+
| PRESMA & WAPRESMA (BEM)                                                                           |
| +-------------------------------------------+  +-------------------------------------------+      |
| | (01)                            [PRESMA]  |  | (02)                            [PRESMA]  |      |
| | +----------+  +----------+                |  | +----------+  +----------+                |      |
| | | [Foto 1] |  | [Foto 2] |  (Rasio 3:4)   |  | | [Foto 1] |  | [Foto 2] |  (Rasio 3:4)   |      |
| | +----------+  +----------+                |  | +----------+  +----------+                |      |
| | Muhammad Raffi Pratama                    |  | ...                                       |      |
| | [ 📷 Kelola & Foto ]          [ 🗑 Hapus ] |  | [ 📷 Kelola & Foto ]          [ 🗑 Hapus ] |      |
| +-------------------------------------------+  +-------------------------------------------+      |
+---------------------------------------------------------------------------------------------------+

MODAL DIALOG (CandidateFormDialog):
[ Tab: Profil & Visi Misi ]   [ Tab: Foto Anggota Paslon (BLOB) ● ]
  - Slot Foto Ketua / Presma (3:4) -> [ Ganti Foto ] [ Hapus ] -> Kompresi WebP ~50KB -> POST /api/.../photo
  - Slot Foto Wakil / Ketua 1 (3:4) -> [ Unggah Foto ]
  - Slot Foto Ketua 2 (Khusus DPM)  -> [ Unggah Foto ]
```

### 6.4 Wireframe Live Audit Panwaslu & Layar Pleno (Editorial Terang)
Dirancang menggunakan kanvas terang editorial (*Linen* `#F1EBE0` & *Lembar* `#FBF7F0`) agar tetap terbaca tajam di proyektor ruang sidang terang maupun layar laptop pengawas, menampilkan integritas 5 rantai hash secara langsung melalui Server-Sent Events (SSE) dan *snapshot hub*.

```
+---------------------------------------------------------------------------------------------------+
| [PULSE ONLINE] LIVE AUDIT TRAIL PANWASLU | KETUA PANWASLU: HENDRA S. | 100% ONLINE INTEGRITY      |
+---------------------------------------------------------------------------------------------------+
| +-----------------------------+ +-----------------------------+ +-------------------------------+ |
| | TOTAL LOG AUDIT IMMUTABLE   | | INTEGRITAS 5 RANTAI SUARA   | | LAPORAN SENGKETA MASUK        | |
| | 2.678 PERISTIWA TERCATAT    | | 100% VALID (0 BROKEN CHAIN) | | 3 LAPORAN (2 PROSES, 1 SELESAI)| |
| +-----------------------------+ +-----------------------------+ +-------------------------------+ |
|                                                                                                   |
| MONITORING REAL-TIME 5 RANTAI HASH TPS VIRTUAL (SHA-256 INTEGRITY)                                |
| +-------+------------------------+-----------+-----------------------------------+--------------+ |
| | PRODI | NAMA TPS VIRTUAL       | SUARA IN  | HEAD BALLOT HASH (64 HEX SHA-256) | STATUS       | |
| +-------+------------------------+-----------+-----------------------------------+--------------+ |
| | TPTP  | TPS ONLINE — TPTP      | 245 Suara | 8f1a...b942                       | [TERVERIFIKASI]|
| | TPHP  | TPS ONLINE — TPHP      | 180 Suara | c302...71e4                       | [TERVERIFIKASI]|
| | MANLOG| TPS ONLINE — MANLOG    | 160 Suara | e549...33aa                       | [TERVERIFIKASI]|
| | BD    | TPS ONLINE — BD        | 112 Suara | 1290...88ff                       | [TERVERIFIKASI]|
| | TRPL  | TPS ONLINE — TRPL      | 195 Suara | a78c...4021                       | [TERVERIFIKASI]|
| +-------+------------------------+-----------+-----------------------------------+--------------+ |
| [LIVE AUDIT STREAM: 11:42:01 - Blok Suara #892 masuk ke Rantai TRPL (ballotHash: a78c...4021)]   |
+---------------------------------------------------------------------------------------------------+
```

---

## 7. Katalog Mockup Visual Lengkap & Ulasan Interaksi (50 Aset Produksi)

Katalog visual berikut mendokumentasikan arsip tangkapan layar produksi aplikasi Smart Pemira yang tersimpan di direktori `assets/`. Catatan: tangkapan layar v1.0 pada katalog ini tetap dipertahankan sebagai jejak historis alur fungsional, sementara implementasi visual aktif produksi v2.0 (Linen `#F1EBE0`, Field `#22301F`, Poppy `#A8341F`, 3 font self-hosted, dan Monitor Panwaslu editorial terang) terdokumentasi di Bab 2–5 serta tangkapan layar terbaru `pemira-v2-*` di direktori `assets/`.

---

### 7.1 Modul Autentikasi Terpadu, Manajemen Operator & RBAC Petugas

Modul ini mengamankan seluruh pintu gerbang sistem menggunakan autentikasi berbasis peran (*Role-Based Access Control* - RBAC) untuk 5 entitas petugas: KPUM, PPUR, Panwaslu, Saksi, dan ITPO. Dilengkapi algoritma kata sandi scrypt berkekuatan tinggi, proteksi brute-force bertingkat, dan autentikasi dua faktor (*Two-Factor Authentication* TOTP RFC 6238).

#### Mockup 7.1.1: Gerbang Login Multi-Peran & Proteksi Sandi
![Halaman Login Petugas](assets/verify-rbac-01-login-page.png)
* **File Aset**: `assets/verify-rbac-01-login-page.png`
* **Ulasan Interaksi & Desain**:
  * Pada rilis produksi v2.0, halaman login menggunakan kanvas **Linen** (`#F1EBE0`), kartu **Lembar** (`#FBF7F0`), dan batas editorial `1px solid #D7CEC0` dengan tombol utama **Field** (`#22301F`).
  * Bidang input kata sandi dilengkapi toggle intip sandi, indikator aksesibilitas (`focus-visible:ring-2 focus-visible:ring-[#22301F]`), dan di sisi backend diverifikasi dengan `scryptSync(password, salt, 64)`.

#### Mockup 7.1.2: Panel Login Lengkap dengan Matriks Hak Akses
![Layar Penuh Login RBAC](assets/verify-rbac-08-login-fullpage.png)
* **File Aset**: `assets/verify-rbac-08-login-fullpage.png`
* **Ulasan Interaksi & Desain**:
  * Menampilkan informasi yuridis penegasan mandat UUD IKM dan Ketetapan DPM No. 005/DPM-CWE/KEP/VII/2024.
  * Menyajikan matriks pemisahan wewenang secara eksplisit kepada operator sebelum memasuki lingkungan kerja masing-masing.

#### Mockup 7.1.3: Pengamanan Gerbang Login Petugas Meja PPUR
![Gerbang Login Meja PPUR](assets/rbac-01-gate-ppur.png)
* **File Aset**: `assets/rbac-01-gate-ppur.png`
* **Ulasan Interaksi & Desain**:
  * Menampilkan alur login petugas kelompok kerja pendaftaran dan verifikasi pemilih (PPUR) dengan identifikasi meja TPS virtual terikat.
  * Bidang formulir otomatis memvalidasi format nama pengguna dan mengaktifkan tombol masuk hanya ketika kedua isian telah valid.

#### Mockup 7.1.4: Sesi Kerja Terotorisasi Petugas Meja PPUR
![Sesi Kerja Meja PPUR](assets/rbac-02-ppur-logged.png)
* **File Aset**: `assets/rbac-02-ppur-logged.png`
* **Ulasan Interaksi & Desain**:
  * Tampilan verifikasi sesi di mana operator PPUR terautentikasi memiliki akses eksklusif ke modul DPT dan generator token, namun dibatasi dari menu pembukaan pleno atau reset sistem.
  * Bilah atas menampilkan lencana TPS (`TPS ONLINE — TPTP/TRPL`), nama panitia terdaftar, dan status koneksi LAN offline.

#### Mockup 7.1.5: Sesi Kerja Eksekutif Komisioner KPUM
![Sesi Kerja Eksekutif KPUM](assets/rbac-04-kpum-logged.png)
* **File Aset**: `assets/rbac-04-kpum-logged.png`
* **Ulasan Interaksi & Desain**:
  * Konsol eksekutif ketua dan komisioner KPUM yang menyediakan menu terpusat: Verifikasi Berkas Paslon, Pemantauan Partisipasi Mahasiswa, Manajemen Kunci Pleno, dan Penerbitan SK Berita Acara.
  * Desain mengadopsi kartu editorial dengan pemisah garis tipis (`border border-[#D7CEC0]`) dan tipografi `Plus Jakarta Sans`.

#### Mockup 7.1.6: Halaman Utama Komisioner KPUM Pasca-Login
![Halaman Utama KPUM Pasca-Login](assets/verify-rbac-02-kpum-landing.png)
* **File Aset**: `assets/verify-rbac-02-kpum-landing.png`
* **Ulasan Interaksi & Desain**:
  * Dasbor ringkasan instan menyajikan kartu metrik DPT total (1.240 mahasiswa), jumlah surat suara tersimpan di brankas terenkripsi, dan tombol darurat *Emergency Freeze Switch*.
  * Status sistem ditandai dengan warna hijau botani (`#2D6A4F`) yang menandakan seluruh subsistem beroperasi normal.

#### Mockup 7.1.7: Dasbor Administrator Superuser ITPO: Akses Penuh Semua Modul & Segel Reset
![Dasbor Konsol Administrator ITPO](assets/verify-rbac-06-itpo-all-modules.png)
* **File Aset**: `assets/verify-rbac-06-itpo-all-modules.png`
* **Ulasan Interaksi & Desain**:
  * Panel kendali tingkat tertinggi milik Tim ITPO (Teknologi Informasi Pemira Online). Menampilkan pintasan akses cepat ke seluruh 5 subsistem: Meja Registrasi PPUR, Bilik Suara Kiosk, Dasbor KPUM, Live Audit Panwaslu, dan Verifikasi Publik.
  * Memuat tombol kendali operasional kritis "Segel Periode" (*Seal and Archive*) dan "Inisialisasi Periode Baru" yang dilindungi kata sandi master.

#### Mockup 7.1.8: Panel Manajemen Operator: Konfigurasi Akun, 2FA TOTP & Log Sesi
![Panel Manajemen Operator dan 2FA](assets/verify-up-01-operator-panel.png)
* **File Aset**: `assets/verify-up-01-operator-panel.png`
* **Ulasan Interaksi & Desain**:
  * Tabel komprehensif data akun seluruh panitia pemilihan: nama lengkap, peran RBAC, status aktif, penugasan TPS, dan status aktivasi autentikasi dua faktor (2FA TOTP RFC 6238).
  * Dilengkapi fitur reset kata sandi sementara (`mustChangePassword = true`) dan audit waktu login terakhir (`lastLoginAt`).

#### Mockup 7.1.9: Audit Log Keamanan & Aktivitas Login Petugas
![Log Percobaan Login Petugas](assets/verify-auth-01-login-log-card.png)
* **File Aset**: `assets/verify-auth-01-login-log-card.png`
* **Ulasan Interaksi & Desain**:
  * Menampilkan kartu audit riwayat percobaan autentikasi secara kronologis. Merekam status keberhasilan login, kegagalan sandi, waktu server presisi tinggi, dan IP klien.
  * Teks waktu dan metrik disajikan menggunakan format `font-mono tabular-nums` demi keterbacaan vertikal maksimal.

#### Mockup 7.1.10: Proteksi Hak Akses & Penolakan Otorisasi (403 Forbidden)
![Penolakan Akses KPUM oleh Akun PPUR](assets/rbac-03-kpum-denied.png)
* **File Aset**: `assets/rbac-03-kpum-denied.png`
* **Ulasan Interaksi & Desain**:
  * Demonstrasi ketatnya *RBAC Middleware*. Ketika akun dengan peran PPUR mencoba mengakses endpoint eksekutif KPUM (`/kpum`), middleware mengintersepsi permintaan dan menyajikan dialog penolakan ramah namun tegas (*Security Boundary Guard*).
  * Tombol aksi "Kembali ke Meja Kerja PPUR" mengarahkan operator kembali ke zona berwenangnya tanpa memutus sesi aktif.

---

### 7.2 Modul Meja Registrasi PPUR & Slip Token Digital

Modul meja registrasi dioperasikan oleh panitia TPS untuk memverifikasi keabsahan kartu identitas mahasiswa (KTM), memeriksa status daftar pemilih tetap (DPT), dan menerbitkan slip token bilik suara sekali pakai (*ephemeral single-use token*).

#### Mockup 7.2.1: Dasbor Meja Registrasi PPUR (Split Bento 60:40)
![Landing Meja PPUR](assets/verify-rbac-04-ppur-landing.png)
* **File Aset**: `assets/verify-rbac-04-ppur-landing.png`
* **Ulasan Interaksi & Desain**:
  * Menerapkan arsitektur layout Split Bento: 60% sisi kiri didedikasikan untuk penelusuran DPT mahasiswa secara instan, 40% sisi kanan untuk antrean bilik dan pencetakan slip token.
  * Kotak pencarian mendukung input instan pemindai barcode KTM fisik maupun pengetikan nama/NIM dengan respons $< 50\text{ ms}$.
  * Lencana status pemilih menggunakan warna semantik tegas: Merah Bata untuk `BELUM_MEMILIH`, Kuning Mustard untuk `DALAM_ANTREAN`, dan Hijau Botani untuk `SUDAH_MEMILIH`.

#### Mockup 7.2.2: Slip Cetak Token Bilik Suara Digital (Ephemeral TTL 10 Menit)
![Slip Token Bilik Suara](assets/shot-02-token-slip.png)
* **File Aset**: `assets/shot-02-token-slip.png`
* **Ulasan Interaksi & Desain**:
  * Modal konfirmasi penerbitan token yang muncul otomatis seketika mahasiswa diverifikasi.
  * Menampilkan **Token 6-Karakter Alfanumerik Raksasa** (misalnya `X7K9P2`) disusun dari alfabet bebas ambiguitas Crockford-Base32 (tanpa angka 0, huruf O, angka 1, dan huruf I).
  * Countdown visual menunjukkan masa berlaku token selama 10 menit (*TTL 10 Menit*) dengan warna aksen *Sunbaked Terracotta* (`#E05A47`).
  * Tombol aksi "Cetak Slip Termal" memicu dialog printer kasir POS 58mm untuk mencetak bukti fisik yang dibawa pemilih ke bilik suara.

#### Mockup 7.2.3: Slip Token dengan QR Code Resolusi Tinggi
![Slip Token QR Code Online](assets/verify-online-03-ppur-slip-qr.png)
* **File Aset**: `assets/verify-online-03-ppur-slip-qr.png`
* **Ulasan Interaksi & Desain**:
  * Format slip digital berdensitas tinggi yang memuat kode matriks QR Code SVG bebas distorsi optik, memungkinkan pemilih memindai langsung menggunakan kamera tablet Kiosk tanpa mengetikkan karakter manual.

---

### 7.3 Modul Kiosk Bilik Suara (Multi-Ballot Wizard & Kotak Kosong)

Modul bilik suara Kiosk (`/bilik`) dirancang untuk dioperasikan pada tablet layar sentuh dalam mode layar penuh (*fullscreen kiosk mode*). Menerapkan dialek *Tactile Neo-Brutalism* dengan tombol sentuh berukuran minimal 56px, sistem pewarnaan *Multi-Ballot Color-Coding* 5 program studi, penanganan calon tunggal melawan kotak kosong, peninjauan pilihan bertahap, dan pencetakan struk bukti pemilih.

#### Mockup 7.3.1: Pintu Masuk Kiosk Bilik Suara (Keypad Masuk Token)
![Gerbang Masuk Bilik Kiosk](assets/shot-03-kiosk-gate.png)
* **File Aset**: `assets/shot-03-kiosk-gate.png`
* **Ulasan Interaksi & Desain**:
  * Pintu gerbang bilik Kiosk menampilkan keypad numerik-alfabet taktil layar sentuh yang ergonomis untuk mencegah kesalahan sentuh.
  * Kotak input 6 slot otomatis memformat karakter menjadi huruf kapital dengan umpan balik visual animasi per huruf.
  * Tombol "Buka Surat Suara" memiliki tinggi ergonomis dengan aksen taktil ringan (`border-[1.5px] shadow-[2px_2px_0px_#1E1B18]`).

#### Mockup 7.3.2: Gerbang Bilik Suara Versi Mobile
![Gerbang Masuk Bilik Mobile](assets/foto-13-mobile-gate.png)
* **File Aset**: `assets/foto-13-mobile-gate.png`
* **Ulasan Interaksi & Desain**:
  * Desain responsif bilik suara pada perangkat telepon pintar (*smartphone*), menata ulang keypad menjadi grid 3 kolom yang kompak dengan ukuran target sentuh tetap memenuhi batas minimum 48px.

#### Mockup 7.3.3: Surat Suara 1 — Pemilihan Presma & Wapresma (BEM)
![Surat Suara Pemilihan BEM](assets/foto-09-bilik-bem.png)
* **File Aset**: `assets/foto-09-bilik-bem.png`
* **Ulasan Interaksi & Desain**:
  * Menggunakan identitas warna resmi **Canopy Green** (`#3A5236` / tint `#E6ECE3`) pada v2.0.
  * Kartu paslon memuat foto resolusi tinggi, nomor urut tebal (`font-mono`), nama lengkap calon presiden dan wakil presiden mahasiswa, program studi asal, serta pernyataan visi misi kampanye.
  * Kartu menerapkan interaksi taktil: translasi $-2\text{px}$ saat ditekan dan bingkai hijau tebal saat berstatus terpilih.

#### Mockup 7.3.4: Tampilan Alternatif Kiosk: Kartu Suara Presma/BEM
![Tampilan Alternatif Kiosk Presma](assets/shot-04-ballot1.png)
* **File Aset**: `assets/shot-04-ballot1.png`
* **Ulasan Interaksi & Desain**:
  * Variasi tata letak kartu paslon pada tablet berorientasi lanskap ($1280 \times 800$), menempatkan kartu paslon 01 dan 02 secara berdampingan simetris tanpa memerlukan gestur scrolling vertikal.

#### Mockup 7.3.5: Surat Suara 2 — Pemilihan Pimpinan DPM (Legislatif Mahasiswa)
![Surat Suara Pemilihan DPM](assets/foto-07-bilik-dpm.png)
* **File Aset**: `assets/foto-07-bilik-dpm.png`
* **Ulasan Interaksi & Desain**:
  * Menggunakan identitas warna **Field Deep** (`#22301F` / tint `#E4E8DF`) pada v2.0.
  * Sesuai mandat Pasal 19 UUD IKM Poltek CWE, pimpinan DPM terdiri dari **Tiga Serangkai**: Ketua Umum, Wakil Ketua I, dan Wakil Ketua II. Kartu suara menyajikan foto dan profil ketiga pimpinan secara proporsional.

#### Mockup 7.3.6: Tampilan Alternatif Kiosk: Kartu Suara Legislatif DPM 3 Pimpinan
![Tampilan Alternatif Kiosk DPM](assets/shot-05-ballot2-dpm.png)
* **File Aset**: `assets/shot-05-ballot2-dpm.png`
* **Ulasan Interaksi & Desain**:
  * Menyajikan kartu calon DPM pada resolusi HD penuh dengan tipografi judul seimbang (`text-wrap: balance`) dan kartu misi berpoin yang jelas dan mudah dibaca cepat oleh pemilih.

#### Mockup 7.3.7: Surat Suara 3 — Pemilihan Hima Prodi (Server-Side Filtered)
![Surat Suara Pemilihan Hima Prodi](assets/foto-10-bilik-hima.png)
* **File Aset**: `assets/foto-10-bilik-hima.png`
* **Ulasan Interaksi & Desain**:
  * Tahap ketiga surat suara menyajikan pemilihan Ketua dan Wakil Ketua Himpunan Mahasiswa Jurusan.
  * Muatan calon difilter secara ketat di sisi server berdasarkan atribut program studi token pemilih, menjamin pemilih tidak dapat melihat atau memilih calon dari prodi lain.

#### Mockup 7.3.8: Surat Suara Hima Prodi TPTP (Spiced Terracotta Accent #D95338)
![Surat Suara Hima TPTP](assets/verify-online-06-bilik-hima-tptp.png)
* **File Aset**: `assets/verify-online-06-bilik-hima-tptp.png`
* **Ulasan Interaksi & Desain**:
  * Demonstrasi penerapan skema warna khusus program studi TPTP (*Teknologi Produksi Tanaman Perkebunan / Budidaya Kelapa Sawit*).
  * Menggunakan palet aksen primer *Poppy Terracotta* (`#A8341F`) dan latar kartu lembut (`#F7E7E2`), memberikan diferensiasi visual yang kuat antar jurusan dan lolos WCAG AA ($5.87:1$).

#### Mockup 7.3.9: Penanganan Skenario Calon Tunggal vs KOTAK KOSONG (Pasal 9 UUD IKM)
![Surat Suara Calon Tunggal vs Kotak Kosong](assets/shot-06-ballot3-kotak-kosong.png)
* **File Aset**: `assets/shot-06-ballot3-kotak-kosong.png`
* **Ulasan Interaksi & Desain**:
  * Berdasarkan regulasi Pasal 9 ayat (3) UUD IKM, ketika hanya satu pasangan calon yang memenuhi syarat, sistem secara otomatis merender kartu penantang **KOTAK KOSONG** dengan bobot visual setara.
  * Menggunakan warna netral *Slate Ink* (`#3F4743`) dan ikon kotak suara formal tanpa tendensi visual negatif.

#### Mockup 7.3.10: Desain Visual Kartu Penantang KOTAK KOSONG (Slate Theme & Semantik Abstain)
![Kartu Khusus Kotak Kosong](assets/sk-02-kartu-suara-kosong.png)
* **File Aset**: `assets/sk-02-kartu-suara-kosong.png`
* **Ulasan Interaksi & Desain**:
  * Rincian arsitektur komponen kartu Kotak Kosong: memuat deskripsi yuridis bahwa memilih kotak kosong berarti menghendaki pengembalian mandat ke Musyawarah Mahasiswa jika suara kotak kosong melampaui 50%.

#### Mockup 7.3.11: Seleksi Aktif Opsi Kotak Kosong
![Pemilih Memilih Kotak Kosong](assets/sk-03-pilih-kosong.png)
* **File Aset**: `assets/sk-03-pilih-kosong.png`
* **Ulasan Interaksi & Desain**:
  * Umpan balik visual saat pemilih menyentuh opsi Kotak Kosong: bingkai kartu berubah menjadi warna tinta gelap (`#1E1B18`), penanda terpilih aktif, dan tombol lanjut aktif seketika.

#### Mockup 7.3.12: Layar Peninjauan Pilihan (Review Selections)
![Layar Konfirmasi Pilihan Suara](assets/foto-11-review.png)
* **File Aset**: `assets/foto-11-review.png`
* **Ulasan Interaksi & Desain**:
  * Layar krusial sebelum transaksi pengiriman suara dieksekusi. Menampilkan ringkasan kartu pilihan pemilih untuk ketiga tingkatan pemilihan (BEM, DPM, Hima).
  * Pemilih memiliki opsi tombol taktil "Ubah Pilihan" untuk kembali ke tahap sebelumnya jika ingin mengoreksi pilihannya.

#### Mockup 7.3.13: Ringkasan Kartu Pilihan Sebelum Submit Final
![Ringkasan Kartu Review Kiosk](assets/shot-07-review.png)
* **File Aset**: `assets/shot-07-review.png`
* **Ulasan Interaksi & Desain**:
  * Menampilkan variasi tampilan ringkasan pilihan pada mode lanskap Kiosk dengan kartu bento 3 kolom seimbang yang mengonfirmasi bahwa suara pemilih siap dimasukkan ke brankas tertutup.

#### Mockup 7.3.14: Layar Keberhasilan Pemungutan Suara & Struk Digital
![Layar Sukses Voting Selesai](assets/foto-12-sukses.png)
* **File Aset**: `assets/foto-12-sukses.png`
* **Ulasan Interaksi & Desain**:
  * Muncul seketika transaksi atomik basis data berhasil dieksekusi (`HTTP 200 OK`).
  * Menampilkan ucapan terima kasih atas partisipasi demokrasi mahasiswa, animasi tanda centang hijau botani, dan nomor struk digital unik pemilih.

#### Mockup 7.3.15: Animasi Keberhasilan Pencoblosan & Panduan Pengambilan Struk
![Panduan Sukses Ambil Struk](assets/shot-08-success.png)
* **File Aset**: `assets/shot-08-success.png`
* **Ulasan Interaksi & Desain**:
  * Memberikan edukasi visual kepada mahasiswa untuk mengambil slip struk bukti coblos pada printer termal bilik dan mencelupkan jari ke tinta pemilu sebelum meninggalkan area TPS.

#### Mockup 7.3.16: Struk Bukti Pemilih (Voter Receipt)
![Struk Bukti Pemilih Digital](assets/verify-up-10-kiosk-receipt.png)
* **File Aset**: `assets/verify-up-10-kiosk-receipt.png`
* **Ulasan Interaksi & Desain**:
  * Format cetak struk fisik/digital yang memuat Kode Struk Acak (misalnya `REC-TRPL-8F1A-B942`), timestamp waktu dengan jitter kriptografis, dan kode QR untuk verifikasi mandiri di portal publik tanpa memuat pilihan paslon.

#### Mockup 7.3.17: Status Penguncian Suara Sukarela (Kunci Suaraku Final)
![Suara Terkunci Final Re-vote Selesai](assets/verify-online-11-terkunci-final.png)
* **File Aset**: `assets/verify-online-11-terkunci-final.png`
* **Ulasan Interaksi & Desain**:
  * Tampilan status ketika pemilih menekan opsi "Kunci Suaraku" (model Estonia), menutup kesempatan pergantian suara (*re-vote*) secara sukarela sehingga suara terkunci permanen.

---

### 7.4 Modul Sidang Pleno, Tallying & Berita Acara Elektronik

Modul sidang pleno KPUM mengendalikan gerbang pembukaan hasil perolehan suara (*Pleno Vault Gate*), agregasi perhitungan suara *latest-ballot-wins*, penerbitan naskah Berita Acara Format C-KWE, dan pembubuhan tanda tangan digital asimetris Ed25519 (RFC 8032).

#### Mockup 7.4.1: Dasbor Utama Komisioner KPUM
![Dasbor Komisioner KPUM](assets/shot-09-kpum.png)
* **File Aset**: `assets/shot-09-kpum.png`
* **Ulasan Interaksi & Desain**:
  * Menampilkan panel kontrol rekapitulasi DPT, daftar paslon terdaftar, dan status brankas hasil suara yang berstatus `LOCKED 423` selama masa pemungutan suara berlangsung.

#### Mockup 7.4.2: Pembukaan Brankas Suara Sidang Pleno (Pleno Unlocked)
![Brankas Hasil Suara Terbuka](assets/shot-10-pleno-unlocked.png)
* **File Aset**: `assets/shot-10-pleno-unlocked.png`
* **Ulasan Interaksi & Desain**:
  * Momen krusial sidang pleno terbuka saat Ketua KPUM menginputkan kunci otorisasi pleno. Endpoint `/api/pleno/unlock` mengubah flag `plenoUnlocked = true`, membuka hasil perolehan suara secara serentak dan transparan.

#### Mockup 7.4.3: Perolehan Suara Sidang Pleno di Layar Terbuka
![Hasil Rekapitulasi Suara Pleno](assets/monitor-panwaslu-light-05-unlocked-results.png)
* **File Aset**: `assets/monitor-panwaslu-light-05-unlocked-results.png`
* **Ulasan Interaksi & Desain**:
  * Visualisasi grafik batang horizontal perolehan suara paslon dan kotak kosong per kategori pemilihan (Presma, DPM, Hima 5 prodi) dengan persentase kemenangan presisi (`font-mono`).

#### Mockup 7.4.4: Pratinjau Berita Acara Pemungutan & Penghitungan Suara (Format C-KWE)
![Pratinjau Berita Acara Elektronik](assets/shot-11-berita-acara.png)
* **File Aset**: `assets/shot-11-berita-acara.png`
* **Ulasan Interaksi & Desain**:
  * Naskah resmi Berita Acara Format C-KWE yang disusun secara otomatis oleh sistem sesuai format baku Pasal 64 RUU Pemira, merangkum metrik partisipasi DPT, suara sah, suara kotak kosong, dan catatan keberatan saksi.

#### Mockup 7.4.5: Salinan Cetak Resmi Dokumen Berita Acara C-KWE Terverifikasi
![Salinan Cetak Dokumen Berita Acara](assets/verify-12-ba.png)
* **File Aset**: `assets/verify-12-ba.png`
* **Ulasan Interaksi & Desain**:
  * Salinan cetak resmi dokumen Berita Acara C-KWE lengkap dengan tabel perolehan suara seluruh tingkatan dan kolom tanda tangan komisioner KPUM, Panwaslu, dan saksi paslon.

#### Mockup 7.4.6: QR Code Segel Digital Berita Acara (Ed25519 Cryptographic Seal)
![QR Code Verifikasi Berita Acara](assets/verify-up-08-ba-qr.png)
* **File Aset**: `assets/verify-up-08-ba-qr.png`
* **Ulasan Interaksi & Desain**:
  * Berita Acara dilengkapi segel digital tanda tangan kriptografis kunci privat **Ed25519 (RFC 8032)**. Memungkinkan publik memverifikasi keaslian naskah secara mandiri menggunakan kunci publik KPUM tanpa akses ke database internal.

---

### 7.5 Modul Live Audit Monitor Panwaslu & Rantai Hash Kriptografis

Modul Panwaslu memfasilitasi pengawasan independen terhadap 5 rantai integritas suara TPS virtual (SHA-256 Hash Chaining), aliran catatan kejadian tak-terubah (*append-only audit trail*), dan penanganan sengketa pemilihan (Pasal 65 RUU Pemira).

#### Mockup 7.5.1: Dasbor Pengawasan Live Audit Panwaslu (Arsip v1.0)
![Dasbor Live Audit Panwaslu](assets/shot-12-panwaslu.png)
* **File Aset**: `assets/shot-12-panwaslu.png`
* **Ulasan Interaksi & Desain**:
  * Arsip tampilan v1.0 sebelum transisi ke tema terang editorial v2.0 (*Linen* `#F1EBE0` & *Lembar* `#FBF7F0`) yang kini menjadi standar tunggal Monitor Panwaslu (lihat Mockup 7.5.2–7.5.7).

#### Mockup 7.5.2: Monitor Panwaslu Light Mode: Ringkasan Metrik TPS Online
![Monitor Panwaslu Light Mode](assets/monitor-panwaslu-light-01-top.png)
* **File Aset**: `assets/monitor-panwaslu-light-01-top.png`
* **Ulasan Interaksi & Desain**:
  * Tampilan ringkasan metrik panwaslu dalam versi Light Mode: menyajikan total log audit, jumlah pemilih aktif, dan status kesehatan rantai suara secara komprehensif.

#### Mockup 7.5.3: Status Gembok Brankas Suara (Vault Locked Sebelum Pleno)
![Status Gembok Brankas Panwaslu](assets/monitor-panwaslu-light-03-vault.png)
* **File Aset**: `assets/monitor-panwaslu-light-03-vault.png`
* **Ulasan Interaksi & Desain**:
  * Memperlihatkan kepatuhan Hukum 5: Brankas Suara dalam status tersegel (`VAULT LOCKED`) sebelum rapat pleno resmi dimulai. Pengawas dapat memastikan tidak ada data suara bocor ke publik.

#### Mockup 7.5.4: Detik Transisi Pembukaan Gembok Brankas Suara Pleno
![Detik Pembukaan Gembok Brankas](assets/monitor-panwaslu-light-04-unlocked.png)
* **File Aset**: `assets/monitor-panwaslu-light-04-unlocked.png`
* **Ulasan Interaksi & Desain**:
  * Merekam perubahan status real-time gembok brankas menjadi terbuka (*UNLOCKED*) saat kunci otentikasi pleno dimasukkan di hadapan para saksi.

#### Mockup 7.5.5: Monitoring Status 5 Rantai Hash TPS Virtual
![Monitoring 5 Rantai Suara Mandiri](assets/verify-online-12-monitor-5rantai.png)
* **File Aset**: `assets/verify-online-12-monitor-5rantai.png`
* **Ulasan Interaksi & Desain**:
  * Menampilkan status integritas 5 rantai suara TPS virtual mandiri (TPTP, TPHP, MANLOG, BD, TRPL). Masing-masing memelihara pointer head hash SHA-256 64-karakter dengan status `100% VALID`.

#### Mockup 7.5.6: Panel Validasi Integritas Rantai Suara (Zero Tamper Alert)
![Validasi Rantai Suara Panwaslu](assets/verify-13-panwaslu.png)
* **File Aset**: `assets/verify-13-panwaslu.png`
* **Ulasan Interaksi & Desain**:
  * Panel uji forensik Panwaslu yang menjalankan algoritma `verifyChain()` untuk membuktikan bahwa tidak ada satu pun baris suara yang disusupkan atau dimodifikasi secara ilegal.

#### Mockup 7.5.7: Log Audit Rantai Integritas (Tamper-Evident Trail)
![Log Audit Kriptografis](assets/monitor-panwaslu-light-02-logs.png)
* **File Aset**: `assets/monitor-panwaslu-light-02-logs.png`
* **Ulasan Interaksi & Desain**:
  * Aliran log audit append-only yang disiarkan secara langsung melalui Server-Sent Events (SSE). Menampilkan setiap peristiwa penerbitan token dan komitmen surat suara tanpa memaparkan pilihan paslon pemilih.

#### Mockup 7.5.8: Formulir Pelaporan Sengketa & Pengaduan Pelanggaran
![Formulir Pengaduan Pelanggaran Pemira](assets/shot-16-incident-sent.png)
* **File Aset**: `assets/shot-16-incident-sent.png`
* **Ulasan Interaksi & Desain**:
  * Formulir pelaporan sengketa online bagi mahasiswa/saksi sesuai Pasal 65 RUU Pemira, menerbitkan nomor tiket aduan resmi (misalnya `INC-2026-0001`) untuk penelusuran status persidangan Panwaslu.

---

### 7.6 Modul Portal Publik & Verifikasi Struk Mandiri

Portal informasi publik terbuka (`/public`) menyediakan akses informasi pemilihan bagi seluruh sivitas akademika Poltek CWE, publikasi profil visi-misi calon, dan fasilitas verifikasi struk bukti pemilih mandiri (*End-to-End Verifiability*).

#### Mockup 7.6.1: Halaman Depan Portal Informasi Publik Pemira
![Portal Publik Informasi Pemira](assets/foto-03-portal-publik-hero.png)
* **File Aset**: `assets/foto-03-portal-publik-hero.png`
* **Ulasan Interaksi & Desain**:
  * Hero section portal publik dengan tata letak editorial asimetris, menyajikan hitung mundur hari pemilihan, statistik DPT kampus, dan panduan tata cara memberikan suara.

#### Mockup 7.6.2: Profil Pasangan Calon BEM & Uji Visi Misi
![Profil Visi Misi Paslon BEM](assets/foto-02-portal-bem.png)
* **File Aset**: `assets/foto-02-portal-bem.png`
* **Ulasan Interaksi & Desain**:
  * Menampilkan profil mendalam pasangan calon Presma & Wapresma BEM, butir-butir program kerja unggulan, dan riwayat organisasi kemahasiswaan.

#### Mockup 7.6.3: Profil Pasangan Calon DPM & Uji Visi Misi 3 Pimpinan
![Profil Visi Misi Calon DPM](assets/foto-01-portal-dpm.png)
* **File Aset**: `assets/foto-01-portal-dpm.png`
* **Ulasan Interaksi & Desain**:
  * Menampilkan profil calon legislatif mahasiswa DPM Tiga Serangkai (Ketua Umum, Ketua 1, Ketua 2) dengan paparan agenda legislasi dan pengawasan anggaran ormawa.

#### Mockup 7.6.4: Pusat Regulasi, Jadwal & Alur Tata Cara Pemilihan
![Pusat Regulasi dan Informasi Pemira](assets/sk-09-portal-publik-info.png)
* **File Aset**: `assets/sk-09-portal-publik-info.png`
* **Ulasan Interaksi & Desain**:
  * Pusat unduhan dokumen hukum: UUD IKM Poltek CWE, Petunjuk Teknis Pemira, jadwal tahapan, dan FAQ tata cara pelaporan sengketa.

#### Mockup 7.6.5: Portal Verifikasi Struk Pemilih Mandiri
![Halaman Cek Struk Pemilih Mandiri](assets/verify-up-03-portal-verify.png)
* **File Aset**: `assets/verify-up-03-portal-verify.png`
* **Ulasan Interaksi & Desain**:
  * Formulir verifikasi publik di mana mahasiswa memasukkan kode struk unik miliknya untuk mengonfirmasi bahwa suaranya telah tercatat utuh di dalam rantai suara TPS virtual.

#### Mockup 7.6.6: Hasil Verifikasi Struk Ditemukan & Sah
![Struk Terverifikasi di Rantai Suara](assets/verify-up-04-receipt-found.png)
* **File Aset**: `assets/verify-up-04-receipt-found.png`
* **Ulasan Interaksi & Desain**:
  * Menampilkan kartu bukti konfirmasi kriptografis bahwa blok suara ber-hash valid dan telah masuk hitungan, tanpa membocorkan identitas pilihan paslon pemilih demi menjaga asas kerahasiaan seumur hidup.


## 8. Matriks Kepatuhan Aksesibilitas (WCAG AAA) & Micro-Interactions

### 8.1 Evaluasi Kepatuhan Aksesibilitas Web (WCAG 2.1 Level AA/AAA)

| Kriteria Aksesibilitas | Standar Kebutuhan | Implementasi Smart Pemira Poltek CWE | Status Evaluasi |
| :--- | :--- | :--- | :---: |
| **1.4.3 Contrast (Minimum)** | Rasio kontras teks biasa minimal $4.5:1$ | Seluruh teks utama menggunakan `#1E1B18` di atas `#F1EBE0` (rasio $14.45:1$), teks sekunder `#554E45` ($6.91:1$), dan Poppy tombol `#A8341F` ($5.57:1$). | **LULUS (AAA/AA)** |
| **1.4.6 Contrast (Enhanced)** | Rasio kontras teks besar minimal $4.5:1$ | Judul paslon, nomor urut, dan badge prodi (via `textOn()`) mencapai rasio $5.52:1$ hingga $14.45:1$. | **LULUS (AA/AAA)** |
| **2.1.1 Keyboard Navigation** | Seluruh fungsi dapat dioperasikan via keyboard | Dukungan penuh navigasi tombol `Tab`, `Enter`, `Space`, dan pintasan `/` serta `Esc`. | **LULUS (AA)** |
| **2.4.7 Focus Visible** | Indikator fokus terlihat jelas tanpa outline tersembunyi | Menerapkan `focus-visible:ring-2 focus-visible:ring-[#22301F]` offset 2px. | **LULUS (AA)** |
| **2.5.5 Target Size** | Area sentuh interaktif minimal $44 \times 44\text{px}$ | Tombol bilik suara `/pemilih` dirancang ergonomis dengan tinggi minimal **$44$–$52\text{px}$**. | **LULUS (AA/AAA)** |
| **3.2.4 Consistent Identification**| Konsistensi komponen navigasi dan warna | Warna surat suara seragam di seluruh tahapan Kiosk, Slip PPUR, dan Berita Acara. | **LULUS (AAA)** |

### 8.2 Spesifikasi Transisi & Micro-Interactions
1. **Transisi Antar Surat Suara (Wizard Step Transition)**:
   Pergantian tahap dari Surat Suara 1 (BEM) ke Surat Suara 2 (DPM) menggunakan pergeseran halus sumbu-X (`transform: translateX()`, durasi 200ms, *cubic-bezier(0.16, 1, 0.3, 1)*) dengan penghormatan penuh terhadap preferensi `prefers-reduced-motion`.
2. **Pulsing Live Indicator**:
   Indikator online pada monitor Panwaslu menggunakan animasi denyut halus (*subtle pulse*) dengan opacity bergantian $0.4 \leftrightarrow 1.0$ setiap 2 detik.
3. **Konfirmasi Sentuh Taktil (Haptic Visual Feedback)**:
   Saat kartu kandidat disentuh, kartu memberikan umpan balik visual instan: translasi $+1\text{px}$ ke kanan-bawah dan pengurangan offset bayangan menjadi `2px 2px 0px`, menirukan sensasi fisik tombol sakelar mekanis.

---

## 9. Penerapan 10 Prinsip Heuristik Usability Jakob Nielsen

Untuk memastikan seluruh antarmuka pemilih maupun panitia bebas dari kebingungan operasional (*cognitive load*), sistem menerapkan ke-10 prinsip heuristik usability Jakob Nielsen secara terstruktur melalui komponen bersama (`src/components/shared/ux-primitives.tsx` dan `src/components/shared/help-guide-dialog.tsx`):

| # | Prinsip Heuristik Nielsen | Penerapan Teknis pada Smart Pemira |
|---|---|---|
| **H1** | *Visibility of System Status* | `NetworkStatusPill` (`TERHUBUNG`/`OFFLINE`) pada navbar operator, `LiveSyncBadge` (*"Sinkron • X dtk lalu"* + tombol Segarkan) di PPUR & KPUM, serta indikator SSE/Polling di Panwaslu. |
| **H2** | *Match Between System and the Real World* | Penyederhanaan salinan antarmuka (menghapus jargon internal *PRD/RBAC* dari layar pengguna akhir) menuju istilah pemilu mahasiswa yang akrab (*Suara Kosong*, *Pleno Terbuka*). |
| **H3** | *User Control and Freedom* | Tombol **Keluar Bilik** dengan `AlertDialog` aman di bilik suara, tombol **Clear (`×`)** pencarian di PPUR & KPUM, banner panduan *dismissible* di Portal Publik, serta tautan kembali ke Portal Utama di `/cek-struk` dan `/verify`. |
| **H4** | *Consistency and Standards* | Mengganti seluruh `window.confirm()` bawaan browser (seperti *Pleno Unlock* dan hapus paslon) dengan komponen `AlertDialog` shadcn/ui yang konsisten dengan gaya *Tactile Neo-Brutalism*. |
| **H5** | *Error Prevention* | *High-friction typed confirmation* (`BUKA PLENO`) pada Pleno Unlock, konfirmasi `AlertDialog` untuk *Emergency Freeze*, *Cabut Token*, *Terbit Ulang Token Aktif*, dan *Kunci Suaraku*; deteksi otomatis karakter ambigu (`0/O`, `1/I`) pada gerbang token; serta pratinjau validasi CSV DPT sebelum impor. |
| **H6** | *Recognition Rather Than Recall* | Kartu ringkasan review bilik menampilkan foto mini, nomor urut, nama lengkap paslon, dan badge warna kategori; *Quick Event Filter Pills* (`Semua`, `Suara`, `Token`, `Keamanan`, `Sengketa`) pada Audit Log Panwaslu. |
| **H7** | *Flexibility and Efficiency of Use* | Pintasan keyboard `/` (fokus pencarian) dan `Esc` (bersihkan query) di Meja PPUR, tombol `Enter` di gerbang token, serta fitur **Upload File `.csv`** dan **Template CSV** pada Import DPT KPUM. |
| **H8** | *Aesthetic and Minimalist Design* | `CopyableHash` meringkas hash rantai SHA-256 yang panjang disertai tombol salin 1-klik, dan banner pengantar di beranda dapat ditutup permanen (`localStorage`). |
| **H9** | *Help Users Recognize, Diagnose, and Recover from Errors* | `ErrorRetryCard` dengan tombol **Coba Lagi** saat gagal memuat data di KPUM, PPUR, dan Panwaslu; pemetaan kode error token (`EXPIRED_TOKEN`, `REVOKED_TOKEN`, `LOCKED_TOKEN`, `FROZEN`) ke langkah pemulihan yang jelas; serta petunjuk reset sandi di layar login. |
| **H10** | *Help and Documentation* | `HelpGuideDialog` kontekstual (`? BANTUAN` di navbar operator & `Panduan Memilih` di `/pemilih`) berisi langkah kerja, daftar pintasan, dan glosarium sesuai peran aktif, ditambah `InfoTooltip` pada kontrol kritis. |

---
*Disahkan oleh:*  
**Lead UI/UX Designer & Tim ITPO Politeknik Kelapa Sawit Citra Widya Edukasi**
