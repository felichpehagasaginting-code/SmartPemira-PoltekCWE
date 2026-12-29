// ============================================================
// UPLOAD & HAPUS FOTO PASLON (BLOB) â€” /api/admin/candidates/[id]/photo
// Role: KPUM & ITPO (PRD Bab 3).
// Mendukung penyimpanan BLOB langsung di Turso LibSQL Cloud
// serta Vercel Blob CDN jika token cloud tersedia.
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/server/auth";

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

    // Next.js membatasi body request (multipart) 10 MB secara default; beri
    // ruang untuk boundary/field agar file sampai ke validasi ukuran di bawah.
    const MAX_BODY_BYTES = 10 * 1024 * 1024;
    const MAX_SIZE_BYTES = 9 * 1024 * 1024;
    const declaredLength = Number(req.headers.get("content-length") ?? 0);
    if (declaredLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { ok: false, message: "Ukuran file terlalu besar (maksimal 9 MB)." },
        { status: 400 }
      );
    }

    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return NextResponse.json(
        { ok: false, message: "Berkas tidak terbaca atau terlalu besar (maksimal 9 MB)." },
        { status: 400 }
      );
    }
    const role = formData.get("role") as string;
    const file = formData.get("file") as File | null;

    const validRoles = ["leader", "vice", "secondVice"];
    if (!role || !validRoles.includes(role)) {
      return NextResponse.json(
        { ok: false, message: "Peran tidak valid (harus leader, vice, atau secondVice)." },
        { status: 400 }
      );
    }

    if (!file || typeof file === "string") {
      return NextResponse.json({ ok: false, message: "File gambar tidak ditemukan." }, { status: 400 });
    }

    // Foto dikompresi ke WebP portrait oleh sharp; batas 9 MB menyisakan ruang
    // multipart di bawah plafon body 10 MB Next.js.
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { ok: false, message: "Ukuran file terlalu besar (maksimal 9 MB)." },
        { status: 400 }
      );
    }

    // Tolak SVG/non-gambar untuk mencegah Stored XSS; format raster lain diproses sharp
    const rawMime = (file.type || "").toLowerCase();
    if (rawMime === "image/svg+xml" || (rawMime && !rawMime.startsWith("image/"))) {
      return NextResponse.json(
        { ok: false, message: "Harap unggah berkas foto/gambar." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const rawBuffer = Buffer.from(arrayBuffer);

    // Auto-orientasi + crop portrait 3:4 (600x800, fokus atas/wajah) → WebP
    let buffer: Uint8Array<ArrayBuffer>;
    try {
      const webp = await sharp(rawBuffer)
        .rotate()
        .resize(600, 800, { fit: "cover", position: "top" })
        .webp({ quality: 82 })
        .toBuffer();
      buffer = new Uint8Array(webp);
    } catch {
      return NextResponse.json(
        { ok: false, message: "Berkas gambar tidak dapat dibaca. Coba pilih foto lain (JPG/PNG/WebP)." },
        { status: 400 }
      );
    }
    const mimeType = "image/webp";

    // 1. Simpan ke database Turso sebagai BLOB di tabel CandidatePhoto
    await db.candidatePhoto.upsert({
      where: {
        candidateId_role: { candidateId: id, role },
      },
      update: {
        data: buffer,
        mimeType,
        updatedAt: new Date(),
      },
      create: {
        candidateId: id,
        role,
        data: buffer,
        mimeType,
      },
    });

    // 2. Tentukan URL foto baru (endpoint streaming ter-cache dengan timestamp query)
    const timestamp = Date.now();
    const photoUrl = `/api/candidates/${id}/photo/${role}?t=${timestamp}`;

    // 3. Update URL pada kolom kandidat yang bersangkutan
    const updatePayload: Record<string, string | null> = {};
    if (role === "leader") updatePayload.photoLeaderUrl = photoUrl;
    else if (role === "vice") updatePayload.photoViceUrl = photoUrl;
    else if (role === "secondVice") updatePayload.photoSecondViceUrl = photoUrl;

    const updatedCandidate = await db.candidate.update({
      where: { id },
      data: updatePayload,
    });

    // 4. Catat jejak audit (AuditLog)
    const roleLabel =
      role === "leader"
        ? candidate.presidentName
        : role === "vice"
        ? candidate.viceName || "Wakil"
        : candidate.secondViceName || "Ketua 2";

    await db.auditLog.create({
      data: {
        event: "CANDIDATE_PHOTO_UPDATED",
        detail: `Foto peran '${role}' (${roleLabel}) untuk paslon #${candidate.number} (${candidate.category}) berhasil diperbarui oleh ${session.username} (${session.role}).`,
      },
    });

    return NextResponse.json({
      ok: true,
      message: `Foto ${roleLabel} berhasil diperbarui.`,
      photoUrl,
      candidate: updatedCandidate,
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
    const url = new URL(req.url);
    const role = url.searchParams.get("role");

    const validRoles = ["leader", "vice", "secondVice"];
    if (!role || !validRoles.includes(role)) {
      return NextResponse.json({ ok: false, message: "Role tidak valid." }, { status: 400 });
    }

    const candidate = await db.candidate.findUnique({ where: { id } });
    if (!candidate) {
      return NextResponse.json({ ok: false, message: "Kandidat tidak ditemukan." }, { status: 404 });
    }

    // 1. Hapus record foto dari CandidatePhoto
    await db.candidatePhoto.deleteMany({
      where: { candidateId: id, role },
    });

    // 2. Set kolom URL di Candidate menjadi null
    const updatePayload: Record<string, string | null> = {};
    if (role === "leader") updatePayload.photoLeaderUrl = null;
    else if (role === "vice") updatePayload.photoViceUrl = null;
    else if (role === "secondVice") updatePayload.photoSecondViceUrl = null;

    await db.candidate.update({
      where: { id },
      data: updatePayload,
    });

    // 3. Catat jejak audit
    await db.auditLog.create({
      data: {
        event: "CANDIDATE_PHOTO_DELETED",
        detail: `Foto peran '${role}' untuk paslon #${candidate.number} (${candidate.category}) dihapus oleh ${session.username}.`,
      },
    });

    return NextResponse.json({
      ok: true,
      message: `Foto ${role} berhasil dihapus.`,
    });
  } catch (error) {
    console.error("Gagal menghapus foto kandidat:", error);
    return NextResponse.json({ ok: false, message: "Gagal menghapus foto." }, { status: 500 });
  }
}
