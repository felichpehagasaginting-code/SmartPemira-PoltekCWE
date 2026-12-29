// POST /api/admin/dpt-import — Import massal DPT dari CSV/XLSX paste (FR-02.1, FR-02.2)
// Format baris: NIM,Nama,ProdiID,Angkatan  → contoh: 22111005,Ahmad Saputra,BKS,2022
// RBAC: hanya KPUM & ITPO (PRD Bab 3).
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/server/auth";
import { readJson } from "@/lib/server/validate";
import { dptImportSchema } from "@/lib/schemas";

export async function POST(req: NextRequest) {
  const gate = await requireRole(["KPUM", "ITPO"]);
  if ("error" in gate) return gate.error;
  const parsed = await readJson(req, dptImportSchema);
  if (!parsed.ok) return parsed.response;
  try {
    const csv = parsed.data.csv.trim();
    if (!csv) {
      return NextResponse.json({ ok: false, message: "Data CSV kosong." }, { status: 400 });
    }

    const [prodis, tpsRows] = await Promise.all([
      db.studyProgram.findMany({ select: { id: true } }),
      db.tps.findMany({ select: { id: true }, orderBy: { id: "asc" } }),
    ]);
    const validProdiIds = new Set(prodis.map((p) => p.id));
    const validTpsIds = new Set(tpsRows.map((t) => t.id));
    const fallbackTpsId = tpsRows[0]?.id;

    if (!fallbackTpsId) {
      return NextResponse.json({ ok: false, message: "TPS belum tersedia." }, { status: 400 });
    }

    const lines = csv.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let added = 0, duplicates = 0, invalid = 0;
    const errors: string[] = [];
    const seenInCsv = new Set<string>();
    const candidates: Array<{
      lineNo: number;
      nim: string;
      name: string;
      studyProgramId: string;
      angkatan: number;
      tpsId: string;
    }> = [];

    for (const [i, line] of lines.entries()) {
      const parts = line.split(",").map((p) => p.trim());
      if (parts.length < 3) { invalid++; errors.push(`Baris ${i + 1}: format tidak sesuai (NIM,Nama,ProdiID,Angkatan)`); continue; }
      const [nim, name, prodiId, angkatanStr] = parts;
      if (!/^[A-Za-z0-9]{6,20}$/.test(nim)) { invalid++; errors.push(`Baris ${i + 1}: NIM tidak valid`); continue; }
      if (!validProdiIds.has(prodiId)) { invalid++; errors.push(`Baris ${i + 1}: kode prodi '${prodiId}' tidak dikenal`); continue; }
      if (seenInCsv.has(nim)) {
        duplicates++;
        errors.push(`Baris ${i + 1}: NIM ${nim} duplikat dalam berkas CSV (anti duplikat FR-02.2)`);
        continue;
      }
      seenInCsv.add(nim);
      candidates.push({
        lineNo: i + 1,
        nim,
        name,
        studyProgramId: prodiId,
        angkatan: Number(angkatanStr) || 2024,
        tpsId: validTpsIds.has(prodiId) ? prodiId : fallbackTpsId,
      });
    }

    // Cek NIM eksisting secara batch (chunk 500 agar aman terhadap batas parameter SQLite)
    const existingNims = new Set<string>();
    for (let i = 0; i < candidates.length; i += 500) {
      const chunkNims = candidates.slice(i, i + 500).map((c) => c.nim);
      const found = await db.voter.findMany({
        where: { nim: { in: chunkNims } },
        select: { nim: true },
      });
      for (const row of found) existingNims.add(row.nim);
    }

    const toInsert: Array<{
      nim: string;
      name: string;
      studyProgramId: string;
      angkatan: number;
      tpsId: string;
    }> = [];
    for (const row of candidates) {
      if (existingNims.has(row.nim)) {
        duplicates++;
        errors.push(`Baris ${row.lineNo}: NIM ${row.nim} sudah terdaftar (anti duplikat FR-02.2)`);
      } else {
        toInsert.push({
          nim: row.nim,
          name: row.name,
          studyProgramId: row.studyProgramId,
          angkatan: row.angkatan,
          tpsId: row.tpsId,
        });
      }
    }

    if (toInsert.length > 0) {
      await db.$transaction(async (tx) => {
        for (let i = 0; i < toInsert.length; i += 250) {
          await tx.voter.createMany({ data: toInsert.slice(i, i + 250) });
        }
      });
      added = toInsert.length;
    }

    const total = await db.voter.count();
    await db.auditLog.create({
      data: {
        event: "DPT_IMPORTED",
        detail: `Import DPT: ${added} pemilih baru, ${duplicates} duplikat ditolak, ${invalid} baris invalid. Total DPT kini ${total}.`,
      },
    });

    return NextResponse.json({ ok: true, added, duplicates, invalid, errors: errors.slice(0, 10), total });
  } catch {
    return NextResponse.json({ ok: false, message: "Gagal mengimpor DPT." }, { status: 500 });
  }
}
