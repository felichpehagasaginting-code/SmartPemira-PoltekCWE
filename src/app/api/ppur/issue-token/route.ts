// POST /api/ppur/issue-token — Penerbitan Token Bilik Suara (FR-04)
// RBAC: hanya PPUR & ITPO (PRD Bab 3). Operator terikat TPS (FR-04.1).
import { NextRequest, NextResponse } from "next/server";
import { issueToken } from "@/lib/db/ballot-service";
import { requireRole } from "@/lib/server/auth";
import { readJson } from "@/lib/server/validate";
import { issueTokenSchema } from "@/lib/schemas";

export async function POST(req: NextRequest) {
  const gate = await requireRole(["PPUR", "ITPO"]);
  if ("error" in gate) return gate.error;
  const parsed = await readJson(req, issueTokenSchema);
  if (!parsed.ok) return parsed.response;
  try {
    const { voterId, note } = parsed.data;
    const result = await issueToken(voterId, note, gate.session.tpsId ?? null);
    if (!result.ok) {
      const status =
        result.code === "FROZEN" ? 423 : result.code === "FORBIDDEN" ? 403 : result.code === "NOT_FOUND" ? 404 : 400;
      return NextResponse.json(result, { status });
    }
    return NextResponse.json({
      ok: true,
      token: result.token,
      expiresAt: result.expiresAt.toISOString(),
      tpsId: result.tpsId,
    });
  } catch {
    return NextResponse.json({ ok: false, message: "Gagal menerbitkan token" }, { status: 500 });
  }
}
