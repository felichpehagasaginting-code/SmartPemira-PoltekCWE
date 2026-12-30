# Handoff
Task: Sinkronisasi Dokumentasi v2.0.0, ERD visual PNG, dan Proposal Tugas Akhir Semester 3 (Pemrograman Database Terapan)
Branch: main (commit terbaru mencakup seluruh pembaruan Dokumentasi, scripts generator, dan DOCX proposal)

Selesai dan sudah diverifikasi:
- Audit A1–A10, B1–B6 dan tema hibrida Parlemen Chronicles (Linen + Field + Poppy) sudah ter-commit & push di `main` (`e026639`, `1145a3f`, `463aa44`).
- `Dokumentasi/` (folder 01–10 + `README.md` v2.0.0 + `schema_erd.sql` + `REFERENCES.bib` + `PAPER_IEEE_SMART_PEMIRA.md`) sudah disinkronkan dengan kondisi produksi (13 entitas Prisma, `/api/kiosk/*` 410 Gone, 100% BYOD `/pemilih`, 89 tes Vitest).
- ERD visual high-DPI dibuat via `scripts/generate-erd-png.ts` (`sharp`) → `Dokumentasi/05_WIREFRAME_DAN_MOCKUP_UIUX/assets/erd-smart-pemira-zk.png` (3200x2027 px).
- Logo resmi Poltek CWE diekstrak dari PDF Buku Pedoman TRPL → `Dokumentasi/05_WIREFRAME_DAN_MOCKUP_UIUX/assets/logo-poltek-cwe.png` (225x224 px).
- `PROPOSAL_TUGAS_AKHIR_SMART_PEMIRA.md` dan `scripts/generate-proposal.ts` disesuaikan menjadi Proposal Tugas Akhir Semester 3 — Pemrograman Database Terapan (Dosen Pengampu: Ahmad Rizal, S.T., M.M.S.I.; 6 mahasiswa: Felich sebagai Project Manager + 5 Anggota; jadwal 8 minggu; tanpa RAB/CPM/SOP skripsi; 22 gambar termasuk logo, ERD, 3 v2, dan 17 galeri modul).
- `Proposal_Tugas_Akhir_Smart_Pemira_PoltekCWE.docx` diregenerasi & diaudit via XML PowerShell (A4, margin 4-3-3-3 cm, 3 section penomoran none/lowerRoman/decimal, 4/4 header BAB `br=1`, 22 media PNG / 22 `<w:drawing>`, 0 placeholder `[ISI`, 0 leak `PortalDPM`/`Chronicles`). `npx tsc --noEmit` exit 0.

Gagal / sudah dicoba:
- (none)

Langkah berikutnya:
- Opsional: regenerasi `Paper_IEEE_Smart_Pemira_PoltekCWE.docx` (`npm run generate:paper`) bila ingin disinkronkan dengan edit terbaru di `PAPER_IEEE_SMART_PEMIRA.md` dan `REFERENCES.bib`.
- Opsional: perbarui deskripsi peran 5 anggota di Proposal bila pembagian tugas teknis per modul sudah final.

Konteks penting yang tak kelihatan dari diff:
- `db/custom.db` sengaja tidak ikut di-commit (aturan `PROJECT.md`).
- Jangan gunakan tool `Read` binary pada file `.docx` berukuran besar; gunakan ekstraksi zip/XML PowerShell atau Node.
