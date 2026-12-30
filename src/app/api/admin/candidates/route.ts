// ============================================================
// CRUD KANDIDAT / PASLON — /api/admin/candidates
// Role: KPUM & ITPO (PRD Bab 3).
// Menambah paslon baru serta mengambil daftar kandidat lengkap.
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/server/auth";
import { readJson } from "@/lib/server/validate";
import { candidateCreateSchema } from "@/lib/schemas";

export async function GET() {
  const gate = await requireRole(["KPUM", "ITPO"]);
  if ("error" in gate) return gate.error;

  try {
    const candidates = await db.candidate.findMany({
      orderBy: [{ category: "asc" }, { number: "asc" }],
      include: { studyProgram: true },
    });

    return NextResponse.json({
      ok: true,
      candidates: candidates.map((c) => ({
        id: c.id,
        category: c.category,
        studyProgramId: c.studyProgramId,
        studyProgramName: c.studyProgram?.name ?? null,
        number: c.number,
        presidentName: c.presidentName,
        viceName: c.viceName,
        secondViceName: c.secondViceName,
        photoLeaderUrl: c.photoLeaderUrl,
        photoViceUrl: c.photoViceUrl,
        photoSecondViceUrl: c.photoSecondViceUrl,
        vision: c.vision,
        missions: JSON.parse(c.missionJson || "[]") as string[],
        photoAccent: c.photoAccent,
        isEmptyBox: c.isEmptyBox,
      })),
    });
  } catch (error) {
    console.error("Gagal mengambil data kandidat:", error);
    return NextResponse.json({ ok: false, message: "Gagal mengambil data kandidat" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const gate = await requireRole(["KPUM", "ITPO"]);
  if ("error" in gate) return gate.error;
  const session = gate.session;
  const parsed = await readJson(req, candidateCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const {
      category,
      studyProgramId,
      number,
      presidentName,
      viceName,
      secondViceName,
      vision,
      missions,
      photoAccent,
    } = parsed.data;

    const targetProdiId = category === "HIMA" ? (studyProgramId || null) : null;
    if (category === "HIMA") {
      if (!targetProdiId) {
        return NextResponse.json({ ok: false, message: "Program studi wajib dipilih untuk paslon HIMA." }, { status: 400 });
      }
      const prodi = await db.studyProgram.findUnique({ where: { id: targetProdiId }, select: { id: true } });
      if (!prodi) {
        return NextResponse.json({ ok: false, message: "Program studi tidak ditemukan." }, { status: 400 });
      }
    }

    const duplicateNumber = await db.candidate.findFirst({
      where: {
        category,
        studyProgramId: targetProdiId,
        number,
        isEmptyBox: false,
      },
      select: { id: true },
    });
    if (duplicateNumber) {
      return NextResponse.json(
        { ok: false, code: "DUPLICATE_NUMBER", message: `Nomor urut #${number} sudah digunakan pada kategori ${category}${targetProdiId ? ` (${targetProdiId})` : ""}.` },
        { status: 409 }
      );
    }

    // Default accent colors if not specified
    const defaultAccents: Record<string, string> = {
      PRESMA: "#3A5236",
      DPM: "#22301F",
      HIMA: "#2E4A6B",
    };
    const accent = photoAccent && /^#[0-9A-Fa-f]{6}$/.test(photoAccent)
      ? photoAccent
      : defaultAccents[category] || "#22301F";

    // Format missions as array
    const missionArray = Array.isArray(missions)
      ? missions.map((m: unknown) => String(m).trim()).filter((m: string) => m.length > 0)
      : typeof missions === "string"
      ? missions.split("\n").map((m) => m.trim()).filter((m) => m.length > 0)
      : [];

    const newCandidate = await db.candidate.create({
      data: {
        category,
        studyProgramId: category === "HIMA" ? studyProgramId : null,
        number,
        presidentName: presidentName.trim(),
        viceName: viceName ? String(viceName).trim() : null,
        secondViceName: category === "DPM" && secondViceName ? String(secondViceName).trim() : null,
        vision: vision.trim(),
        missionJson: JSON.stringify(missionArray),
        photoAccent: accent,
        isEmptyBox: false,
      },
      include: { studyProgram: true },
    });

    await db.auditLog.create({
      data: {
        event: "CANDIDATE_CREATED",
        detail: `Paslon baru #${number} '${newCandidate.presidentName}' (${category}${category === "HIMA" ? ` - ${studyProgramId}` : ""}) ditambahkan oleh ${session.username} (${session.role}).`,
      },
    });

    return NextResponse.json({
      ok: true,
      message: `Paslon #${number} '${newCandidate.presidentName}' berhasil didaftarkan.`,
      candidate: {
        ...newCandidate,
        missions: missionArray,
      },
    });
  } catch (error) {
    console.error("Gagal menambahkan kandidat baru:", error);
    return NextResponse.json({ ok: false, message: "Terjadi kesalahan saat menambahkan kandidat." }, { status: 500 });
  }
}
