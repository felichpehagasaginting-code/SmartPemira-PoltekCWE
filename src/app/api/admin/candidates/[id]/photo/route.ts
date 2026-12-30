// ============================================================
// UPLOAD & HAPUS FOTO PASLON (BLOB) — /api/admin/candidates/[id]/photo
// Role: KPUM & ITPO (PRD Bab 3).
// Validasi ketat magic/format raster via sharp, batas 4 MB (aman di
// bawah limit body Vercel Serverless 4,5 MB), dan operasi atomik DB.
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/server/auth";

const VALID_ROLES = ["leader", "vice", "secondVice"] as const;
type PhotoRole = (typeof VALID_ROLES)[number];

const ALLOWED_RASTER_FORMATS = new Set(["jpeg", "png", "webp", "heif", "avif", "gif"]);
const MAX_INPUT_PIXELS = 25_000_000;
const MAX_SIZE_BYTES = 4 * 1024 * 1024;
const MAX_BODY_BYTES = 4_500_000;

function isPhotoRole(value: string | null): value is PhotoRole {
  return value !== null && (VALID_ROLES as readonly string[]).includes(value);
}

function roleDisplayLabel(category: string, role: PhotoRole): string {
  if (role === "leader") {
    return category === "DPM" ? "Ketua Umum" : category === "PRESMA" ? "Presma" : "Ketua";
  }
  if (role === "vice") {
    return category === "DPM" ? "Ketua 1" : category === "PRESMA" ? "Wapresma" : "Wakil Ketua";
  }
  return "Ketua 2";
}

function validateRoleForCandidate(
  candidate: { category: string; isEmptyBox: boolean },
  role: PhotoRole
): string | null {
  if (candidate.isEmptyBox) {
    return "Entitas Kotak/Suara Kosong sistem tidak dapat memiliki foto.";
  }
  if (role === "secondVice" && candidate.category !== "DPM") {
    return "Peran Ketua 2 (secondVice) hanya tersedia untuk paslon kategori DPM.";
  }
  return null;
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireRole(["KPUM", "ITPO"]);
  if ("error" in gate) return gate.error;
  const session = gate.session;

  try {
    const { id } = await params;
    const candidate = await db.candidate.findUnique({ where: { id } });
    if (!candidate) {
      return NextResponse.json({ ok: false, message: "Kandidat tidak ditemukan." }, { status: 404 });
    }
    if (candidate.isEmptyBox) {
      return NextResponse.json(
        { ok: false, message: "Entitas Kotak/Suara Kosong sistem tidak dapat memiliki foto." },
        { status: 400 }
      );
    }

    const declaredLength = Number(req.headers.get("content-length") ?? 0);
    if (declaredLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { ok: false, message: "Ukuran file terlalu besar (maksimal 4 MB)." },
        { status: 413 }
      );
    }

    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return NextResponse.json(
        { ok: false, message: "Berkas tidak terbaca atau terlalu besar (maksimal 4 MB)." },
        { status: 400 }
      );
    }

    const rawRole = formData.get("role");
    const role = typeof rawRole === "string" ? rawRole : null;
    const file = formData.get("file");

    if (!isPhotoRole(role)) {
      return NextResponse.json(
        { ok: false, message: "Peran tidak valid (harus leader, vice, atau secondVice)." },
        { status: 400 }
      );
    }

    const roleError = validateRoleForCandidate(candidate, role);
    if (roleError) {
      return NextResponse.json({ ok: false, message: roleError }, { status: 400 });
    }

    if (!file || typeof file === "string") {
      return NextResponse.json({ ok: false, message: "File gambar tidak ditemukan." }, { status: 400 });
    }

    if (file.size === 0) {
      return NextResponse.json({ ok: false, message: "File gambar kosong." }, { status: 400 });
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { ok: false, message: "Ukuran file terlalu besar (maksimal 4 MB)." },
        { status: 413 }
      );
    }

    // Tolak deklarasi SVG/non-gambar sejak awal; verifikasi ulang format asli via sharp metadata
    const rawMime = (file.type || "").toLowerCase();
    if (rawMime === "image/svg+xml" || (rawMime && !rawMime.startsWith("image/"))) {
      return NextResponse.json(
        { ok: false, message: "Harap unggah berkas foto raster (JPG, PNG, WebP, atau GIF)." },
        { status: 400 }
      );
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());

    let buffer: Uint8Array<ArrayBuffer>;
    try {
      const metadata = await sharp(rawBuffer, { limitInputPixels: MAX_INPUT_PIXELS }).metadata();
      if (!metadata.format || !ALLOWED_RASTER_FORMATS.has(metadata.format)) {
        return NextResponse.json(
          { ok: false, message: "Format gambar tidak diizinkan. Gunakan JPG, PNG, WebP, AVIF, HEIF, atau GIF." },
          { status: 400 }
        );
      }

      const webp = await sharp(rawBuffer, { limitInputPixels: MAX_INPUT_PIXELS })
        .rotate()
        .resize(600, 800, { fit: "cover", position: "top" })
        .webp({ quality: 82 })
        .toBuffer();
      buffer = new Uint8Array(webp);
    } catch {
      return NextResponse.json(
        { ok: false, message: "Berkas gambar tidak dapat dibaca atau dimensinya terlalu besar. Coba pilih foto lain (JPG/PNG/WebP)." },
        { status: 400 }
      );
    }

    const mimeType = "image/webp";
    const photoUrl = `/api/candidates/${id}/photo/${role}?t=${Date.now()}`;
    const updatePayload =
      role === "leader"
        ? { photoLeaderUrl: photoUrl }
        : role === "vice"
        ? { photoViceUrl: photoUrl }
        : { photoSecondViceUrl: photoUrl };

    const personName =
      role === "leader"
        ? candidate.presidentName
        : role === "vice"
        ? candidate.viceName || roleDisplayLabel(candidate.category, role)
        : candidate.secondViceName || roleDisplayLabel(candidate.category, role);

    const updatedCandidate = await db.$transaction(async (tx) => {
      await tx.candidatePhoto.upsert({
        where: { candidateId_role: { candidateId: id, role } },
        update: { data: buffer, mimeType, updatedAt: new Date() },
        create: { candidateId: id, role, data: buffer, mimeType },
      });

      const updated = await tx.candidate.update({
        where: { id },
        data: updatePayload,
      });

      await tx.auditLog.create({
        data: {
          event: "CANDIDATE_PHOTO_UPDATED",
          detail: `Foto peran '${role}' (${personName}) untuk paslon #${candidate.number} (${candidate.category}) berhasil diperbarui oleh ${session.username} (${session.role}).`,
        },
      });

      return updated;
    });

    return NextResponse.json({
      ok: true,
      message: `Foto ${personName} berhasil diperbarui.`,
      photoUrl,
      candidate: {
        ...updatedCandidate,
        missions: JSON.parse(updatedCandidate.missionJson || "[]") as string[],
      },
    });
  } catch (error) {
    console.error("Gagal mengunggah foto kandidat:", error);
    return NextResponse.json({ ok: false, message: "Terjadi kesalahan saat mengunggah foto." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireRole(["KPUM", "ITPO"]);
  if ("error" in gate) return gate.error;
  const session = gate.session;

  try {
    const { id } = await params;
    const role = new URL(req.url).searchParams.get("role");

    if (!isPhotoRole(role)) {
      return NextResponse.json({ ok: false, message: "Peran tidak valid." }, { status: 400 });
    }

    const candidate = await db.candidate.findUnique({ where: { id } });
    if (!candidate) {
      return NextResponse.json({ ok: false, message: "Kandidat tidak ditemukan." }, { status: 404 });
    }

    const roleError = validateRoleForCandidate(candidate, role);
    if (roleError) {
      return NextResponse.json({ ok: false, message: roleError }, { status: 400 });
    }

    const updatePayload =
      role === "leader"
        ? { photoLeaderUrl: null }
        : role === "vice"
        ? { photoViceUrl: null }
        : { photoSecondViceUrl: null };
    const roleLabel = roleDisplayLabel(candidate.category, role);

    await db.$transaction(async (tx) => {
      await tx.candidatePhoto.deleteMany({
        where: { candidateId: id, role },
      });
      await tx.candidate.update({
        where: { id },
        data: updatePayload,
      });
      await tx.auditLog.create({
        data: {
          event: "CANDIDATE_PHOTO_DELETED",
          detail: `Foto peran '${role}' (${roleLabel}) untuk paslon #${candidate.number} (${candidate.category}) dihapus oleh ${session.username} (${session.role}).`,
        },
      });
    });

    return NextResponse.json({
      ok: true,
      message: `Foto ${roleLabel} berhasil dihapus.`,
    });
  } catch (error) {
    console.error("Gagal menghapus foto kandidat:", error);
    return NextResponse.json({ ok: false, message: "Gagal menghapus foto." }, { status: 500 });
  }
}
