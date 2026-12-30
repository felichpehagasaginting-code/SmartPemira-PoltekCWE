// ============================================================
// STREAMING FOTO KANDIDAT — /api/candidates/[id]/photo/[role]
// Menyajikan BLOB foto kandidat dari database (CandidatePhoto).
// Fallback SVG di-escape ketat & disandbox untuk mencegah Stored XSS.
// ============================================================
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const VALID_ROLES = new Set(["leader", "vice", "secondVice"]);
const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function extractInitials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.replace(/[^A-Za-z0-9]/g, "")[0] || "")
    .join("")
    .toUpperCase();
  return letters || "KP";
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string; role: string }> }
) {
  try {
    const { id, role } = await params;
    if (!VALID_ROLES.has(role)) {
      return NextResponse.json({ error: "Role tidak valid" }, { status: 400 });
    }

    const reqUrl = new URL(req.url);
    const hasVersionParam = reqUrl.searchParams.has("t");

    // 1. Cari BLOB di tabel CandidatePhoto
    const photo = await db.candidatePhoto.findUnique({
      where: {
        candidateId_role: { candidateId: id, role },
      },
    });

    if (photo && photo.data) {
      const buffer = Buffer.from(photo.data);
      const cacheControl = hasVersionParam
        ? "public, max-age=86400, stale-while-revalidate=604800"
        : "public, max-age=60, must-revalidate";

      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": photo.mimeType || "image/webp",
          "Content-Length": buffer.length.toString(),
          "Cache-Control": cacheControl,
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    // 2. Jika tidak ada di CandidatePhoto, cek fallback URL statis di Candidate
    const candidate = await db.candidate.findUnique({
      where: { id },
      select: {
        presidentName: true,
        viceName: true,
        secondViceName: true,
        photoLeaderUrl: true,
        photoViceUrl: true,
        photoSecondViceUrl: true,
        photoAccent: true,
      },
    });

    if (!candidate) {
      return NextResponse.json({ error: "Kandidat tidak ditemukan" }, { status: 404 });
    }

    let staticUrl: string | null = null;
    let personName = "Kandidat";

    if (role === "leader") {
      staticUrl = candidate.photoLeaderUrl;
      personName = candidate.presidentName;
    } else if (role === "vice") {
      staticUrl = candidate.photoViceUrl;
      personName = candidate.viceName || "Wakil";
    } else if (role === "secondVice") {
      staticUrl = candidate.photoSecondViceUrl;
      personName = candidate.secondViceName || "Ketua 2";
    }

    if (staticUrl && staticUrl.startsWith("/candidates/")) {
      return NextResponse.redirect(new URL(staticUrl, req.url));
    }

    // 3. Fallback SVG avatar ter-escape & tersandbox
    const safeInitials = escapeXml(extractInitials(personName));
    const safeAccent = HEX_COLOR_RE.test(candidate.photoAccent) ? candidate.photoAccent : "#22301F";

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"><rect width="300" height="400" fill="${safeAccent}" /><text x="150" y="215" font-family="sans-serif" font-size="72" font-weight="900" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">${safeInitials}</text></svg>`;

    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=60, must-revalidate",
      },
    });
  } catch (error) {
    console.error("Gagal streaming foto kandidat:", error);
    return NextResponse.json({ error: "Gagal memuat foto" }, { status: 500 });
  }
}
