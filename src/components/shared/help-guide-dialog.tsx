"use client";

// ============================================================
// HELP GUIDE DIALOG — H10: Help and Documentation
// Panduan kontekstual sesuai peran aktif (Pemilih, PPUR, KPUM,
// Panwaslu, Saksi, ITPO, atau Publik).
// ============================================================
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BookOpen, HelpCircle, Keyboard, ShieldCheck } from "lucide-react";

export type HelpRole = "PEMILIH" | "PPUR" | "KPUM" | "PANWASLU" | "SAKSI" | "ITPO" | "PUBLIC";

interface GuideConfig {
  title: string;
  subtitle: string;
  steps: string[];
  shortcuts?: Array<{ key: string; desc: string }>;
  glossary: Array<{ term: string; desc: string }>;
}

const GUIDES: Record<HelpRole, GuideConfig> = {
  PEMILIH: {
    title: "Panduan Memilih — Bilik Suara Online",
    subtitle: "Ikuti 4 langkah mudah berikut untuk menyalurkan suara Anda secara rahasia dan sah.",
    steps: [
      "Masukkan kode token 6 karakter dari petugas PPUR (atau scan QR pada slip Anda). Huruf mirip seperti 0/O dan 1/I tidak digunakan.",
      "Pilih kandidat pada 3 surat suara berurutan: DPM, BEM (Presma & Wapresma), lalu HIMA sesuai Program Studi Anda.",
      "Jika tidak mendukung paslon mana pun di suatu kategori, pilih opsi 'Suara Kosong' di bagian paling bawah.",
      "Periksa kembali pilihan di halaman Review, lalu tekan 'Kirim Suara'. Anda masih bisa mengganti pilihan sebelum menutup TPS atau menekan 'Kunci Suaraku'.",
    ],
    shortcuts: [
      { key: "0-9 / A-Z", desc: "Ketik token langsung di gerbang masuk" },
      { key: "Backspace", desc: "Hapus karakter token terakhir" },
      { key: "Enter", desc: "Buka bilik suara setelah 6 karakter terisi" },
    ],
    glossary: [
      { term: "Suara Kosong", desc: "Opsi sah bagi pemilih yang tidak memilih paslon. Tetap dihitung dalam total suara sah." },
      { term: "Ganti Suara (Re-vote)", desc: "Selama pemungutan masih buka dan belum dikunci, Anda dapat masuk lagi dengan token yang sama. Hanya suara terakhir yang dihitung." },
      { term: "Kunci Suaraku", desc: "Finalisasi sukarela agar token tidak bisa dipakai ulang oleh siapa pun." },
    ],
  },
  PPUR: {
    title: "Panduan Pos Bantuan PPUR",
    subtitle: "Alur pelayanan pemilih, penerbitan token, dan penanganan kasus khusus.",
    steps: [
      "Cari mahasiswa berdasarkan NIM atau nama pada kotak pencarian.",
      "Verifikasi identitas fisik (KTM/KRS) sebelum menerbitkan token.",
      "Klik 'Terbitkan Token' — cetak atau tunjukkan QR/kode 6 karakter kepada pemilih (berlaku 10 menit untuk masuk pertama kali).",
      "Jika pemilih melapor token hilang/terpaksa di bawah tekanan, gunakan panel 'Cabut Token' untuk membatalkan token tersebut.",
    ],
    shortcuts: [
      { key: "/", desc: "Fokus cepat ke kotak pencarian NIM / Nama" },
      { key: "Esc", desc: "Kosongkan kata kunci pencarian" },
    ],
    glossary: [
      { term: "Dalam Antrean", desc: "Token sudah diterbitkan, pemilih sedang dalam proses menuju atau mengisi bilik." },
      { term: "Cabut Token", desc: "Membatalkan token aktif/terpakai sehingga seluruh suara dari token itu dikecualikan dari rekapitulasi." },
    ],
  },
  KPUM: {
    title: "Panduan Dashboard Komisioner KPUM",
    subtitle: "Pengelolaan DPT, kandidat, kontrol tahapan pemilu, dan Pleno Terbuka.",
    steps: [
      "Tab Tahapan: Pantau status pemungutan suara, aktifkan Emergency Freeze bila ada gangguan darurat, atau buka Pleno setelah pemungutan selesai.",
      "Tab DPT: Impor daftar pemilih tetap melalui file .csv atau tempel teks CSV langsung (tersedia pratinjau validasi sebelum impor).",
      "Tab Kandidat: Tambah, ubah, hapus paslon beserta foto resmi.",
      "Tab Berita Acara: Setelah Pleno dibuka, unduh PDF resmi Model C-KWE bertanda tangan digital Ed25519.",
    ],
    glossary: [
      { term: "Pleno Unlock", desc: "Membuka kunci kotak suara digital secara permanen setelah pemungutan ditutup agar hasil perolehan suara dapat dilihat." },
      { term: "Emergency Freeze", desc: "Menghentikan sementara seluruh aktivitas bilik suara saat terjadi keadaan darurat/sengketa kritis." },
    ],
  },
  PANWASLU: {
    title: "Panduan Monitor Pengawasan Panwaslu",
    subtitle: "Audit integritas kriptografi real-time, peringatan dini, dan triase sengketa.",
    steps: [
      "Pantau status koneksi SSE/Polling dan Alert Center untuk mendeteksi anomali (login gagal berulang, freeze aktif, atau rantai hash bermasalah).",
      "Gunakan filter kategori pada Audit Feed untuk meninjau peristiwa spesifik (Suara Masuk, Token, Keamanan).",
      "Periksa integritas Rantai Hash SHA-256 pada seluruh 5 TPS Virtual Prodi.",
      "Catat dan tindak lanjuti laporan sengketa pemilu melalui formulir & panel triase.",
    ],
    glossary: [
      { term: "Rantai Hash SHA-256", desc: "Segel kriptografi berantai per TPS prodi yang memastikan tidak ada suara yang disisipkan, diubah, atau dihapus." },
      { term: "Latest-Ballot-Wins", desc: "Kebijakan re-vote di mana hanya versi suara terakhir dari satu token yang dihitung pada rekapitulasi." },
    ],
  },
  SAKSI: {
    title: "Panduan Monitor Saksi Paslon",
    subtitle: "Pemantauan partisipasi dan integritas rantai suara secara transparan (mode baca).",
    steps: [
      "Pantau grafik partisipasi (turnout) per program studi secara real-time.",
      "Periksa status integritas rantai hash pada seluruh TPS Virtual untuk memastikan tidak ada manipulasi.",
      "Setelah Ketua KPUM membuka Pleno Terbuka, saksikan hasil rekapitulasi resmi dan verifikasi tanda tangan Berita Acara.",
    ],
    glossary: [
      { term: "Mode Baca (Read-Only)", desc: "Akun saksi dapat memantau seluruh metrik transparansi tanpa mengubah konfigurasi pemilu." },
      { term: "Pleno Vault Lock", desc: "Pengunci hasil suara selama pemungutan berlangsung demi menjaga netralitas." },
    ],
  },
  ITPO: {
    title: "Panduan Administrator Sistem (ITPO)",
    subtitle: "Pengelolaan akun petugas, keamanan sesi, dan pengarsipan periode pemilu.",
    steps: [
      "Kelola akun operator (KPUM, PPUR, Panwaslu, Saksi) dan reset sandi sementara bila petugas lupa kata sandi.",
      "Gunakan panel 'Segel & Reset Pemira' untuk mengarsipkan periode lama (lengkap dengan Berita Acara & snapshot audit) sebelum membuka gelombang/periode baru.",
      "Pantau kesehatan sistem dan seluruh modul terminal untuk keperluan dukungan teknis.",
    ],
    glossary: [
      { term: "Segel & Reset", desc: "Menutup periode aktif ke dalam arsip permanen (ElectionArchive) dan memulai rantai hash baru yang bersih." },
    ],
  },
  PUBLIC: {
    title: "Panduan Portal Informasi Publik",
    subtitle: "Kenali profil kandidat dan verifikasi keabsahan bukti pemilihan Anda.",
    steps: [
      "Pelajari visi, misi, dan susunan paslon BEM, DPM, serta HIMA tiap program studi.",
      "Gunakan fitur Cek Struk untuk memastikan kode verifikasi struk Anda tercatat dalam rantai suara.",
      "Gunakan Verifikator Berita Acara untuk memeriksa keaslian dokumen resmi Model C-KWE.",
    ],
    glossary: [
      { term: "Zero-Knowledge Ballot", desc: "Sistem memisahkan identitas pemilih dari pilihan suara sehingga kerahasiaan mutlak terjaga." },
    ],
  },
};

export function HelpGuideDialog({
  open,
  onOpenChange,
  role,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  role: HelpRole;
}) {
  const guide = GUIDES[role] ?? GUIDES.PUBLIC;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-xl overflow-y-auto border-2 border-[#141E19] bg-[#F6F4EE] text-[#141E19] shadow-[6px_6px_0px_#141E19]">
        <DialogHeader>
          <div className="flex items-center gap-2 text-[#1B7F4E]">
            <HelpCircle className="h-5 w-5" aria-hidden />
            <span className="font-mono text-[11px] font-extrabold uppercase tracking-wider">Pusat Bantuan Kontekstual</span>
          </div>
          <DialogTitle className="font-display text-xl font-extrabold">{guide.title}</DialogTitle>
          <DialogDescription className="text-sm text-[#4A5851]">{guide.subtitle}</DialogDescription>
        </DialogHeader>

        <div className="mt-2 space-y-5">
          {/* Langkah Kerja */}
          <section className="rounded-[12px] border-2 border-[#141E19] bg-white p-4">
            <h3 className="mb-2.5 flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-wide text-[#141E19]">
              <BookOpen className="h-4 w-4 text-[#1B7F4E]" aria-hidden /> Langkah Penggunaan
            </h3>
            <ol className="space-y-2 text-[13px] leading-relaxed text-[#4A5851]">
              {guide.steps.map((step, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#141E19] bg-[#E6F4EC] font-mono text-[11px] font-extrabold text-[#0F5132]">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Keyboard Shortcuts */}
          {guide.shortcuts && guide.shortcuts.length > 0 && (
            <section className="rounded-[12px] border-2 border-[#141E19] bg-white p-4">
              <h3 className="mb-2.5 flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-wide text-[#141E19]">
                <Keyboard className="h-4 w-4 text-[#0F766E]" aria-hidden /> Pintasan Keyboard
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {guide.shortcuts.map((s) => (
                  <div key={s.key} className="flex items-center justify-between gap-2 rounded-[8px] border border-[#D8D3C8] bg-[#F6F4EE] px-3 py-2 text-xs">
                    <span className="text-[#4A5851]">{s.desc}</span>
                    <kbd className="shrink-0 rounded border border-[#141E19] bg-white px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#141E19]">
                      {s.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Glosarium */}
          <section className="rounded-[12px] border-2 border-[#141E19] bg-white p-4">
            <h3 className="mb-2.5 flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-wide text-[#141E19]">
              <ShieldCheck className="h-4 w-4 text-[#2B50AA]" aria-hidden /> Istilah Penting
            </h3>
            <dl className="space-y-2.5 text-[13px]">
              {guide.glossary.map((g) => (
                <div key={g.term} className="border-b border-[#EAE6DF] pb-2 last:border-none last:pb-0">
                  <dt className="font-bold text-[#141E19]">{g.term}</dt>
                  <dd className="mt-0.5 text-[#4A5851]">{g.desc}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
