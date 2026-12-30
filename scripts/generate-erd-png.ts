import * as fs from "fs";
import * as path from "path";
import sharp from "sharp";

// =============================================================================
// Generator ERD Visual High-DPI (PNG) dari 13 Model Prisma Smart Pemira
// Output: Dokumentasi/05_WIREFRAME_DAN_MOCKUP_UIUX/assets/erd-smart-pemira-zk.png
// Menggunakan sharp (SVG -> PNG) tanpa dependency tambahan.
// =============================================================================

type FieldSpec = {
  tag?: "PK" | "FK" | "UK" | "PK/FK" | "FK/UK" | "IDX" | "BLOB" | "TMP";
  name: string;
  type: string;
};

type EntityBox = {
  id: string;
  title: string;
  subtitle?: string;
  x: number;
  y: number;
  w: number;
  headerFill: string;
  headerText?: string;
  fields: FieldSpec[];
};

const W = 2400;
const H = 1520;
const HEADER_H = 44;
const ROW_H = 26;
const PAD_BOTTOM = 10;

function boxHeight(e: EntityBox): number {
  return HEADER_H + (e.subtitle ? 18 : 0) + e.fields.length * ROW_H + PAD_BOTTOM;
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function tagColor(tag?: FieldSpec["tag"]): string {
  switch (tag) {
    case "PK":
      return "#A8341F";
    case "FK":
    case "FK/UK":
    case "PK/FK":
      return "#2E4A6B";
    case "UK":
      return "#5D3A6A";
    case "IDX":
      return "#245550";
    case "BLOB":
      return "#8C5A1B";
    case "TMP":
      return "#B45309";
    default:
      return "#666666";
  }
}

function drawEntity(e: EntityBox): string {
  const h = boxHeight(e);
  const subOffset = e.subtitle ? 18 : 0;
  const rows = e.fields
    .map((f, i) => {
      const ry = e.y + HEADER_H + subOffset + i * ROW_H;
      const bg = i % 2 === 1 ? "#F7F4EE" : "#FFFFFF";
      const tagSvg = f.tag
        ? `<rect x="${e.x + 8}" y="${ry + 5}" width="46" height="16" rx="3" fill="${tagColor(f.tag)}" />
           <text x="${e.x + 31}" y="${ry + 16.5}" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" font-weight="bold" fill="#FFFFFF">${esc(f.tag)}</text>`
        : "";
      const nameX = f.tag ? e.x + 62 : e.x + 12;
      return `
        <rect x="${e.x + 1}" y="${ry}" width="${e.w - 2}" height="${ROW_H}" fill="${bg}" />
        ${tagSvg}
        <text x="${nameX}" y="${ry + 17}" font-family="Consolas, Courier New, monospace" font-size="12.5" font-weight="${f.tag === "PK" ? "bold" : "normal"}" fill="#1E1B18">${esc(f.name)}</text>
        <text x="${e.x + e.w - 10}" y="${ry + 17}" text-anchor="end" font-family="Arial, sans-serif" font-size="11" fill="#554E45">${esc(f.type)}</text>
      `;
    })
    .join("\n");

  const subSvg = e.subtitle
    ? `<rect x="${e.x + 1}" y="${e.y + HEADER_H}" width="${e.w - 2}" height="18" fill="#EFECE4" />
       <text x="${e.x + e.w / 2}" y="${e.y + HEADER_H + 12.5}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10.5" font-style="italic" fill="#4A433C">${esc(e.subtitle)}</text>`
    : "";

  return `
    <g id="entity-${e.id}">
      <rect x="${e.x}" y="${e.y}" width="${e.w}" height="${h}" rx="6" fill="#FFFFFF" stroke="#22301F" stroke-width="2" />
      <rect x="${e.x}" y="${e.y}" width="${e.w}" height="${HEADER_H}" rx="6" fill="${e.headerFill}" />
      <rect x="${e.x}" y="${e.y + HEADER_H - 8}" width="${e.w}" height="8" fill="${e.headerFill}" />
      <text x="${e.x + e.w / 2}" y="${e.y + 28}" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" font-weight="bold" fill="${e.headerText ?? "#FFFFFF"}">${esc(e.title)}</text>
      ${subSvg}
      ${rows}
      <line x1="${e.x}" y1="${e.y + HEADER_H}" x2="${e.x + e.w}" y2="${e.y + HEADER_H}" stroke="#22301F" stroke-width="1.5" />
    </g>
  `;
}

// Helper penanda Crow's Foot sederhana pada titik akhir
function crowOne(x: number, y: number, dir: "left" | "right" | "up" | "down"): string {
  if (dir === "right") {
    return `<line x1="${x + 10}" y1="${y - 8}" x2="${x + 10}" y2="${y + 8}" stroke="#333333" stroke-width="2"/>
            <line x1="${x + 16}" y1="${y - 8}" x2="${x + 16}" y2="${y + 8}" stroke="#333333" stroke-width="2"/>`;
  }
  if (dir === "left") {
    return `<line x1="${x - 10}" y1="${y - 8}" x2="${x - 10}" y2="${y + 8}" stroke="#333333" stroke-width="2"/>
            <line x1="${x - 16}" y1="${y - 8}" x2="${x - 16}" y2="${y + 8}" stroke="#333333" stroke-width="2"/>`;
  }
  if (dir === "down") {
    return `<line x1="${x - 8}" y1="${y + 10}" x2="${x + 8}" y2="${y + 10}" stroke="#333333" stroke-width="2"/>
            <line x1="${x - 8}" y1="${y + 16}" x2="${x + 8}" y2="${y + 16}" stroke="#333333" stroke-width="2"/>`;
  }
  return `<line x1="${x - 8}" y1="${y - 10}" x2="${x + 8}" y2="${y - 10}" stroke="#333333" stroke-width="2"/>
          <line x1="${x - 8}" y1="${y - 16}" x2="${x + 8}" y2="${y - 16}" stroke="#333333" stroke-width="2"/>`;
}

function crowMany(x: number, y: number, dir: "left" | "right" | "up" | "down", optional = true): string {
  const c = optional ? `<circle cx="${dir === "right" ? x + 22 : dir === "left" ? x - 22 : x}" cy="${dir === "down" ? y + 22 : dir === "up" ? y - 22 : y}" r="5" fill="#FFFFFF" stroke="#333333" stroke-width="2"/>` : "";
  if (dir === "right") {
    return `<polyline points="${x},${y - 9} ${x + 15},${y} ${x},${y + 9}" fill="none" stroke="#333333" stroke-width="2"/>${c}`;
  }
  if (dir === "left") {
    return `<polyline points="${x},${y - 9} ${x - 15},${y} ${x},${y + 9}" fill="none" stroke="#333333" stroke-width="2"/>${c}`;
  }
  if (dir === "down") {
    return `<polyline points="${x - 9},${y} ${x},${y + 15} ${x + 9},${y}" fill="none" stroke="#333333" stroke-width="2"/>${c}`;
  }
  return `<polyline points="${x - 9},${y} ${x},${y - 15} ${x + 9},${y}" fill="none" stroke="#333333" stroke-width="2"/>${c}`;
}

function drawRel(pts: string, startGlyph: string, endGlyph: string, label?: { x: number; y: number; text: string }, dashed = false, color = "#333333"): string {
  const dashAttr = dashed ? `stroke-dasharray="7,5"` : "";
  const lbl = label
    ? `<rect x="${label.x - (label.text.length * 3.4 + 6)}" y="${label.y - 11}" width="${label.text.length * 6.8 + 12}" height="18" rx="3" fill="#FBF7F0" stroke="#D7CEC0" stroke-width="1"/>
       <text x="${label.x}" y="${label.y + 2}" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="${color}">${esc(label.text)}</text>`
    : "";
  return `
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.2" ${dashAttr} />
    ${startGlyph}
    ${endGlyph}
    ${lbl}
  `;
}

async function main(): Promise<void> {
  // === DEFINISI 13 ENTITAS NYATA DARI prisma/schema.prisma ===
  const entities: EntityBox[] = [
    // --- KIRI: DOMAIN MASTER & IDENTITAS PEMILIH ---
    {
      id: "StudyProgram",
      title: "StudyProgram",
      subtitle: "Master 5 Program Studi",
      x: 60,
      y: 125,
      w: 390,
      headerFill: "#22301F",
      fields: [
        { tag: "PK", name: "id", type: "String (kode prodi)" },
        { name: "name", type: "String" },
        { name: "facultyName", type: "String" },
        { name: "colorPrimary", type: "String (hex)" },
        { name: "colorTint", type: "String (hex)" },
      ],
    },
    {
      id: "Tps",
      title: "Tps",
      subtitle: "TPS Virtual — 1 Rantai Hash / Prodi",
      x: 60,
      y: 385,
      w: 390,
      headerFill: "#22301F",
      fields: [
        { tag: "PK", name: "id", type: "String (kode prodi)" },
        { name: "name", type: "String" },
        { name: "location", type: "String" },
        { tag: "UK", name: "chainSalt", type: "String (unique)" },
        { name: "lastChainHash", type: "String (SHA-256)" },
      ],
    },
    {
      id: "Voter",
      title: "Voter",
      subtitle: "Identitas DPT — Terisolasi 0:0 dari BallotBox",
      x: 525,
      y: 125,
      w: 445,
      headerFill: "#2E4A6B",
      fields: [
        { tag: "PK", name: "id", type: "UUID" },
        { tag: "UK", name: "nim", type: "String (unique)" },
        { name: "name", type: "String" },
        { name: "angkatan", type: "Int" },
        { tag: "FK", name: "studyProgramId", type: "String -> StudyProgram" },
        { tag: "FK", name: "tpsId", type: "String -> Tps" },
        { tag: "IDX", name: "status", type: "String (3 tahap)" },
        { name: "hasVoted", type: "Boolean" },
        { name: "votedAt", type: "DateTime?" },
        { tag: "TMP", name: "pendingTokenHash", type: "String? (NULL pasca submit)" },
        { name: "createdAt", type: "DateTime" },
      ],
    },
    {
      id: "Operator",
      title: "Operator",
      subtitle: "Akun RBAC Petugas & 2FA TOTP",
      x: 525,
      y: 530,
      w: 445,
      headerFill: "#2E4A6B",
      fields: [
        { tag: "PK", name: "id", type: "UUID" },
        { tag: "UK", name: "username", type: "String (unique)" },
        { name: "passwordHash", type: "String (scrypt)" },
        { name: "role", type: "KPUM|PPUR|PANWASLU|SAKSI|ITPO" },
        { name: "fullName", type: "String" },
        { name: "tpsId", type: "String? (scope PPUR)" },
        { name: "isActive", type: "Boolean" },
        { name: "mustChangePassword", type: "Boolean" },
        { name: "totpSecret", type: "String? (AES-256-GCM)" },
        { name: "backupCodesJson", type: "String? (scrypt)" },
        { name: "lastLoginAt", type: "DateTime?" },
      ],
    },

    // --- KANAN: DOMAIN KREDENSIAL ANONIM & KOTAK SUARA ---
    {
      id: "VotingToken",
      title: "VotingToken",
      subtitle: "Token Ephemeral (0 voterId / 0 nim)",
      x: 1185,
      y: 125,
      w: 455,
      headerFill: "#A8341F",
      fields: [
        { tag: "PK", name: "id", type: "UUID" },
        { tag: "UK", name: "tokenHash", type: "String (SHA-256)" },
        { tag: "FK", name: "tpsId", type: "String -> Tps" },
        { tag: "FK", name: "studyProgramId", type: "String -> StudyProgram" },
        { tag: "IDX", name: "status", type: "ACTIVE|USED|EXPIRED|REVOKED" },
        { name: "issuedAt", type: "DateTime" },
        { tag: "IDX", name: "expiresAt", type: "DateTime (TTL 10 mnt)" },
        { name: "usedAt", type: "DateTime?" },
        { name: "lockedAt", type: "DateTime? (Kunci Suaraku)" },
        { name: "revoteCount", type: "Int (default 0)" },
      ],
    },
    {
      id: "BallotBox",
      title: "BallotBox",
      subtitle: "Kotak Suara Anonim + Rantai Hash SHA-256",
      x: 1185,
      y: 500,
      w: 455,
      headerFill: "#A8341F",
      fields: [
        { tag: "PK", name: "id", type: "UUIDv4 murni" },
        { name: "category", type: "PRESMA|DPM|HIMA" },
        { tag: "FK", name: "candidateId", type: "String? -> Candidate" },
        { name: "isEmptyBox", type: "Boolean" },
        { tag: "FK", name: "tpsId", type: "String -> Tps" },
        { tag: "FK", name: "tokenId", type: "String? -> VotingToken" },
        { tag: "IDX", name: "voteVersion", type: "Int (latest-wins)" },
        { tag: "IDX", name: "createdAt", type: "DateTime (jitter)" },
        { name: "ballotHash", type: "String (SHA-256 chain)" },
      ],
    },
    {
      id: "Candidate",
      title: "Candidate",
      subtitle: "Paslon DPM / BEM / HIMA & Kotak Kosong",
      x: 1850,
      y: 125,
      w: 490,
      headerFill: "#3A5236",
      fields: [
        { tag: "PK", name: "id", type: "UUID" },
        { name: "category", type: "PRESMA|DPM|HIMA" },
        { tag: "FK", name: "studyProgramId", type: "String? -> StudyProgram" },
        { name: "number", type: "Int" },
        { name: "presidentName", type: "String" },
        { name: "viceName", type: "String?" },
        { name: "secondViceName", type: "String? (DPM)" },
        { name: "vision", type: "String" },
        { name: "missionJson", type: "String (JSON)" },
        { name: "photoAccent", type: "String (hex)" },
        { name: "isEmptyBox", type: "Boolean" },
      ],
    },
    {
      id: "CandidatePhoto",
      title: "CandidatePhoto",
      subtitle: "BLOB Media WebP 3:4 (ON DELETE CASCADE)",
      x: 1850,
      y: 555,
      w: 490,
      headerFill: "#8C5A1B",
      fields: [
        { tag: "PK", name: "id", type: "UUID" },
        { tag: "FK/UK", name: "candidateId", type: "String -> Candidate" },
        { tag: "UK", name: "role", type: "leader|vice|secondVice" },
        { name: "mimeType", type: "String (image/webp)" },
        { tag: "BLOB", name: "data", type: "Bytes (binary WebP)" },
        { name: "createdAt", type: "DateTime" },
        { name: "updatedAt", type: "DateTime" },
      ],
    },

    // --- BARIS BAWAH: PENGAWASAN, TATA KELOLA, ARSIP & RATE LIMIT ---
    {
      id: "AuditLog",
      title: "AuditLog",
      subtitle: "Append-Only (Bebas Pilihan Suara)",
      x: 60,
      y: 970,
      w: 390,
      headerFill: "#4A433C",
      fields: [
        { tag: "PK", name: "id", type: "UUID" },
        { tag: "IDX", name: "event", type: "String" },
        { name: "detail", type: "String" },
        { name: "tpsId", type: "String?" },
        { tag: "IDX", name: "createdAt", type: "DateTime" },
      ],
    },
    {
      id: "ElectionIncident",
      title: "ElectionIncident",
      subtitle: "Tiket Sengketa Panwaslu",
      x: 490,
      y: 970,
      w: 440,
      headerFill: "#4A433C",
      fields: [
        { tag: "PK", name: "id", type: "UUID" },
        { tag: "UK", name: "ticketNumber", type: "String (INC-*)" },
        { name: "reporterName", type: "String" },
        { name: "reporterNim", type: "String" },
        { name: "incidentType", type: "String" },
        { name: "location", type: "String" },
        { name: "description", type: "String" },
        { tag: "IDX", name: "status", type: "SUBMITTED|IN_REVIEW|..." },
        { name: "verdict", type: "String?" },
        { tag: "IDX", name: "createdAt", type: "DateTime" },
      ],
    },
    {
      id: "ElectionSetting",
      title: "ElectionSetting",
      subtitle: "Singleton State (id = 'main')",
      x: 970,
      y: 970,
      w: 455,
      headerFill: "#245550",
      fields: [
        { tag: "PK", name: "id", type: "String ('main')" },
        { name: "votingOpen", type: "Boolean" },
        { name: "emergencyFreeze", type: "Boolean (HTTP 423)" },
        { name: "plenoUnlocked", type: "Boolean (Vault Lock)" },
        { name: "plenoUnlockedAt", type: "DateTime?" },
        { name: "sessionSecret", type: "String (HMAC)" },
        { name: "baSignatureEd25519", type: "String? (base64)" },
        { name: "baSignaturesJson", type: "String? (Multi-Sig)" },
        { name: "periodLabel", type: "String" },
        { name: "updatedAt", type: "DateTime" },
      ],
    },
    {
      id: "ElectionArchive",
      title: "ElectionArchive",
      subtitle: "Kapsul Segel Periode (Read-Only)",
      x: 1465,
      y: 970,
      w: 450,
      headerFill: "#5D3A6A",
      fields: [
        { tag: "PK", name: "id", type: "UUID" },
        { tag: "UK", name: "archiveCode", type: "String (ARS-*)" },
        { name: "periodLabel", type: "String" },
        { name: "mode", type: "DEMO|NEW_PERIOD" },
        { name: "sealedBy", type: "String" },
        { name: "summaryJson", type: "String (JSON)" },
        { name: "canonical", type: "String (C-KWE)" },
        { name: "signature", type: "String (SHA-256)" },
        { name: "signatureEd25519", type: "String? (Ed25519)" },
        { name: "chainHeadsJson", type: "String (5 prodi)" },
        { name: "dpt/voted/ballotCount", type: "Int (3 kolom)" },
      ],
    },
    {
      id: "RateLimitBucket",
      title: "RateLimitBucket",
      subtitle: "Rate Limiter Persisten Lintas Instance",
      x: 1955,
      y: 970,
      w: 385,
      headerFill: "#245550",
      fields: [
        { tag: "PK", name: "key", type: "String (composite)" },
        { name: "count", type: "Int" },
        { name: "windowStart", type: "BigInt" },
        { name: "lockedUntil", type: "BigInt" },
        { name: "lockCount", type: "Int" },
        { name: "updatedAt", type: "DateTime" },
      ],
    },
  ];

  // === RELASI CROW'S FOOT (Orthogonal, rapi, bebas tumpang tindih teks) ===
  const relationships: string[] = [
    // 1. StudyProgram (x=450, y=220) -> Voter (x=525, y=220) [1:N]
    drawRel("450,225 525,225", crowOne(450, 225, "right"), crowMany(525, 225, "left", true), { x: 487, y: 210, text: "1:N" }),

    // 2. Tps (x=450, y=450) -> Voter (x=525, y=315) [1:N]
    drawRel("450,450 487,450 487,315 525,315", crowOne(450, 450, "right"), crowMany(525, 315, "left", true), { x: 487, y: 380, text: "1:N" }),

    // 3. StudyProgram (top x=255, y=125) -> VotingToken (top x=1412, y=125) [1:N] — melewati koridor atas!
    drawRel("255,125 255,95 1412,95 1412,125", crowOne(255, 125, "up"), crowMany(1412, 125, "up", true), { x: 1077, y: 92, text: "1:N (filter prodi)" }, true, "#22301F"),

    // 4. StudyProgram (top x=255, y=95) -> Candidate (top x=2095, y=125) [1:N] — koridor atas!
    drawRel("1412,95 2095,95 2095,125", "", crowMany(2095, 125, "up", true), { x: 1755, y: 92, text: "0..1:N (HIMA saja)" }, true, "#3A5236"),

    // 5. Tps (bottom x=255, y=587) -> corridor y=912 -> VotingToken & BallotBox [1:N]
    drawRel("255,587 255,912 1142,912 1142,335 1185,335", crowOne(255, 587, "down"), crowMany(1185, 335, "left", true), { x: 1142, y: 465, text: "1:N" }, true, "#22301F"),
    drawRel("1142,655 1185,655", "", crowMany(1185, 655, "left", true), { x: 1161, y: 638, text: "1:N" }, true, "#22301F"),

    // 6. VotingToken (bottom x=1412, y=457) -> BallotBox (top x=1412, y=500) [1:N anonim re-vote]
    drawRel("1412,457 1412,500", crowOne(1412, 457, "down"), crowMany(1412, 500, "up", true), { x: 1525, y: 478, text: "1:N anonim (re-vote)" }, false, "#A8341F"),

    // 7. Candidate (left x=1850, y=360) -> BallotBox (right x=1640, y=595) [0..1:N]
    drawRel("1850,360 1745,360 1745,595 1640,595", crowOne(1850, 360, "left"), crowMany(1640, 595, "right", true), { x: 1745, y: 475, text: "0..1:N (NULL=Kosong)" }, false, "#3A5236"),

    // 8. Candidate (bottom x=2095, y=483) -> CandidatePhoto (top x=2095, y=555) [1:0..3 CASCADE]
    drawRel("2095,483 2095,555", crowOne(2095, 483, "down"), crowMany(2095, 555, "up", true), { x: 2212, y: 519, text: "1:0..3 (CASCADE)" }, false, "#8C5A1B"),
  ];

  // === LEGEND & BANNER ===
  const legendY = 1365;
  const legend = `
    <rect x="60" y="${legendY}" width="2280" height="118" rx="8" fill="#FBF7F0" stroke="#D7CEC0" stroke-width="2" />
    <text x="86" y="${legendY + 28}" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#1E1B18">LEGENDA NOTASI &amp; ARSITEKTUR BASIS DATA (13 ENTITAS PRISMA — ZERO-KNOWLEDGE BALLOT)</text>

    <!-- Badge legend -->
    <rect x="86" y="${legendY + 46}" width="42" height="18" rx="3" fill="#A8341F"/><text x="107" y="${legendY + 59}" text-anchor="middle" font-family="Arial" font-size="10" font-weight="bold" fill="#FFF">PK</text>
    <text x="136" y="${legendY + 59}" font-family="Arial" font-size="12" fill="#333">Primary Key</text>

    <rect x="240" y="${legendY + 46}" width="42" height="18" rx="3" fill="#2E4A6B"/><text x="261" y="${legendY + 59}" text-anchor="middle" font-family="Arial" font-size="10" font-weight="bold" fill="#FFF">FK</text>
    <text x="290" y="${legendY + 59}" font-family="Arial" font-size="12" fill="#333">Foreign Key</text>

    <rect x="394" y="${legendY + 46}" width="42" height="18" rx="3" fill="#5D3A6A"/><text x="415" y="${legendY + 59}" text-anchor="middle" font-family="Arial" font-size="10" font-weight="bold" fill="#FFF">UK</text>
    <text x="444" y="${legendY + 59}" font-family="Arial" font-size="12" fill="#333">Unique Constraint</text>

    <rect x="578" y="${legendY + 46}" width="42" height="18" rx="3" fill="#245550"/><text x="599" y="${legendY + 59}" text-anchor="middle" font-family="Arial" font-size="10" font-weight="bold" fill="#FFF">IDX</text>
    <text x="628" y="${legendY + 59}" font-family="Arial" font-size="12" fill="#333">Indeks Kueri</text>

    <rect x="735" y="${legendY + 46}" width="48" height="18" rx="3" fill="#8C5A1B"/><text x="759" y="${legendY + 59}" text-anchor="middle" font-family="Arial" font-size="10" font-weight="bold" fill="#FFF">BLOB</text>
    <text x="791" y="${legendY + 59}" font-family="Arial" font-size="12" fill="#333">Binary WebP 3:4</text>

    <rect x="920" y="${legendY + 46}" width="44" height="18" rx="3" fill="#B45309"/><text x="942" y="${legendY + 59}" text-anchor="middle" font-family="Arial" font-size="10" font-weight="bold" fill="#FFF">TMP</text>
    <text x="972" y="${legendY + 59}" font-family="Arial" font-size="12" fill="#333">Jembatan Transien (wajib di-NULL-kan saat commit)</text>

    <line x1="1335" y1="${legendY + 55}" x2="1405" y2="${legendY + 55}" stroke="#A8341F" stroke-width="4" stroke-dasharray="10,6" />
    <text x="1418" y="${legendY + 59}" font-family="Arial" font-size="12" font-weight="bold" fill="#A8341F">Zero-Knowledge Barrier (0:0 — Dilarang FK Voter ke VotingToken / BallotBox)</text>

    <!-- Catatan domain bawah -->
    <text x="86" y="${legendY + 95}" font-family="Arial" font-size="12" fill="#4A433C">Catatan: Entitas baris bawah (AuditLog, ElectionIncident, ElectionSetting, ElectionArchive, RateLimitBucket) berdiri independen tanpa FK ke pilihan kandidat atau identitas pemilih. Dual-Mode Engine: SQLite WAL (lokal) &amp; Turso LibSQL (cloud).</text>
  `;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <!-- Background Kanvas Hangat -->
  <rect width="${W}" height="${H}" fill="#F1EBE0" />

  <!-- Title Bar -->
  <rect x="60" y="18" width="2280" height="54" rx="6" fill="#22301F" />
  <text x="1200" y="52" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#FBF7F0">ENTITY RELATIONSHIP DIAGRAM (ERD) — SMART PEMIRA POLTEK CWE (13 ENTITAS, ZERO-KNOWLEDGE ISOLATION)</text>

  <!-- Domain Background Boxes -->
  <rect x="44" y="106" width="944" height="794" rx="10" fill="#E8EEF3" fill-opacity="0.55" stroke="#9AA8B5" stroke-width="1.5" stroke-dasharray="6,4" />
  <text x="525" y="896" font-family="Arial, sans-serif" font-size="11.5" font-weight="bold" fill="#2E4A6B">DOMAIN MASTER, IDENTITAS PEMILIH &amp; OTENTIKASI PETUGAS (RBAC)</text>

  <rect x="1165" y="106" width="1191" height="794" rx="10" fill="#F4EAE5" fill-opacity="0.55" stroke="#C59B8F" stroke-width="1.5" stroke-dasharray="6,4" />
  <text x="1185" y="890" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#A8341F">DOMAIN KREDENSIAL ANONIM, KOTAK SUARA &amp; MEDIA KANDIDAT (BEBAS IDENTITAS PEMILIH)</text>

  <rect x="44" y="932" width="2312" height="408" rx="10" fill="#ECE9E1" fill-opacity="0.7" stroke="#B7AEA0" stroke-width="1.5" stroke-dasharray="6,4" />
  <text x="64" y="957" font-family="Arial, sans-serif" font-size="12.5" font-weight="bold" fill="#4A433C">DOMAIN PENGAWASAN (APPEND-ONLY), TATA KELOLA PLENO, ARSIP &amp; PEMBATAS LAJU PERSISTEN</text>

  <!-- Garis Pemisah Mutlak Zero-Knowledge Barrier -->
  <rect x="1035" y="114" width="84" height="764" rx="6" fill="#FCEBE7" stroke="#A8341F" stroke-width="3" stroke-dasharray="12,8" />
  <g transform="translate(1077, 496) rotate(-90)">
    <text x="0" y="-6" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#A8341F" letter-spacing="2">ZERO-KNOWLEDGE BARRIER (0 : 0)</text>
    <text x="0" y="16" text-anchor="middle" font-family="Arial, sans-serif" font-size="11.5" fill="#7A2414">TIDAK ADA RELASI FK: Voter &#x2715; VotingToken / BallotBox</text>
  </g>

  <!-- Relationships (drawn behind entities) -->
  ${relationships.join("\n")}

  <!-- Entities -->
  ${entities.map(drawEntity).join("\n")}

  <!-- Legend -->
  ${legend}
</svg>`;

  const outPath = path.resolve(
    __dirname,
    "..",
    "Dokumentasi",
    "05_WIREFRAME_DAN_MOCKUP_UIUX",
    "assets",
    "erd-smart-pemira-zk.png"
  );
  await sharp(Buffer.from(svg), { density: 96 })
    .png({ compressionLevel: 9 })
    .toFile(outPath);

  const stat = fs.statSync(outPath);
  const meta = await sharp(outPath).metadata();
  console.log(`ERD PNG berhasil dibuat: ${outPath} (${stat.size.toLocaleString("id-ID")} bytes, ${meta.width}x${meta.height} px)`);
}

main().catch((err) => {
  console.error("Gagal membuat ERD PNG:", err);
  process.exit(1);
});
