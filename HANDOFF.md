# Handoff
Task: Sinkronisasi Dokumentasi, ERD PNG, Proposal TA PD Terapan, hardening CRUD foto, dan pembersihan file paper/proposal lama
Branch: main (HEAD terbaru sudah mendorong seluruh perubahan Dokumentasi, fix CRUD foto, dan README)

Selesai dan sudah diverifikasi:
- Audit A1–A10, B1–B6 dan tema hibrida Parlemen Chronicles (`e026639`, `1145a3f`, `463aa44`).
- Sinkronisasi `Dokumentasi/` v2.0.0 (`1e2d9b6`), ERD PNG (`erd-smart-pemira-zk.png`), logo resmi (`logo-poltek-cwe.png`), serta Proposal Tugas Akhir Semester 3 — Pemrograman Database Terapan (`Proposal TA PD Terapan.docx`).
- Hardening CRUD & upload foto kandidat (`8486970`): SVG escaping + CSP sandbox, batas 4 MB (Vercel), validasi raster `sharp`, transaksi atomik `$transaction`, `AlertDialog` hapus foto, dan 4 tes integrasi baru (`11/11` suite, `93/93` tes Vitest).
- Seluruh file Paper IEEE lama (`Paper_IEEE_Smart_Pemira_PoltekCWE.docx`, `PAPER_IEEE_SMART_PEMIRA.md`, `scripts/generate-paper.ts`) dan nama proposal lama (`Proposal_Tugas_Akhir_Smart_Pemira_PoltekCWE.docx`) dihapus; hanya tersisa `Proposal TA PD Terapan.docx` & `REFERENCES.bib`.
- `README.md` root dipoles lengkap (pratinjau antarmuka, ERD, tabel RBAC, skrip, dokumentasi, dan daftar tim).

Gagal / sudah dicoba:
- (none)

Langkah berikutnya:
- Opsional: tes interaktif browser (375 px & 1440 px) untuk dialog *Kelola & Foto* serta uji upload live di Vercel/Turso.

Konteks penting yang tak kelihatan dari diff:
- `db/custom.db`, `Journal-Ref/`, dan file lock Word `~$oposal TA PD Terapan.docx` sengaja tidak di-commit.
- Jangan gunakan tool `Read` binary pada file `.docx`; gunakan ekstraksi zip/XML PowerShell atau Node.
