// ============================================================
// API TRIASE SENGKETA PANWASLU — SMART PEMIRA POLTEK CWE
// POST /api/panwaslu/triage
// Baca (analisis AI): PANWASLU/ITPO/KPUM/SAKSI.
// Tulis (simpan verdict ke insiden): hanya PANWASLU/ITPO.
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { db } from "@/lib/db";
import { getSession } from "@/lib/server/auth";
import { logger } from "@/lib/server/logger";
import { readJson } from "@/lib/server/validate";
import { panwasluTriageSchema } from "@/lib/schemas";
import { triageIncident } from "@/lib/ai/panwaslu-triage";

function internalSecretMatches(expected: string | undefined, received: string | null): boolean {
  if (!expected || !received) return false;
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  try {
    const isInternalAuth = internalSecretMatches(
      process.env.INTERNAL_API_SECRET,
      req.headers.get("x-internal-triage")
    );

    let canWrite = isInternalAuth;
    if (!isInternalAuth) {
      // Di luar request scope (mis. unit test) cookies() melempar — anggap tanpa sesi.
      const session = await getSession().catch(() => null);
      if (!session) {
        return NextResponse.json({ ok: false, error: "Sesi tidak valid atau telah berakhir." }, { status: 401 });
      }
      const allowedRoles = ["PANWASLU", "ITPO", "KPUM", "SAKSI"];
      if (!allowedRoles.includes(session.role)) {
        return NextResponse.json(
          { ok: false, error: "Akses ditolak: Hanya Panwaslu/ITPO yang berhak mengakses triase." },
          { status: 403 }
        );
      }
      canWrite = session.role === "PANWASLU" || session.role === "ITPO";
    }

    const parsed = await readJson(req, panwasluTriageSchema);
    if (!parsed.ok) return parsed.response;
    const body = parsed.data;

    if (body.saveVerdict && !canWrite) {
      return NextResponse.json(
        { ok: false, error: "Akses ditolak: hanya Panwaslu/ITPO yang dapat menyimpan verdict triase." },
        { status: 403 }
      );
    }

    const {
      incidentId,
      ticketNumber,
      title,
      description,
      location,
      reporterRole,
      reporterNim,
      saveVerdict,
    } = body;

    let inputData: Parameters<typeof triageIncident>[0];
    let targetIncident: Awaited<ReturnType<typeof db.electionIncident.findFirst>> = null;

    if (incidentId || ticketNumber) {
      targetIncident = await db.electionIncident.findFirst({
        where: incidentId ? { id: incidentId } : { ticketNumber },
      });
      if (!targetIncident) {
        return NextResponse.json(
          { ok: false, error: "Laporan insiden dengan ID atau nomor tiket tersebut tidak ditemukan." },
          { status: 404 }
        );
      }
      inputData = {
        title: title || `Tiket ${targetIncident.ticketNumber}`,
        description: description || targetIncident.description,
        location: location || targetIncident.location,
        reporterRole: reporterRole || "PELAPOR",
        reporterNim: reporterNim || targetIncident.reporterNim,
      };
    } else {
      if (!description || description.trim().length === 0) {
        return NextResponse.json(
          { ok: false, error: "Deskripsi insiden wajib diisi untuk melakukan triase AI." },
          { status: 400 }
        );
      }
      inputData = {
        title,
        description,
        location,
        reporterRole,
        reporterNim,
      };
    }

    // Eksekusi Triase AI (System One Primitives: Choice, Score, Noul)
    const report = await triageIncident(inputData);

    // Simpan putusan HANYA bila diminta eksplisit (saveVerdict=true). Dulu
    // verdict kosong otomatis ditimpa — efek samping tulis dari route yang
    // seharusnya bisa dipanggil read-only.
    if (targetIncident && saveVerdict) {
      const verdictText = `[TRIASE AI: ${report.classification.value} | Skor ${report.severity.score}/5.0 (${report.severity.level})] Rekomendasi Freeze: ${report.freezeRecommendation.requiresEmergencyFreeze ? "YA" : "TIDAK"}. ${report.recommendedAction}`;

      await db.electionIncident.update({
        where: { id: targetIncident.id },
        data: {
          verdict: verdictText,
          status: report.freezeRecommendation.requiresEmergencyFreeze ? "IN_REVIEW" : targetIncident.status,
        },
      });

      await db.auditLog.create({
        data: {
          event: "INCIDENT_TRIAGED",
          detail: `Triase AI dijalankan untuk tiket ${targetIncident.ticketNumber}: Kategori ${report.classification.value}, Skor ${report.severity.score}, Freeze=${report.freezeRecommendation.requiresEmergencyFreeze}.`,
        },
      });
    }

    return NextResponse.json({
      ok: true,
      triage: report,
    });
  } catch (err) {
    logger.error("panwaslu.triage.failed", { error: err instanceof Error ? err.message : String(err) });
    return NextResponse.json(
      { ok: false, error: "Terjadi kesalahan internal saat memproses triase sengketa." },
      { status: 500 }
    );
  }
}
