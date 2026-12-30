import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  HeadingLevel,
  BorderStyle,
  PageBreak,
  Footer,
  PageNumber,
  NumberFormat,
  ShadingType,
  VerticalAlign,
  ImageRun,
  TableLayoutType,
} from "docx";
import * as fs from "fs";
import * as path from "path";

// =============================================================================
// GENERATOR PROPOSAL TUGAS AKHIR SEMESTER 3 — PEMROGRAMAN DATABASE TERAPAN
// Prodi TRPL Politeknik Kelapa Sawit Citra Widya Edukasi (2026)
// Dosen Pengampu: Ahmad Rizal, S.T., M.M.S.I.
// Standar Format: A4, Margin 4-3-3-3 cm, Times New Roman 12 pt, IEEE Tables/Refs
// =============================================================================

const PAGE_A4 = { width: 11906, height: 16838 };
const MARGINS = { top: 1701, left: 2268, right: 1701, bottom: 1701 }; // 3-4-3-3 cm
const FONT = "Times New Roman";

const NO_BORDER = {
  top: { style: BorderStyle.NONE, size: 0, color: "auto" },
  bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
  left: { style: BorderStyle.NONE, size: 0, color: "auto" },
  right: { style: BorderStyle.NONE, size: 0, color: "auto" },
};

const GRID_BORDER = {
  top: { style: BorderStyle.SINGLE, size: 4, color: "444444" },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: "444444" },
  left: { style: BorderStyle.SINGLE, size: 4, color: "444444" },
  right: { style: BorderStyle.SINGLE, size: 4, color: "444444" },
};

type RunSpec = { text: string; bold?: boolean; italic?: boolean; mono?: boolean };

function pRuns(
  runs: RunSpec[],
  opts?: {
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    indent?: boolean;
    line?: number;
    before?: number;
    after?: number;
    size?: number;
    leftIndent?: number;
    hanging?: number;
    keepNext?: boolean;
  }
): Paragraph {
  const indentObj =
    opts?.hanging !== undefined
      ? { left: opts.leftIndent ?? opts.hanging, hanging: opts.hanging }
      : opts?.leftIndent !== undefined
        ? { left: opts.leftIndent }
        : opts?.indent
          ? { firstLine: 720 }
          : undefined;

  return new Paragraph({
    alignment: opts?.align ?? AlignmentType.JUSTIFIED,
    indent: indentObj,
    keepNext: opts?.keepNext,
    spacing: {
      line: opts?.line ?? 360,
      lineRule: "auto",
      before: opts?.before ?? 0,
      after: opts?.after ?? 120,
    },
    children: runs.map(
      (r) =>
        new TextRun({
          text: r.text,
          bold: r.bold ?? false,
          italics: r.italic ?? false,
          font: r.mono ? "Courier New" : FONT,
          size: opts?.size ?? (r.mono ? 20 : 24),
          color: "000000",
        })
    ),
  });
}

function body(text: string, indent = true): Paragraph {
  return pRuns([{ text }], { indent });
}

function chapterHeading(title: string, pageBreakBefore = false): Paragraph {
  const lines = title.split("\n");
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    pageBreakBefore,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 120, after: 220, line: 360, lineRule: "auto" },
    children: lines.map(
      (line, idx) =>
        new TextRun({
          text: line,
          break: idx > 0 ? 1 : undefined,
          bold: true,
          font: FONT,
          size: 28,
          color: "000000",
        })
    ),
  });
}

function subHeading(title: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 200, after: 100, line: 360, lineRule: "auto" },
    keepNext: true,
    children: [new TextRun({ text: title, bold: true, font: FONT, size: 24, color: "000000" })],
  });
}

function subSubHeading(title: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 140, after: 60, line: 320, lineRule: "auto" },
    keepNext: true,
    children: [new TextRun({ text: title, bold: true, font: FONT, size: 22, color: "000000" })],
  });
}

function numberedItem(num: string, runs: RunSpec[], after = 80): Paragraph {
  return pRuns([{ text: `${num} `, bold: true }, ...runs], {
    leftIndent: 420,
    hanging: 420,
    after,
    line: 320,
  });
}

function tableCaption(num: number, title: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { before: 160, after: 60, line: 240, lineRule: "auto" },
    keepNext: true,
    children: [
      new TextRun({ text: `Tabel ${num}. `, bold: true, font: FONT, size: 18, color: "000000" }),
      new TextRun({ text: title, font: FONT, size: 18, color: "000000" }),
    ],
  });
}

function figureCaption(num: number, title: string, spaceAfter = 140): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 60, after: spaceAfter, line: 230, lineRule: "auto" },
    children: [
      new TextRun({ text: `Gambar ${num}. `, bold: true, font: FONT, size: 18, color: "000000" }),
      new TextRun({ text: title, font: FONT, size: 18, color: "000000" }),
    ],
  });
}

function figureNotes(num: number, notes: string[]): Paragraph[] {
  return [
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { before: 20, after: 40, line: 230, lineRule: "auto" },
      keepNext: true,
      children: [new TextRun({ text: `Keterangan Gambar ${num}:`, bold: true, font: FONT, size: 19, color: "000000" })],
    }),
    ...notes.map((n, idx) =>
      pRuns([{ text: `${idx + 1}. `, bold: true }, { text: n }], {
        size: 19,
        line: 240,
        leftIndent: 320,
        hanging: 320,
        after: 40,
      })
    ),
  ];
}

function makeIeeeTable(
  headers: string[],
  rows: string[][],
  colWidthsPct?: number[],
  alignments?: (typeof AlignmentType)[keyof typeof AlignmentType][],
  fontSize = 17
): Table {
  const pcts = colWidthsPct ?? headers.map(() => Math.floor(100 / headers.length));

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) =>
      new TableCell({
        width: { size: pcts[i], type: WidthType.PERCENTAGE },
        verticalAlign: VerticalAlign.CENTER,
        shading: { fill: "F2F2F2", type: ShadingType.CLEAR },
        margins: { top: 65, bottom: 65, left: 85, right: 85 },
        borders: {
          top: { style: BorderStyle.SINGLE, size: 10, color: "000000" },
          bottom: { style: BorderStyle.SINGLE, size: 6, color: "000000" },
          left: { style: BorderStyle.NONE, size: 0, color: "auto" },
          right: { style: BorderStyle.NONE, size: 0, color: "auto" },
        },
        children: [
          new Paragraph({
            alignment: alignments?.[i] ?? AlignmentType.LEFT,
            spacing: { line: 220, after: 0 },
            children: [new TextRun({ text: h, bold: true, font: FONT, size: fontSize, color: "000000" })],
          }),
        ],
      })
    ),
  });

  const dataRows = rows.map((row, rowIdx) => {
    const isLast = rowIdx === rows.length - 1;
    return new TableRow({
      cantSplit: true,
      children: row.map((cellText, colIdx) =>
        new TableCell({
          width: { size: pcts[colIdx], type: WidthType.PERCENTAGE },
          verticalAlign: VerticalAlign.TOP,
          margins: { top: 55, bottom: 55, left: 85, right: 85 },
          borders: {
            top: { style: BorderStyle.NONE, size: 0, color: "auto" },
            bottom: isLast
              ? { style: BorderStyle.SINGLE, size: 10, color: "000000" }
              : { style: BorderStyle.SINGLE, size: 2, color: "D0D0D0" },
            left: { style: BorderStyle.NONE, size: 0, color: "auto" },
            right: { style: BorderStyle.NONE, size: 0, color: "auto" },
          },
          children: [
            new Paragraph({
              alignment: alignments?.[colIdx] ?? AlignmentType.LEFT,
              spacing: { line: 220, after: 0 },
              children: [new TextRun({ text: cellText, font: FONT, size: fontSize, color: "000000" })],
            }),
          ],
        })
      ),
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    rows: [headerRow, ...dataRows],
  });
}

function makeSchedule8Weeks(): Table {
  const activities: { no: string; phase: string; desc: string; weeks: number[] }[] = [
    { no: "1", phase: "Analisis & Desain DB", desc: "Identifikasi aturan Pemira & pemetaan kebutuhan KF/KNF", weeks: [1] },
    { no: "2", phase: "Analisis & Desain DB", desc: "Normalisasi, ERD 13 entitas Zero-Knowledge & kamus data", weeks: [1, 2] },
    { no: "3", phase: "Implementasi Inti", desc: "Skema Prisma Dual-Mode (SQLite WAL / LibSQL) & seeding", weeks: [3] },
    { no: "4", phase: "Implementasi Inti", desc: "Transaksi atomik ACID 6-langkah & SHA-256 hash chaining", weeks: [3, 4] },
    { no: "5", phase: "Implementasi Inti", desc: "Query latest-ballot-wins, BLOB WebP & RateLimitBucket", weeks: [4, 5] },
    { no: "6", phase: "Implementasi Inti", desc: "Integrasi antarmuka /pemilih, PPUR, KPUM & Panwaslu", weeks: [5] },
    { no: "7", phase: "Pengujian Integritas", desc: "Uji unit Vitest (10 suite / 89 uji) & uji tamper rantai hash", weeks: [6, 7] },
    { no: "8", phase: "Pengujian Integritas", desc: "Simulasi re-vote, verifikasi struk & evaluasi konkurensi", weeks: [7] },
    { no: "9", phase: "Dokumentasi & Demo", desc: "Finalisasi laporan, tangkapan layar & presentasi akhir", weeks: [8] },
  ];

  const headerTop = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        rowSpan: 2,
        width: { size: 5, type: WidthType.PERCENTAGE },
        verticalAlign: VerticalAlign.CENTER,
        shading: { fill: "EAEAEA", type: ShadingType.CLEAR },
        borders: GRID_BORDER,
        children: [pRuns([{ text: "No", bold: true }], { align: AlignmentType.CENTER, size: 16, line: 200, after: 0 })],
      }),
      new TableCell({
        rowSpan: 2,
        width: { size: 55, type: WidthType.PERCENTAGE },
        verticalAlign: VerticalAlign.CENTER,
        shading: { fill: "EAEAEA", type: ShadingType.CLEAR },
        borders: GRID_BORDER,
        children: [pRuns([{ text: "Tahap & Aktivitas Pengerjaan", bold: true }], { align: AlignmentType.CENTER, size: 16, line: 200, after: 0 })],
      }),
      new TableCell({
        columnSpan: 8,
        width: { size: 40, type: WidthType.PERCENTAGE },
        verticalAlign: VerticalAlign.CENTER,
        shading: { fill: "EAEAEA", type: ShadingType.CLEAR },
        borders: GRID_BORDER,
        children: [pRuns([{ text: "Minggu Ke- (8 Minggu Pengerjaan)", bold: true }], { align: AlignmentType.CENTER, size: 16, line: 200, after: 0 })],
      }),
    ],
  });

  const headerSub = new TableRow({
    tableHeader: true,
    children: Array.from({ length: 8 }, (_, i) =>
      new TableCell({
        width: { size: 5, type: WidthType.PERCENTAGE },
        verticalAlign: VerticalAlign.CENTER,
        shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
        borders: GRID_BORDER,
        children: [pRuns([{ text: `M${i + 1}`, bold: true }], { align: AlignmentType.CENTER, size: 15, line: 200, after: 0 })],
      })
    ),
  });

  const bodyRows = activities.map(
    (act) =>
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            verticalAlign: VerticalAlign.CENTER,
            borders: GRID_BORDER,
            margins: { top: 45, bottom: 45, left: 40, right: 40 },
            children: [pRuns([{ text: act.no }], { align: AlignmentType.CENTER, size: 16, line: 200, after: 0 })],
          }),
          new TableCell({
            verticalAlign: VerticalAlign.CENTER,
            borders: GRID_BORDER,
            margins: { top: 45, bottom: 45, left: 70, right: 70 },
            children: [
              pRuns([{ text: `${act.phase}: `, bold: true }, { text: act.desc }], {
                align: AlignmentType.LEFT,
                size: 16,
                line: 210,
                after: 0,
              }),
            ],
          }),
          ...Array.from({ length: 8 }, (_, i) => {
            const active = act.weeks.includes(i + 1);
            return new TableCell({
              verticalAlign: VerticalAlign.CENTER,
              borders: GRID_BORDER,
              shading: active ? { fill: "3A5236", type: ShadingType.CLEAR } : undefined,
              children: [new Paragraph({ spacing: { line: 180, after: 0 }, children: [new TextRun({ text: "", size: 14 })] })],
            });
          }),
        ],
      })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    rows: [headerTop, headerSub, ...bodyRows],
  });
}

function makeImageBlock(filePath: string, width: number, height: number, spaceBefore = 110): Paragraph {
  const buf = fs.readFileSync(filePath);
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: spaceBefore, after: 40 },
    keepNext: true,
    children: [
      new ImageRun({
        type: "png",
        data: buf,
        transformation: { width, height },
      }),
    ],
  });
}

function makeCodeBox(lines: string[], fontSize = 14): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders: GRID_BORDER,
            shading: { fill: "FAFAFA", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: lines.map(
              (line) =>
                new Paragraph({
                  alignment: AlignmentType.LEFT,
                  spacing: { line: 205, after: 0 },
                  children: [new TextRun({ text: line, font: "Courier New", size: fontSize, color: "000000" })],
                })
            ),
          }),
        ],
      }),
    ],
  });
}

function makeFooter(): Footer {
  return new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 22, color: "000000" })],
      }),
    ],
  });
}

function makeTocEntry(label: string, hint: string, level = 0): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    indent: level > 0 ? { left: level * 320 } : undefined,
    spacing: { line: 250, after: 40 },
    children: [
      new TextRun({ text: `${label}  `, bold: level === 0, font: FONT, size: 21, color: "000000" }),
      new TextRun({ text: `(${hint})`, font: FONT, size: 19, color: "555555" }),
    ],
  });
}

function ieeeRef(num: number, runs: RunSpec[]): Paragraph {
  return pRuns([{ text: `[${num}]\t`, bold: false }, ...runs], {
    size: 21,
    line: 235,
    leftIndent: 520,
    hanging: 520,
    after: 95,
  });
}

const TEAM_MEMBERS: { no: string; name: string; nim: string; role: string }[] = [
  { no: "1", name: "Felich Pehagasa Ginting", nim: "202515026", role: "Project Manager" },
  { no: "2", name: "Evanuel Syaputra Saragih", nim: "202515022", role: "Anggota" },
  { no: "3", name: "Sri Wahyuni", nim: "202515056", role: "Anggota" },
  { no: "4", name: "Richo Dwi Putra Bukit", nim: "202515049", role: "Anggota" },
  { no: "5", name: "Putri Abelia", nim: "202515043", role: "Anggota" },
  { no: "6", name: "Rizky Fadhilah", nim: "202515051", role: "Anggota" },
];

async function generateProposal(): Promise<void> {
  const rootDir = path.resolve(__dirname, "..");
  const assetsDir = path.join(rootDir, "Dokumentasi", "05_WIREFRAME_DAN_MOCKUP_UIUX", "assets");
  const asset = (name: string): string => {
    const full = path.join(assetsDir, name);
    if (!fs.existsSync(full)) {
      throw new Error(`Berkas gambar tidak ditemukan: ${full}`);
    }
    return full;
  };

  // --- Verifikasi semua gambar yang akan disematkan ---
  const imgLogo = asset("logo-poltek-cwe.png");
  const imgErd = asset("erd-smart-pemira-zk.png");
  const imgLogin = asset("pemira-v2-login.png");
  const imgBoothMobile = asset("pemira-v2-booth-mobile.png");
  const imgVerif = asset("pemira-v2-verifikasi.png");

  const galleryItems: { file: string; w: number; h: number; title: string; note: string }[] = [
    { file: "verify-online-03-ppur-slip-qr.png", w: 420, h: 263, title: "Meja Registrasi PPUR dan Slip Token Ephemeral QR", note: "Verifikasi pemilih DPT dan penerbitan token 6 karakter tanpa menyimpan teks asli di basis data." },
    { file: "foto-07-bilik-dpm.png", w: 400, h: 281, title: "Bilik Suara — Surat Suara 1 (Pimpinan DPM)", note: "Menampilkan daftar calon lintas program studi (studyProgramId = NULL)." },
    { file: "foto-09-bilik-bem.png", w: 400, h: 281, title: "Bilik Suara — Surat Suara 2 (Presma & Wapresma BEM)", note: "Menampilkan pasangan calon BEM beserta foto potret dari tabel BLOB CandidatePhoto." },
    { file: "foto-10-bilik-hima.png", w: 400, h: 281, title: "Bilik Suara — Surat Suara 3 (HIMA Tersaring Prodi)", note: "Filter server-side berbasis VotingToken.studyProgramId agar hanya menampilkan calon himpunan pemilih." },
    { file: "sk-02-kartu-suara-kosong.png", w: 170, h: 368, title: "Opsi Suara Kosong / Kotak Kosong pada Tampilan Seluler", note: "Dukungan aturan calon tunggal (isEmptyBox = true, candidateId = NULL pada BallotBox)." },
    { file: "foto-11-review.png", w: 400, h: 281, title: "Layar Konfirmasi Pilihan Sebelum Transaksi Atomik", note: "Pemilih memeriksa ketiga pilihan sebelum dieksekusi dalam satu blok prisma.$transaction." },
    { file: "foto-12-sukses.png", w: 400, h: 281, title: "Layar Sukses Pengiriman Suara dan Struk Digital 12 Karakter", note: "Menampilkan awalan ballotHash sebagai bukti pencatatan tanpa membuka pilihan kandidat." },
    { file: "verify-online-11-terkunci-final.png", w: 170, h: 368, title: "Fitur Finalisasi Sukarela \"Kunci Suaraku\"", note: "Menetapkan kolom VotingToken.lockedAt untuk menutup akses re-vote model Estonia." },
    { file: "verify-up-04-receipt-found.png", w: 430, h: 194, title: "Verifikasi Mandiri Struk Digital (/cek-struk)", note: "Pencarian prefiks ballotHash untuk memastikan blok suara tercatat sah di TPS virtual." },
    { file: "verify-rbac-02-kpum-landing.png", w: 430, h: 194, title: "Dasbor KPUM — Kontrol Status Eleksi dan Pleno", note: "Antarmuka pengelolaan DPT, kandidat, status pemungutan, dan pembukaan kunci pleno." },
    { file: "monitor-panwaslu-light-01-top.png", w: 420, h: 263, title: "Monitor Panwaslu (Tema Terang) — Ringkasan KPI", note: "Agregasi partisipasi pemilih, status token aktif, dan pemantauan kondisi sistem." },
    { file: "verify-online-12-monitor-5rantai.png", w: 420, h: 263, title: "Monitor Panwaslu — Status Lima Rantai Hash SHA-256 Prodi", note: "Audit independen lima rantai Tps.lastChainHash (TPTP, TPHP, MANLOG, BD, TRPL)." },
    { file: "monitor-panwaslu-light-03-vault.png", w: 420, h: 263, title: "Brankas Pleno Vault Lock (HTTP 423) Sebelum Pembukaan", note: "Rekapitulasi suara terkunci di server selama ElectionSetting.plenoUnlocked bernilai false." },
    { file: "monitor-panwaslu-light-05-unlocked-results.png", w: 420, h: 263, title: "Hasil Rekapitulasi Pleno Terbuka (Latest-Ballot-Wins)", note: "Agregasi suara sah dari versi tertinggi voteVersion per token anonim pasca Pleno Unlock." },
    { file: "verify-up-08-ba-qr.png", w: 430, h: 194, title: "Berita Acara Model C-KWE dan Stempel QR Verifikasi", note: "Teks kanonikal hasil pleno beserta tanda tangan digital Ed25519 dan kode QR publik." },
    { file: "verify-up-01-operator-panel.png", w: 430, h: 194, title: "Panel Manajemen Operator RBAC", note: "Pengelolaan akun pada tabel Operator (scrypt password hash, role, scope TPS PPUR, 2FA TOTP)." },
    { file: "verify-auth-01-login-log-card.png", w: 430, h: 194, title: "Kartu Log Aktivitas Login Append-Only", note: "Pembacaan AuditLog untuk peristiwa autentikasi petugas tanpa menyentuh tabel suara." },
  ];

  // Validasi semua file galeri ada sebelum menyusun dokumen
  for (const g of galleryItems) {
    asset(g.file);
  }

  // Ambil potongan skema asli dari prisma/schema.prisma agar 100% akurat
  const schemaLines = fs.readFileSync(path.join(rootDir, "prisma", "schema.prisma"), "utf-8").split(/\r?\n/);
  const extractModel = (modelName: string): string[] => {
    const start = schemaLines.findIndex((l) => l.trim().startsWith(`model ${modelName} {`));
    if (start === -1) return [];
    const end = schemaLines.findIndex((l, idx) => idx > start && l.trim() === "}");
    return schemaLines.slice(start, end + 1).filter((l) => !l.trim().startsWith("//"));
  };
  const ddlSnippet = [
    ...extractModel("Tps"),
    "",
    ...extractModel("Voter"),
    "",
    ...extractModel("VotingToken"),
    "",
    ...extractModel("BallotBox"),
    "",
    ...extractModel("CandidatePhoto"),
    "",
    ...extractModel("RateLimitBucket"),
  ];

  const TITLE_UPPER =
    "RANCANG BANGUN BASIS DATA ZERO-KNOWLEDGE DENGAN RANTAI HASH SHA-256 DAN TRANSAKSI ATOMIK ACID PADA SISTEM E-VOTING SMART PEMIRA POLITEKNIK KELAPA SAWIT CITRA WIDYA EDUKASI";
  const TITLE_NORMAL =
    "Rancang Bangun Basis Data Zero-Knowledge dengan Rantai Hash SHA-256 dan Transaksi Atomik ACID pada Sistem E-Voting Smart Pemira Politeknik Kelapa Sawit Citra Widya Edukasi";

  // ===========================================================================
  // SECTION 1: SAMPUL & HALAMAN PERSETUJUAN SEDERHANA (TANPA NOMOR HALAMAN)
  // ===========================================================================
  const coverAndApproval: (Paragraph | Table)[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 80 },
      children: [new TextRun({ text: "PROPOSAL TUGAS AKHIR MATA KULIAH", bold: true, font: FONT, size: 30 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 200 },
      children: [new TextRun({ text: "PEMROGRAMAN DATABASE TERAPAN (SEMESTER 3)", bold: true, font: FONT, size: 24 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 40, after: 220, line: 310 },
      children: [new TextRun({ text: TITLE_UPPER, bold: true, font: FONT, size: 24 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 60, after: 220 },
      children: [
        new ImageRun({
          type: "png",
          data: fs.readFileSync(imgLogo),
          transformation: { width: 112, height: 112 },
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 40, after: 40 },
      children: [new TextRun({ text: "Dosen Pengampu :", font: FONT, size: 22 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 220 },
      children: [new TextRun({ text: "Ahmad Rizal, S.T., M.M.S.I.", bold: true, font: FONT, size: 24 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 20, after: 80 },
      children: [new TextRun({ text: "Disusun oleh Kelompok :", font: FONT, size: 22 })],
    }),
    makeIeeeTable(
      ["No", "Nama Mahasiswa", "NIM", "Status"],
      TEAM_MEMBERS.map((m) => [m.no, m.name, m.nim, m.role]),
      [7, 45, 20, 28],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER],
      19
    ),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 480, after: 30, line: 260 },
      children: [new TextRun({ text: "PROGRAM STUDI TEKNOLOGI REKAYASA PERANGKAT LUNAK", bold: true, font: FONT, size: 22 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 30, line: 260 },
      children: [new TextRun({ text: "POLITEKNIK KELAPA SAWIT CITRA WIDYA EDUKASI", bold: true, font: FONT, size: 22 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 0, line: 260 },
      children: [new TextRun({ text: "BEKASI — 2026", bold: true, font: FONT, size: 22 })],
    }),

    // --- HALAMAN PERSETUJUAN SEDERHANA ---
    new Paragraph({ children: [new PageBreak()] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 320 },
      children: [new TextRun({ text: "HALAMAN PERSETUJUAN", bold: true, font: FONT, size: 28 })],
    }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        ["Judul Proyek", ":", TITLE_NORMAL],
        ["Mata Kuliah", ":", "Pemrograman Database Terapan"],
        ["Semester", ":", "3 (Tiga) — Program Studi TRPL"],
        ["Dosen Pengampu", ":", "Ahmad Rizal, S.T., M.M.S.I."],
        ["Jumlah Anggota", ":", "6 (Enam) Mahasiswa"],
      ].map(
        ([k, sep, v]) =>
          new TableRow({
            children: [
              new TableCell({
                width: { size: 26, type: WidthType.PERCENTAGE },
                borders: NO_BORDER,
                margins: { top: 60, bottom: 60, left: 0, right: 60 },
                children: [pRuns([{ text: k, bold: true }], { align: AlignmentType.LEFT, line: 300, after: 0 })],
              }),
              new TableCell({
                width: { size: 4, type: WidthType.PERCENTAGE },
                borders: NO_BORDER,
                margins: { top: 60, bottom: 60, left: 0, right: 40 },
                children: [pRuns([{ text: sep }], { align: AlignmentType.CENTER, line: 300, after: 0 })],
              }),
              new TableCell({
                width: { size: 70, type: WidthType.PERCENTAGE },
                borders: NO_BORDER,
                margins: { top: 60, bottom: 60, left: 0, right: 0 },
                children: [pRuns([{ text: v }], { align: AlignmentType.JUSTIFIED, line: 300, after: 0 })],
              }),
            ],
          })
      ),
    }),
    pRuns([{ text: "Tim Penyusun:" }], { align: AlignmentType.LEFT, before: 240, after: 80 }),
    makeIeeeTable(
      ["No", "Nama Lengkap", "NIM", "Status"],
      TEAM_MEMBERS.map((m) => [m.no, m.name, m.nim, m.role]),
      [7, 45, 20, 28],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER],
      18
    ),
    pRuns(
      [
        {
          text: "Proposal tugas akhir mata kuliah ini diajukan sebagai rencana perancangan, implementasi, dan pengujian basis data proyek kelompok Semester 3.",
        },
      ],
      { align: AlignmentType.CENTER, before: 360, after: 320 }
    ),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              borders: NO_BORDER,
              children: [
                pRuns([{ text: "Mengetahui," }], { align: AlignmentType.CENTER, after: 20 }),
                pRuns([{ text: "Dosen Pengampu Mata Kuliah" }], { align: AlignmentType.CENTER, after: 860 }),
                pRuns([{ text: "Ahmad Rizal, S.T., M.M.S.I.", bold: true }], { align: AlignmentType.CENTER, after: 20 }),
                pRuns([{ text: "Pemrograman Database Terapan" }], { align: AlignmentType.CENTER, size: 20, after: 0 }),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              borders: NO_BORDER,
              children: [
                pRuns([{ text: "Bekasi, Desember 2026" }], { align: AlignmentType.CENTER, after: 20 }),
                pRuns([{ text: "Project Manager Kelompok" }], { align: AlignmentType.CENTER, after: 860 }),
                pRuns([{ text: "Felich Pehagasa Ginting", bold: true }], { align: AlignmentType.CENTER, after: 20 }),
                pRuns([{ text: "NIM. 202515026" }], { align: AlignmentType.CENTER, size: 20, after: 0 }),
              ],
            }),
          ],
        }),
      ],
    }),
  ];

  // ===========================================================================
  // SECTION 2: BAGIAN AWAL (ROMAWI KECIL i, ii, iii, ...) — HANYA ABSTRAK ID
  // ===========================================================================
  const frontMatter: (Paragraph | Table)[] = [
    chapterHeading("ABSTRAK"),
    pRuns([{ text: "Judul : ", bold: true }, { text: TITLE_NORMAL }], {
      align: AlignmentType.LEFT,
      line: 240,
      after: 60,
    }),
    pRuns(
      [
        { text: "Mata Kuliah : ", bold: true },
        { text: "Pemrograman Database Terapan (Semester 3) — Dosen Pengampu: Ahmad Rizal, S.T., M.M.S.I." },
      ],
      { align: AlignmentType.LEFT, line: 240, after: 160 }
    ),
    pRuns(
      [
        {
          text: "Pemilihan Umum Raya Mahasiswa (Pemira) di Politeknik Kelapa Sawit Citra Widya Edukasi (Poltek CWE) membutuhkan perancangan basis data yang mampu mencatat penggunaan hak pilih tanpa membuka tautan antara identitas mahasiswa dan pilihan kandidat. Pada skema relasional konvensional, tabel suara umumnya menyimpan kunci asing voter_id atau nim sehingga administrator basis data berpotensi membaca pilihan pemilih. Proyek tugas akhir mata kuliah Pemrograman Database Terapan ini merancang dan mengimplementasikan basis data sistem e-voting Smart Pemira menggunakan 13 entitas Prisma dengan pola zero-knowledge ballot isolation yang meniadakan seluruh kunci asing antara tabel daftar pemilih (Voter) dan kotak suara (BallotBox) maupun token bilik (VotingToken). Konsistensi penulisan lintas tabel dijaga melalui transaksi atomik ACID 6-langkah yang menghapus kolom jembatan transien (pendingTokenHash = NULL) bersamaan dengan penulisan tiga surat suara dan pembaruan kepala rantai hash SHA-256 pada lima TPS virtual program studi. Proyek ini turut menerapkan kueri agregasi re-vote model Estonia (latest-ballot-wins berbasis voteVersion), penyimpanan biner BLOB WebP (CandidatePhoto), catatan audit append-only (AuditLog), tabel pembatas laju persisten (RateLimitBucket), serta dukungan Dual-Mode SQLite WAL lokal dan Turso LibSQL. Pengujian otomatis mencakup 10 suite Vitest (89 kasus uji) yang memverifikasi isolasi data, keutuhan transaksi, deteksi manipulasi rantai hash, dan kontrol akses.",
        },
      ],
      { indent: true, line: 240, after: 160 }
    ),
    pRuns(
      [
        { text: "Kata kunci : ", bold: true },
        { text: "basis data terapan, zero-knowledge, transaksi ACID, SHA-256 hash chaining, Prisma ORM, SQLite/LibSQL" },
      ],
      { align: AlignmentType.LEFT, line: 240, after: 0 }
    ),

    // KATA PENGANTAR
    chapterHeading("KATA PENGANTAR", true),
    body(
      "Puji syukur kami panjatkan ke hadirat Tuhan Yang Maha Esa atas rahmat dan penyertaan-Nya sehingga proposal tugas akhir mata kuliah Pemrograman Database Terapan (Semester 3) ini dapat diselesaikan. Proposal ini memaparkan rancangan basis data, transaksi atomik, pengindeksan, kueri agregasi, dan rencana pengujian pada sistem e-voting Smart Pemira Poltek CWE."
    ),
    body("Ucapan terima kasih kami sampaikan kepada:"),
    numberedItem("1.", [
      { text: "Bapak Ahmad Rizal, S.T., M.M.S.I. ", bold: true },
      { text: "selaku Dosen Pengampu mata kuliah Pemrograman Database Terapan atas materi, bimbingan, dan arahan selama perkuliahan Semester 3." },
    ]),
    numberedItem("2.", [
      { text: "Orang tua dan keluarga seluruh anggota kelompok atas dukungan moral dan doa." },
    ]),
    numberedItem("3.", [
      { text: "Rekan-rekan kelas Program Studi Teknologi Rekayasa Perangkat Lunak angkatan 2025 serta seluruh anggota tim yang telah bekerja sama menyusun rancangan basis data dan dokumentasi ini." },
    ]),
    body(
      "Kami menyadari proposal ini masih memiliki keterbatasan. Masukan dan arahan dari dosen pengampu sangat diharapkan guna menyempurnakan implementasi akhir proyek mata kuliah ini."
    ),
    pRuns([{ text: "Bekasi, Desember 2026" }], { align: AlignmentType.RIGHT, before: 240, after: 20 }),
    pRuns([{ text: "Hormat kami," }], { align: AlignmentType.RIGHT, after: 560 }),
    pRuns([{ text: "Kelompok Smart Pemira (Project Manager)", bold: true }], { align: AlignmentType.RIGHT, after: 0 }),

    // DAFTAR ISI
    chapterHeading("DAFTAR ISI", true),
    makeTocEntry("HALAMAN PERSETUJUAN", "—"),
    makeTocEntry("ABSTRAK", "i"),
    makeTocEntry("KATA PENGANTAR", "ii"),
    makeTocEntry("DAFTAR ISI", "iii"),
    makeTocEntry("DAFTAR GAMBAR", "iv"),
    makeTocEntry("DAFTAR TABEL", "v"),
    makeTocEntry("BAB I PENDAHULUAN", "Bab I"),
    makeTocEntry("1.1 Latar Belakang", "Bab I", 1),
    makeTocEntry("1.2 Rumusan Masalah dan Tujuan", "Bab I", 1),
    makeTocEntry("1.3 Ruang Lingkup dan Batasan", "Bab I", 1),
    makeTocEntry("BAB II LANDASAN TEORI", "Bab II"),
    makeTocEntry("2.1 Basis Data Relasional, Normalisasi, dan Transaksi ACID", "Bab II", 1),
    makeTocEntry("2.2 Arsitektur Zero-Knowledge Ballot dan Re-vote Estonia", "Bab II", 1),
    makeTocEntry("2.3 Integritas SHA-256 Hash Chaining dan Dual-Mode SQLite/LibSQL", "Bab II", 1),
    makeTocEntry("2.4 Ringkasan Studi Terdahulu", "Bab II", 1),
    makeTocEntry("2.5 Perangkat dan Teknologi Pengembangan", "Bab II", 1),
    makeTocEntry("BAB III PERANCANGAN BASIS DATA DAN SISTEM", "Bab III"),
    makeTocEntry("3.1 Kebutuhan Fungsional dan Non-Fungsional Database", "Bab III", 1),
    makeTocEntry("3.2 Entity Relationship Diagram (ERD) Zero-Knowledge", "Bab III", 1),
    makeTocEntry("3.3 Kamus Data Ringkas, Constraint, dan Indexing", "Bab III", 1),
    makeTocEntry("3.4 Transaksi Atomik ACID 6-Langkah dan Query Agregasi", "Bab III", 1),
    makeTocEntry("3.5 Pratinjau Antarmuka Utama Sistem", "Bab III", 1),
    makeTocEntry("BAB IV RENCANA PENGUJIAN DAN JADWAL PENGERJAAN", "Bab IV"),
    makeTocEntry("4.1 Rencana dan Hasil Pengujian Database", "Bab IV", 1),
    makeTocEntry("4.2 Jadwal Pengerjaan Kelompok (8 Minggu)", "Bab IV", 1),
    makeTocEntry("4.3 Pembagian Tugas Tim Kelompok", "Bab IV", 1),
    makeTocEntry("DAFTAR PUSTAKA", "Daftar Pustaka"),
    makeTocEntry("LAMPIRAN 1 — Skema Basis Data Inti (prisma/schema.prisma)", "Lampiran 1"),
    makeTocEntry("LAMPIRAN 2 — Galeri Tangkapan Layar Lengkap Modul Sistem", "Lampiran 2"),

    // DAFTAR GAMBAR
    chapterHeading("DAFTAR GAMBAR", true),
    makeTocEntry("Gambar 1. Entity Relationship Diagram (ERD) Smart Pemira — 13 Entitas Zero-Knowledge", "Bab III"),
    makeTocEntry("Gambar 2. Alur Transaksi Atomik ACID 6-Langkah dan Pembaruan Rantai Hash SHA-256", "Bab III"),
    makeTocEntry("Gambar 3. Gerbang Masuk Petugas RBAC dan Portal Utama Smart Pemira (v2)", "Bab III"),
    makeTocEntry("Gambar 4. Bilik Suara Mandiri BYOD (/pemilih) pada Layar Seluler 375 px (v2)", "Bab III"),
    makeTocEntry("Gambar 5. Portal Verifikasi Publik Berita Acara Model C-KWE (/verifikasi, v2)", "Bab III"),
    ...galleryItems.map((g, i) => makeTocEntry(`Gambar ${i + 6}. ${g.title}`, "Lampiran 2")),

    // DAFTAR TABEL
    chapterHeading("DAFTAR TABEL", true),
    makeTocEntry("Tabel 1. Perbandingan Pendekatan Basis Data dan Integritas pada Studi Terdahulu", "Bab II"),
    makeTocEntry("Tabel 2. Daftar Kebutuhan Fungsional Berbasis Basis Data (KF1–KF6)", "Bab III"),
    makeTocEntry("Tabel 3. Daftar Kebutuhan Non-Fungsional Basis Data dan Keamanan (KNF1–KNF4)", "Bab III"),
    makeTocEntry("Tabel 4. Kamus Data Ringkas 13 Entitas Prisma dan Strategi Isolasi Zero-Knowledge", "Bab III"),
    makeTocEntry("Tabel 5. Ringkasan Constraint Unik, Foreign Key, dan Indeks Komposit", "Bab III"),
    makeTocEntry("Tabel 6. Rencana dan Hasil Pengujian Database Otomatis (Vitest)", "Bab IV"),
    makeTocEntry("Tabel 7. Jadwal Pengerjaan Proyek Kelompok (8 Minggu)", "Bab IV"),
    makeTocEntry("Tabel 8. Susunan Tim Kelompok (6 Mahasiswa)", "Bab IV"),
  ];

  // ===========================================================================
  // SECTION 3: ISI UTAMA (BAB I–IV, DAFTAR PUSTAKA, LAMPIRAN — ANGKA ARAB)
  // ===========================================================================
  const mainBody: (Paragraph | Table)[] = [
    // --- BAB I ---
    chapterHeading("BAB I\nPENDAHULUAN"),
    subHeading("1.1 Latar Belakang"),
    body(
      "Pemilihan Umum Raya Mahasiswa (Pemira) di Politeknik Kelapa Sawit Citra Widya Edukasi (Poltek CWE) memilih tiga kategori kepemimpinan sekaligus, yaitu Dewan Perwakilan Mahasiswa (DPM), Presiden dan Wakil Presiden Badan Eksekutif Mahasiswa (BEM), serta Ketua Himpunan Mahasiswa (HIMA) pada lima program studi (TPTP, TPHP, MANLOG, BD, dan TRPL) [1]. Ketika proses pemungutan suara dipindahkan ke sistem digital, tantangan utama bukan sekadar membangun tampilan web, melainkan merancang basis data yang sanggup mencatat status hak pilih agar mahasiswa tidak memilih dua kali, sekaligus memastikan tidak ada relasi data yang membuka pilihan kandidat siapa pun — termasuk bagi administrator basis data."
    ),
    body(
      "Pada implementasi basis data relasional konvensional, tabel hasil suara kerap menyimpan kunci asing voter_id atau nim secara langsung. Selain melanggar kerahasiaan suara, perubahan baris data pada tabel suara sulit diketahui apabila tidak terdapat rantai integritas. Melalui mata kuliah Pemrograman Database Terapan (Semester 3), studi kasus ini menjadi penerapan langsung materi pemodelan ERD, pemisahan domain tabel (zero-knowledge isolation), transaksi atomik ACID lintas tabel [2], perancangan constraint unik dan indeks [3], kueri agregasi bersyarat untuk re-vote model Estonia dan aturan calon tunggal (>50%) [1], [4], serta pengelolaan media biner BLOB dan mesin basis data ganda (SQLite WAL lokal dan Turso LibSQL)."
    ),
    pRuns(
      [
        {
          text: "Berdasarkan kebutuhan tersebut, kelompok kami menyusun proyek tugas akhir berupa perancangan dan implementasi basis data sistem e-voting ",
        },
        { text: "Smart Pemira", bold: true },
        { text: " dengan " },
        { text: "13 entitas Prisma", bold: true },
        { text: ", transaksi atomik 6-langkah, rantai hash linier " },
        { text: "SHA-256", bold: true },
        { text: " per program studi [5], serta catatan audit " },
        { text: "append-only", italic: true },
        { text: "." },
      ],
      { indent: true }
    ),

    subHeading("1.2 Rumusan Masalah dan Tujuan"),
    body("Rumusan masalah yang dijawab melalui proyek ini:", false),
    numberedItem("1.", [
      { text: "Bagaimana merancang skema basis data relasional yang mencegah suara ganda sekaligus memutus total relasi antara identitas pemilih (" },
      { text: "Voter", mono: true },
      { text: ") dan kotak suara (" },
      { text: "BallotBox", mono: true },
      { text: ")?" },
    ]),
    numberedItem("2.", [
      { text: "Bagaimana menjaga konsistensi pembaruan token, suara, status pemilih, kepala rantai hash, dan log audit dalam satu operasi atomik ACID bebas kondisi balapan?" },
    ]),
    numberedItem("3.", [
      { text: "Bagaimana menyusun kueri agregasi yang tepat untuk mekanisme re-vote (latest-ballot-wins) serta aturan calon tunggal melawan Kotak Kosong (>50%)?" },
    ]),
    numberedItem("4.", [
      { text: "Bagaimana memverifikasi keutuhan isi basis data secara matematis tanpa memerlukan infrastruktur blockchain yang berat?" },
    ]),

    body("Tujuan proyek tugas akhir ini adalah:", false),
    numberedItem("1.", [
      { text: "Menghasilkan ERD dan kamus data 13 entitas berbasis isolasi zero-knowledge sesuai aturan Pemira Poltek CWE." },
    ]),
    numberedItem("2.", [
      { text: "Mengimplementasikan transaksi atomik ACID 6-langkah, constraint unik, indeks komposit, penyimpanan BLOB WebP (CandidatePhoto), serta pembatas laju persisten (RateLimitBucket)." },
    ]),
    numberedItem("3.", [
      { text: "Menerapkan kueri agregasi latest-ballot-wins dan verifikasi rantai hash SHA-256 pada lima TPS virtual program studi." },
    ]),
    numberedItem("4.", [
      { text: "Memvalidasi fungsionalitas dan integritas data menggunakan 10 suite pengujian otomatis Vitest (89 kasus uji)." },
    ]),

    subHeading("1.3 Ruang Lingkup dan Batasan"),
    numberedItem("1.", [
      { text: "Fokus utama proyek adalah perancangan, pemrograman, dan pengujian basis data pada aplikasi Smart Pemira (3 kategori surat suara, 5 program studi, 5 peran operator RBAC)." },
    ]),
    numberedItem("2.", [
      { text: "Antarmuka web, autentikasi dua faktor TOTP (RFC 6238), dan tanda tangan Berita Acara Model C-KWE berbasis Ed25519 (RFC 8032) diimplementasikan secukupnya sebagai lapisan pendukung sistem." },
    ]),
    numberedItem("3.", [
      { text: "Sesuai skala tugas akhir mata kuliah semester 3, dokumen ini berfokus pada aspek perangkat lunak dan basis data tanpa mencakup pengadaan perangkat keras produksi maupun anggaran belanja kampus." },
    ]),
    numberedItem("4.", [
      { text: "Pengujian dilakukan menggunakan data simulasi terstruktur pada lingkungan SQLite lokal dan Turso LibSQL uji." },
    ]),

    // --- BAB II ---
    chapterHeading("BAB II\nLANDASAN TEORI", true),
    subHeading("2.1 Basis Data Relasional, Normalisasi, dan Transaksi ACID"),
    body(
      "Basis data relasional menata data dalam tabel yang dihubungkan melalui kunci utama (primary key), kunci asing (foreign key), constraint unik, dan indeks untuk menjaga integritas referensial serta kecepatan kueri [2]. Pada sistem dengan pembaruan konkuren lintas tabel, keandalan penyimpanan bertumpu pada empat sifat transaksi ACID: Atomicity (semua perintah berhasil bersama atau di-rollback utuh), Consistency (seluruh aturan dan constraint tetap valid), Isolation (transaksi paralel tidak saling merusak), dan Durability (data hasil commit bertahan permanen) [2], [3]. Di Prisma ORM, operasi ini dijalankan menggunakan blok prisma.$transaction."
    ),

    subHeading("2.2 Arsitektur Zero-Knowledge Ballot dan Re-vote Estonia"),
    body(
      "Kerahasiaan pilihan diatur oleh asas LUBER JURDIL dalam UUD IKM Poltek CWE [1]. Untuk mencegah pengelola basis data memetakan NIM ke pilihan kandidat, tabel identitas pemilih (Voter) diisolasi penuh dari tabel kotak suara (BallotBox) dan token (VotingToken). Masuk bilik memakai token 6 karakter berbasis CSPRNG [6] (alfabet Crockford Base32, ruang kunci 32^6 = 1.073.741.824 kombinasi, masa berlaku 10 menit), sementara basis data hanya menyimpan hash SHA-256-nya (tokenHash). Untuk meredam paksaan, sistem menerapkan re-vote model Estonia seperti dianalisis Springall et al. [4]: selama pemungutan dibuka, pemilih boleh mengganti pilihan dan rekapitulasi hanya menghitung baris dengan voteVersion tertinggi per token (latest-ballot-wins)."
    ),

    subHeading("2.3 Integritas SHA-256 Hash Chaining dan Dual-Mode SQLite/LibSQL"),
    body(
      "Manipulasi baris basis data secara diam-diam dapat dideteksi menggunakan rantai hash linier SHA-256 (NIST FIPS PUB 180-4) [5]. Tiap baris BallotBox pada TPS virtual prodi p menyimpan ballotHash yang diturunkan dari hash blok sebelumnya (H_{i-1}), UUID acak, kategori, kandidat atau kotak kosong, waktu teracak (temporal jitter 30–180 detik), serta garam unik prodi (Tps.chainSalt). Satu perubahan bit merusak seluruh blok berikutnya pada pengecekan linier O(N)."
    ),
    body(
      "Sistem memakai strategi Dual-Mode Database: SQLite lokal dengan Write-Ahead Logging (WAL) untuk pengembangan dan uji jaringan lokal, serta Turso LibSQL (@libsql/client) untuk lingkungan cloud daring. Sebagai lapisan keamanan tambahan pada tabel tata kelola, tanda tangan digital Ed25519 (RFC 8032) [7] mengesahkan Berita Acara Model C-KWE dan TOTP (RFC 6238) [8] melindungi akun operator."
    ),

    subHeading("2.4 Ringkasan Studi Terdahulu"),
    tableCaption(1, "Perbandingan Pendekatan Basis Data dan Integritas pada Studi Terdahulu"),
    makeIeeeTable(
      ["Studi & Tahun", "Pendekatan Data", "Kelebihan", "Keterbatasan", "Penerapan di Smart Pemira"],
      [
        ["Oprea et al. (2023) [9]", "Blockchain Ethereum", "Buku besar tak terubah", "Biaya gas & beban node tinggi", "Rantai hash SHA-256 ringan di tabel SQL"],
        ["Chaabane et al. (2022) [10]", "Blockchain PoA (Raspberry Pi)", "Hemat energi di lab", "Perlu klaster hardware khusus", "Dual-mode SQLite WAL / Turso LibSQL"],
        ["Balogun & Ayegbusi (2026) [11]", "Web PHP + MySQL", "Ringan & cepat untuk kampus", "Tabel terpusat tanpa zero-knowledge", "Isolasi 0:0 Voter–BallotBox + hash chain"],
        ["Singh (2026) [12]", "Blind sig. & permissioned ledger", "Verifikasi end-to-end", "Komputasi klien & ledger kompleks", "Klien web ringan + struk 12 karakter"],
      ],
      [19, 19, 18, 22, 22]
    ),

    subHeading("2.5 Perangkat dan Teknologi Pengembangan"),
    numberedItem("1.", [{ text: "Basis Data & ORM: ", bold: true }, { text: "Prisma ORM 6.11.1, SQLite (WAL), Turso LibSQL (@libsql/client & @prisma/adapter-libsql)." }]),
    numberedItem("2.", [{ text: "Kerangka Aplikasi & Validasi: ", bold: true }, { text: "Next.js 16 (App Router), React 19, TypeScript 5, Zod 4 (readJson), Tailwind CSS v4." }]),
    numberedItem("3.", [{ text: "Kriptografi & Media Biner: ", bold: true }, { text: "node:crypto (CSPRNG, SHA-256, scrypt, AES-256-GCM, Ed25519), WebCrypto API, dan sharp (kompresi WebP 3:4 ke BLOB)." }]),
    numberedItem("4.", [{ text: "Pengujian & Dokumen: ", bold: true }, { text: "Vitest 5 (10 suite / 89 uji), pdf-lib, dan qrcode." }]),

    // --- BAB III ---
    chapterHeading("BAB III\nPERANCANGAN BASIS DATA DAN SISTEM", true),
    subHeading("3.1 Kebutuhan Fungsional dan Non-Fungsional Database"),
    tableCaption(2, "Daftar Kebutuhan Fungsional Berbasis Basis Data (KF1–KF6)"),
    makeIeeeTable(
      ["Kode", "Modul", "Kebutuhan Fungsional Basis Data"],
      [
        ["KF1", "DPT & Kandidat", "Impor CSV anti-duplikasi NIM (unique), CRUD paslon DPM/BEM/HIMA, serta penyimpanan BLOB WebP 3:4 di CandidatePhoto."],
        ["KF2", "Token & Scoping", "Penerbitan token CSPRNG 6 karakter (tokenHash unik, TTL 10 mnt) dan isolasi wilayah TPS bagi operator PPUR."],
        ["KF3", "Suara Anonim & Re-vote", "Penulisan 3 surat suara dalam satu $transaction, penaikan voteVersion, dan Kunci Suaraku (lockedAt)."],
        ["KF4", "Rantai Hash & Audit", "Pembaruan Tps.lastChainHash berantai SHA-256 per prodi serta pencatatan AuditLog append-only bebas nama kandidat."],
        ["KF5", "Vault Lock & Pleno", "Kunci endpoint hasil (HTTP 423) hingga plenoUnlocked = true, agregasi latest-ballot-wins, dan aturan calon tunggal (>50%)."],
        ["KF6", "Arsip & Rate Limit", "Penyimpanan multi-sig Ed25519 (ElectionSetting), kapsul arsip (ElectionArchive), sengketa (ElectionIncident), dan RateLimitBucket."],
      ],
      [9, 22, 69],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT]
    ),
    tableCaption(3, "Daftar Kebutuhan Non-Fungsional Basis Data dan Keamanan (KNF1–KNF4)"),
    makeIeeeTable(
      ["Kode", "Kategori", "Target Spesifikasi"],
      [
        ["KNF1", "Isolasi Zero-Knowledge", "0 kolom voterId/nim pada BallotBox & VotingToken; pendingTokenHash wajib di-NULL-kan saat transaksi commit."],
        ["KNF2", "Integritas & ACID", "Transaksi atomik bebas race condition, 0 hash-chain fork, validasi Zod readJson pada seluruh mutasi API."],
        ["KNF3", "Indeks & Kinerja", "Indeks komposit pada VotingToken, BallotBox, AuditLog, dan ElectionIncident agar kueri tetap responsif."],
        ["KNF4", "Keamanan Akses", "Sandi di-hash scrypt, secret 2FA TOTP terenkripsi AES-256-GCM, serta rute lama /api/kiosk/* mengembalikan HTTP 410 Gone."],
      ],
      [9, 24, 67],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT]
    ),

    subHeading("3.2 Entity Relationship Diagram (ERD) Zero-Knowledge"),
    body(
      "Gambar 1 menampilkan rancangan Entity Relationship Diagram (ERD) lengkap untuk 13 entitas nyata pada prisma/schema.prisma beserta notasi kardinalitas Crow's Foot dan batas pemisah Zero-Knowledge Barrier (0:0) yang melarang relasi kunci asing dari Voter ke VotingToken maupun BallotBox."
    ),
    makeImageBlock(imgErd, 464, 294, 80),
    figureCaption(1, "Entity Relationship Diagram (ERD) Smart Pemira — 13 Entitas Prisma & Isolasi Zero-Knowledge", 80),
    ...figureNotes(1, [
      "Sisi kiri (biru) menampung domain master (StudyProgram, Tps), identitas pemilih (Voter), dan akun petugas (Operator).",
      "Sisi kanan (terakota/hijau) menampung kredensial anonim (VotingToken), kotak suara berantai hash (BallotBox), kandidat, serta BLOB foto (CandidatePhoto).",
      "Lima entitas baris bawah (AuditLog, ElectionIncident, ElectionSetting, ElectionArchive, RateLimitBucket) berdiri independen tanpa FK ke pilihan kandidat maupun NIM pemilih.",
    ]),

    subHeading("3.3 Kamus Data Ringkas, Constraint, dan Indexing"),
    tableCaption(4, "Kamus Data Ringkas 13 Entitas Prisma dan Strategi Isolasi Zero-Knowledge"),
    makeIeeeTable(
      ["No", "Entitas", "Domain", "Atribut Kunci & Fungsi Utama", "Isolasi ZK"],
      [
        ["1", "StudyProgram", "Master", "id (PK), name, colorPrimary, colorTint — 5 prodi kampus", "Bebas suara"],
        ["2", "Tps", "Master", "id (PK), chainSalt (UK), lastChainHash — 5 rantai hash virtual", "Bebas identitas"],
        ["3", "Voter", "Identitas", "id (PK), nim (UK), studyProgramId, tpsId, status, pendingTokenHash (tmp)", "0:0 ke BallotBox"],
        ["4", "VotingToken", "Kredensial", "id (PK), tokenHash (UK), status, expiresAt, lockedAt, revoteCount", "0 voterId/nim"],
        ["5", "BallotBox", "Kotak Suara", "id (UUIDv4), category, candidateId?, isEmptyBox, tokenId?, voteVersion, ballotHash", "0 voterId/nim"],
        ["6", "Candidate", "Master", "id (PK), category, studyProgramId?, number, presidentName, isEmptyBox", "Bebas identitas"],
        ["7", "CandidatePhoto", "Media BLOB", "id (PK), candidateId (FK), role, mimeType, data (Bytes WebP 3:4)", "Bebas identitas"],
        ["8", "AuditLog", "Pengawasan", "id (PK), event, detail, tpsId?, createdAt — log append-only", "Bebas pilihan"],
        ["9", "ElectionIncident", "Pengawasan", "id (PK), ticketNumber (UK), reporterNim, status, verdict", "Bebas pilihan"],
        ["10", "ElectionSetting", "Tata Kelola", "id='main', votingOpen, emergencyFreeze, plenoUnlocked, baSignaturesJson", "Singleton"],
        ["11", "ElectionArchive", "Arsip", "id (PK), archiveCode (UK), summaryJson, canonical, signatureEd25519", "Read-only"],
        ["12", "Operator", "Keamanan", "id (PK), username (UK), passwordHash (scrypt), role, tpsId?, totpSecret", "0:0 ke BallotBox"],
        ["13", "RateLimitBucket", "Keamanan", "key (PK), count, windowStart, lockedUntil, lockCount", "Persisten"],
      ],
      [5, 17, 13, 49, 16],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.CENTER],
      16
    ),

    tableCaption(5, "Ringkasan Constraint Unik, Foreign Key, dan Indeks Komposit"),
    makeIeeeTable(
      ["Tipe Constraint / Indeks", "Entitas & Kolom", "Tujuan Teknis"],
      [
        ["Unique (@@unique / @unique)", "Voter.nim, Tps.chainSalt, VotingToken.tokenHash, Operator.username", "Cegah duplikasi DPT, salt, hash token & akun"],
        ["Composite Unique + Cascade", "CandidatePhoto(candidateId, role) ON DELETE CASCADE", "1 foto/peran/paslon; bersih otomatis saat hapus"],
        ["Unique Arsip & Tiket", "ElectionIncident.ticketNumber, ElectionArchive.archiveCode", "Penomoran unik tiket sengketa & kapsul arsip"],
        ["Composite Index (TTL)", "VotingToken(status, expiresAt)", "Percepat kedaluwarsa & validasi token aktif"],
        ["Composite Index (Tally)", "BallotBox(tpsId, createdAt), BallotBox(tokenId, voteVersion)", "Percepat audit rantai & query latest-ballot-wins"],
        ["Index Audit & Sengketa", "AuditLog(event, createdAt), ElectionIncident(status, createdAt)", "Percepat filter log Panwaslu & antrean tiket"],
      ],
      [25, 42, 33],
      [AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT],
      16
    ),

    subHeading("3.4 Transaksi Atomik ACID 6-Langkah dan Query Agregasi"),
    body(
      "Alur pengiriman suara dieksekusi di dalam satu transaksi atomik (prisma.$transaction) agar kegagalan pada satu langkah membatalkan seluruh perubahan (rollback). Gambar 2 merangkum enam langkah transaksi tersebut."
    ),
    makeCodeBox([
      "================== TRANSAKSI ATOMIK 6-LANGKAH (prisma.$transaction) ==================",
      "1. Cek VotingToken.tokenHash (ACTIVE & belum expired, atau eligible re-vote)",
      "2. Validasi Zod readJson + assertion kesesuaian HIMA dengan VotingToken.studyProgramId",
      "3. Hitung SHA-256 chain per Tps + temporal jitter acak (30-180 detik)",
      "4. INSERT 3 baris BallotBox (DPM, PRESMA, HIMA) tanpa voterId + UPDATE Tps.lastChainHash",
      "5. UPDATE VotingToken (USED, revoteCount++) & Voter (pendingTokenHash=NULL, hasVoted=true)",
      "6. INSERT AuditLog (BALLOT_SUBMITTED, bebas nama calon) -> return struk 12 karakter",
      "======================================================================================",
      "Tally Pleno (plenoUnlocked=true): GROUP BY tokenId -> ambil MAX(voteVersion) per kategori",
      "Calon Tunggal vs Kotak Kosong   : > 50% = TERPILIH | <= 50% = MANDAT -> MUSMA",
    ]),
    figureCaption(2, "Alur Transaksi Atomik ACID 6-Langkah dan Pembaruan Rantai Hash SHA-256", 100),

    subHeading("3.5 Pratinjau Antarmuka Utama Sistem"),
    body(
      "Gambar 3 hingga Gambar 5 menampilkan antarmuka terbaru (v2, Editorial Botanical Hibrida) yang memanfaatkan langsung basis data Smart Pemira. Seluruh 17 tangkapan layar modul pendukung lainnya disajikan lengkap pada Lampiran 2."
    ),
    makeImageBlock(imgLogin, 440, 275, 70),
    figureCaption(3, "Gerbang Masuk Petugas RBAC dan Portal Utama Smart Pemira (v2)", 90),
    makeImageBlock(imgBoothMobile, 172, 372, 70),
    figureCaption(4, "Bilik Suara Mandiri BYOD (/pemilih) pada Layar Seluler 375 px (v2)", 90),
    makeImageBlock(imgVerif, 440, 275, 70),
    figureCaption(5, "Portal Verifikasi Publik Berita Acara Model C-KWE (/verifikasi, v2)", 90),

    // --- BAB IV ---
    chapterHeading("BAB IV\nRENCANA PENGUJIAN DAN JADWAL PENGERJAAN", true),
    subHeading("4.1 Rencana dan Hasil Pengujian Database"),
    body(
      "Pengujian berfokus pada pembuktian integritas basis data, transaksi atomik, dan isolasi keamanan melalui 10 file pengujian otomatis Vitest di folder tests/unit/ dengan total 89 kasus uji yang tercatat lulus pada verifikasi terakhir proyek (Tabel 6)."
    ),
    tableCaption(6, "Rencana dan Hasil Pengujian Database Otomatis (10 Suite / 89 Kasus Uji Vitest)"),
    makeIeeeTable(
      ["Kode", "Berkas Uji", "Fokus Verifikasi Basis Data", "Status"],
      [
        ["UJ-01", "token.test.ts", "Entropi CSPRNG 6-karakter, alfabet Crockford, digest SHA-256 unik", "Lulus"],
        ["UJ-02", "ballot-service.test.ts", "Transaksi atomik, re-vote latest-ballot-wins, Kunci Suaraku, filter prodi", "Lulus"],
        ["UJ-03", "hash-chain.test.ts", "Pembentukan rantai SHA-256 & deteksi manipulasi satu blok data", "Lulus"],
        ["UJ-04", "receipt.test.ts", "Pencarian prefiks struk 12 karakter pada kolom ballotHash", "Lulus"],
        ["UJ-05", "rate-limit.test.ts", "Sliding window & exponential lockout persisten pada RateLimitBucket", "Lulus"],
        ["UJ-06", "totp.test.ts", "Enkripsi AES-256-GCM & hash scrypt kode cadangan pada Operator", "Lulus"],
        ["UJ-07", "ba-signing & multisig.test.ts", "Teks kanonikal & verifikasi multi-signature Ed25519 Berita Acara", "Lulus"],
        ["UJ-08", "panwaslu-triage & alerts.test.ts", "Hak akses & penyimpanan tiket sengketa ElectionIncident", "Lulus"],
      ],
      [9, 29, 52, 10],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.CENTER],
      16
    ),

    subHeading("4.2 Jadwal Pengerjaan Kelompok (8 Minggu)"),
    body(
      "Pengerjaan proyek kelompok dirancang dalam empat fase selama 8 minggu (satu rentang proyek akhir semester 3) sebagaimana dirangkum pada Tabel 7."
    ),
    tableCaption(7, "Jadwal Pengerjaan Proyek Kelompok (8 Minggu)"),
    makeSchedule8Weeks(),
    pRuns(
      [{ text: "Keterangan: Sel terarsir menunjukkan minggu aktif pengerjaan setiap aktivitas.", italic: true }],
      { size: 17, line: 220, before: 45, after: 140 }
    ),

    subHeading("4.3 Pembagian Tugas Tim Kelompok"),
    body(
      "Kelompok terdiri dari enam mahasiswa Program Studi TRPL Poltek CWE dengan satu Project Manager dan lima Anggota; pembagian tugas teknis per modul dapat diperinci kembali selama pelaksanaan proyek (Tabel 8)."
    ),
    tableCaption(8, "Susunan Tim Kelompok (6 Mahasiswa)"),
    makeIeeeTable(
      ["No", "Nama Mahasiswa", "NIM", "Status"],
      TEAM_MEMBERS.map((m) => [m.no, m.name, m.nim, m.role]),
      [7, 45, 20, 28],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER],
      17
    ),

    // --- DAFTAR PUSTAKA (IEEE, 12 sumber tepat yang disitasi [1]–[12]) ---
    chapterHeading("DAFTAR PUSTAKA", true),
    ieeeRef(1, [
      { text: "Dewan Perwakilan Mahasiswa Poltek CWE, " },
      { text: "UUD IKM Poltek CWE dan Ketetapan DPM No. 005/DPM-CWE/KEP/VII/2024 tentang Pemira Online", italic: true },
      { text: ". Bekasi, Indonesia: DPM Poltek CWE, 2024." },
    ]),
    ieeeRef(2, [
      { text: "A. Silberschatz, H. F. Korth, and S. Sudarshan, " },
      { text: "Database System Concepts", italic: true },
      { text: ", 7th ed. New York, NY, USA: McGraw-Hill, 2020." },
    ]),
    ieeeRef(3, [
      { text: "M. Kleppmann, " },
      { text: "Designing Data-Intensive Applications", italic: true },
      { text: ". Sebastopol, CA, USA: O'Reilly Media, 2017." },
    ]),
    ieeeRef(4, [
      { text: 'D. Springall et al., "Security Analysis of the Estonian Internet Voting System," in ' },
      { text: "Proc. ACM SIGSAC Conf. Comput. Commun. Security (CCS)", italic: true },
      { text: ", Scottsdale, AZ, USA, 2014, pp. 703–715." },
    ]),
    ieeeRef(5, [
      { text: 'National Institute of Standards and Technology, "Secure Hash Standard (SHS)," U.S. Dept. Commerce, FIPS PUB 180-4, Aug. 2015.' },
    ]),
    ieeeRef(6, [
      { text: 'E. Barker and J. Kelsey, "Recommendation for Random Number Generation Using Deterministic Random Bit Generators," NIST SP 800-90A Rev. 1, Jun. 2015.' },
    ]),
    ieeeRef(7, [
      { text: 'S. Josefsson and I. Liusvaara, "Edwards-Curve Digital Signature Algorithm (EdDSA)," IETF, RFC 8032, Jan. 2017.' },
    ]),
    ieeeRef(8, [
      { text: 'D. M\'Raihi, S. Machani, M. Pei, and J. Rydell, "TOTP: Time-Based One-Time Password Algorithm," IETF, RFC 6238, May 2011.' },
    ]),
    ieeeRef(9, [
      { text: 'S.-V. Oprea, A. Bâra, A.-I. Andreescu, and M. P. Cristescu, "Conceptual Architecture of a Blockchain Solution for E-Voting in Elections at the University Level," ' },
      { text: "IEEE Access", italic: true },
      { text: ", vol. 11, pp. 18461–18474, Feb. 2023." },
    ]),
    ieeeRef(10, [
      { text: 'F. Chaabane, J. Ktari, T. Frikha, and H. Hamam, "Low Power Blockchained E-Vote Platform for University Environment," ' },
      { text: "Future Internet", italic: true },
      { text: ", vol. 14, no. 9, Art. no. 269, Sep. 2022." },
    ]),
    ieeeRef(11, [
      { text: 'A. B. Balogun and O. A. Ayegbusi, "Web-Based E-Voting System for Student Union Elections: A Case Study of NAPES at Federal Polytechnic Ilaro," ' },
      { text: "Int. J. Appl. Sci. Eng. Rev. (IJASER)", italic: true },
      { text: ", vol. 7, no. 2, pp. 68–85, Mar.–Apr. 2026." },
    ]),
    ieeeRef(12, [
      { text: 'P. K. Singh, "D-Voting: An End-to-End Verifiable Electronic Voting System Using Blind Signatures, Homomorphic Encryption and a Permissioned Audit Ledger," Dept. Comput. Technol., SRM Inst. Sci. Technol., Tech. Rep., 2026.' },
    ]),

    // --- LAMPIRAN 1: POTONGAN SKEMA PRISMA ASLI ---
    chapterHeading("LAMPIRAN", true),
    subHeading("Lampiran 1. Potongan Skema Basis Data Inti (prisma/schema.prisma)"),
    body(
      "Berikut adalah definisi model inti langsung dari berkas prisma/schema.prisma (komentar panjang diringkas) untuk memperlihatkan absennya kolom identitas pada VotingToken dan BallotBox, penyimpanan biner BLOB pada CandidatePhoto, serta pembatas laju persisten pada RateLimitBucket.",
      false
    ),
    makeCodeBox(ddlSnippet, 13),

    // --- LAMPIRAN 2: GALERI TANGKAPAN LAYAR LENGKAP ---
    new Paragraph({ children: [new PageBreak()] }),
    subHeading("Lampiran 2. Galeri Tangkapan Layar Lengkap Modul Sistem"),
    body(
      "Melengkapi Gambar 3–5 pada Bab III (build terbaru v2), galeri berikut mendokumentasikan seluruh alur kerja modul Smart Pemira — mulai dari penerbitan token PPUR, tiga surat suara bilik, Kotak Kosong, review, struk digital, Kunci Suaraku, hingga pengawasan Panwaslu, Pleno Vault Lock, Berita Acara C-KWE, dan manajemen operator RBAC (tangkapan tema terang editorial).",
      false
    ),
    ...galleryItems.flatMap((g, idx) => [
      makeImageBlock(asset(g.file), g.w, g.h, 80),
      figureCaption(idx + 6, `${g.title}. ${g.note}`, 90),
    ]),
  ];

  // ===========================================================================
  // KONSTRUKSI DOKUMEN (3 SECTIONS: SAMPUL/PERSETUJUAN | ROMAWI | ARAB)
  // ===========================================================================
  const doc = new Document({
    creator: "Kelompok Smart Pemira — Prodi TRPL Poltek CWE",
    title: `Proposal Tugas Akhir Mata Kuliah — ${TITLE_NORMAL}`,
    description: "Proposal Tugas Akhir Semester 3, Mata Kuliah Pemrograman Database Terapan (Ahmad Rizal, S.T., M.M.S.I.)",
    sections: [
      {
        properties: { page: { size: PAGE_A4, margin: MARGINS } },
        children: coverAndApproval,
      },
      {
        properties: {
          page: {
            size: PAGE_A4,
            margin: MARGINS,
            pageNumbers: { start: 1, formatType: NumberFormat.LOWER_ROMAN },
          },
        },
        footers: { default: makeFooter() },
        children: frontMatter,
      },
      {
        properties: {
          page: {
            size: PAGE_A4,
            margin: MARGINS,
            pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
          },
        },
        footers: { default: makeFooter() },
        children: mainBody,
      },
    ],
  });

  const outPath = path.join(rootDir, "Proposal_Tugas_Akhir_Smart_Pemira_PoltekCWE.docx");
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log(`Proposal DOCX berhasil dibuat: ${outPath} (${buffer.byteLength.toLocaleString("id-ID")} bytes)`);
}

generateProposal().catch((err) => {
  console.error("Gagal membuat Proposal DOCX:", err);
  process.exit(1);
});
