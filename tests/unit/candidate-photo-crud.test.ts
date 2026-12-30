// ============================================================
// INTEGRATION TEST: CRUD KANDIDAT & FOTO PROFIL (BLOB WebP)
// Menguji alur lengkap POST/PUT/DELETE kandidat, upload/ganti/hapus
// foto, streaming GET + SVG escape/sandbox, validasi SVG spoof,
// batas ukuran Vercel (4 MB), role vs kategori, isEmptyBox & RBAC.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import sharp from "sharp";
import { db } from "@/lib/db";

let mockAuthState:
  | { kind: "ok"; role: "KPUM" | "ITPO"; username: string }
  | { kind: "401" }
  | { kind: "403" } = { kind: "ok", role: "KPUM", username: "kpum-test" };

vi.mock("@/lib/server/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/server/auth")>("@/lib/server/auth");
  return {
    ...actual,
    requireRole: async (allowed: string[]) => {
      if (mockAuthState.kind === "401") {
        return { error: NextResponse.json({ ok: false, code: "UNAUTHENTICATED" }, { status: 401 }) };
      }
      if (mockAuthState.kind === "403" || !allowed.includes(mockAuthState.role)) {
        return { error: NextResponse.json({ ok: false, code: "FORBIDDEN" }, { status: 403 }) };
      }
      return {
        session: {
          operatorId: "op-test",
          username: mockAuthState.username,
          role: mockAuthState.role,
          fullName: "Operator Uji",
          tpsId: null,
          mustChangePassword: false,
          exp: Date.now() + 3_600_000,
        },
      };
    },
  };
});

import { POST as createCandidate, GET as listCandidates } from "@/app/api/admin/candidates/route";
import { PUT as updateCandidate, DELETE as deleteCandidate } from "@/app/api/admin/candidates/[id]/route";
import { POST as uploadPhoto, DELETE as deletePhoto } from "@/app/api/admin/candidates/[id]/photo/route";
import { GET as streamPhoto } from "@/app/api/candidates/[id]/photo/[role]/route";

const TEST_PRODI_ID = `PC-${randomUUID().slice(0, 5)}`;
const CREATED_IDS: string[] = [];
let emptyBoxId = "";
let testNumberBase = 700;

async function makePngBuffer(r: number, g: number, b: number, width = 800, height = 1000): Promise<Buffer> {
  return sharp({
    create: { width, height, channels: 4, background: { r, g, b, alpha: 1 } },
  })
    .png()
    .toBuffer();
}

function makeUploadReq(candidateId: string, role: string, fileBytes: Uint8Array, fileName: string, mime: string): NextRequest {
  const fd = new FormData();
  fd.append("role", role);
  fd.append("file", new File([Buffer.from(fileBytes)], fileName, { type: mime }));
  return new NextRequest(`http://localhost:3000/api/admin/candidates/${candidateId}/photo`, {
    method: "POST",
    body: fd,
  });
}

beforeAll(async () => {
  await db.studyProgram.create({
    data: {
      id: TEST_PRODI_ID,
      name: `Prodi Photo Test ${TEST_PRODI_ID}`,
      facultyName: "Fakultas Uji",
      colorPrimary: "#22301F",
      colorTint: "#E4E8DF",
    },
  });
  const empty = await db.candidate.create({
    data: {
      category: "PRESMA",
      number: 999,
      presidentName: "KOTAK KOSONG",
      vision: "Sistem",
      missionJson: "[]",
      photoAccent: "#4A433C",
      isEmptyBox: true,
    },
  });
  emptyBoxId = empty.id;
  CREATED_IDS.push(empty.id);
});

afterAll(async () => {
  await db.candidatePhoto.deleteMany({ where: { candidateId: { in: CREATED_IDS } } });
  await db.candidate.deleteMany({ where: { id: { in: CREATED_IDS } } });
  await db.studyProgram.deleteMany({ where: { id: TEST_PRODI_ID } });
  await db.auditLog.deleteMany({ where: { detail: { contains: "kpum-test" } } });
});

describe("CRUD Kandidat & Penggantian Foto BLOB", () => {
  it("menolak akses tanpa sesi (401) dan peran salah (403) pada upload foto", async () => {
    const png = await makePngBuffer(40, 120, 80, 100, 100);

    mockAuthState = { kind: "401" };
    const r401 = await uploadPhoto(makeUploadReq(emptyBoxId, "leader", png, "a.png", "image/png"), {
      params: Promise.resolve({ id: emptyBoxId }),
    });
    expect(r401.status).toBe(401);

    mockAuthState = { kind: "403" };
    const r403 = await uploadPhoto(makeUploadReq(emptyBoxId, "leader", png, "a.png", "image/png"), {
      params: Promise.resolve({ id: emptyBoxId }),
    });
    expect(r403.status).toBe(403);

    mockAuthState = { kind: "ok", role: "KPUM", username: "kpum-test" };
  });

  it("menolak photoAccent injeksi SVG dan nomor urut duplikat (409)", async () => {
    const badReq = new NextRequest("http://localhost:3000/api/admin/candidates", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        category: "PRESMA",
        number: testNumberBase++,
        presidentName: "Uji XSS",
        vision: "Visi uji keamanan SVG",
        photoAccent: '#000" onload=x',
      }),
    });
    const badRes = await createCandidate(badReq);
    expect(badRes.status).toBe(400);

    const dupNum = testNumberBase++;
    const okReq = new NextRequest("http://localhost:3000/api/admin/candidates", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        category: "HIMA",
        studyProgramId: TEST_PRODI_ID,
        number: dupNum,
        presidentName: "Calon Pertama",
        vision: "Visi calon pertama",
        photoAccent: "#22301F",
      }),
    });
    const okRes = await createCandidate(okReq);
    expect(okRes.status).toBe(200);
    const okBody = await okRes.json();
    CREATED_IDS.push(okBody.candidate.id);

    const dupReq = new NextRequest("http://localhost:3000/api/admin/candidates", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        category: "HIMA",
        studyProgramId: TEST_PRODI_ID,
        number: dupNum,
        presidentName: "Calon Duplikat",
        vision: "Visi calon duplikat",
        photoAccent: "#22301F",
      }),
    });
    const dupRes = await createCandidate(dupReq);
    expect(dupRes.status).toBe(409);

    const badProdiReq = new NextRequest("http://localhost:3000/api/admin/candidates", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        category: "HIMA",
        studyProgramId: "PRODI-TIDAK-ADA",
        number: testNumberBase++,
        presidentName: "Calon Prodi Salah",
        vision: "Visi calon prodi salah",
      }),
    });
    const badProdiRes = await createCandidate(badProdiReq);
    expect(badProdiRes.status).toBe(400);
  });

  it("menjalankan siklus lengkap: create -> SVG sandbox fallback -> upload -> replace -> delete -> hapus paslon", async () => {
    const createRes = await createCandidate(
      new NextRequest("http://localhost:3000/api/admin/candidates", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          category: "PRESMA",
          number: testNumberBase++,
          presidentName: "<script>alert(1)</script> Budi",
          viceName: "Siti Aminah",
          vision: "Visi uji siklus CRUD foto lengkap",
          missions: ["Misi satu", "Misi dua"],
          photoAccent: "#3A5236",
        }),
      })
    );
    expect(createRes.status).toBe(200);
    const created = (await createRes.json()).candidate;
    CREATED_IDS.push(created.id);

    // 1. Sebelum upload: fallback SVG harus ter-escape & bersandbox
    const svgRes = await streamPhoto(new Request(`http://localhost:3000/api/candidates/${created.id}/photo/leader`), {
      params: Promise.resolve({ id: created.id, role: "leader" }),
    });
    expect(svgRes.status).toBe(200);
    expect(svgRes.headers.get("content-type")).toContain("image/svg+xml");
    expect(svgRes.headers.get("content-security-policy")).toContain("sandbox");
    expect(svgRes.headers.get("x-content-type-options")).toBe("nosniff");
    expect(svgRes.headers.get("cache-control")).toContain("max-age=60");
    const svgText = await svgRes.text();
    expect(svgText).not.toContain("<script>");

    // 2. Upload foto pertama (PNG 800x1000 -> WebP 600x800)
    const png1 = await makePngBuffer(180, 60, 40, 800, 1000);
    const up1 = await uploadPhoto(makeUploadReq(created.id, "leader", png1, "foto1.png", "image/png"), {
      params: Promise.resolve({ id: created.id }),
    });
    expect(up1.status).toBe(200);
    const up1Body = await up1.json();
    expect(up1Body.photoUrl).toContain(`/api/candidates/${created.id}/photo/leader?t=`);

    const stream1 = await streamPhoto(new Request(`http://localhost:3000${up1Body.photoUrl}`), {
      params: Promise.resolve({ id: created.id, role: "leader" }),
    });
    expect(stream1.status).toBe(200);
    expect(stream1.headers.get("content-type")).toBe("image/webp");
    expect(stream1.headers.get("cache-control")).toContain("max-age=86400");
    const bytes1 = Buffer.from(await stream1.arrayBuffer());
    const meta1 = await sharp(bytes1).metadata();
    expect(meta1.format).toBe("webp");
    expect(meta1.width).toBe(600);
    expect(meta1.height).toBe(800);

    // 3. Ganti foto (replace) & cek cache singkat saat diakses tanpa ?t=
    const png2 = await makePngBuffer(30, 80, 140, 900, 600);
    const up2 = await uploadPhoto(makeUploadReq(created.id, "leader", png2, "foto2.png", "image/png"), {
      params: Promise.resolve({ id: created.id }),
    });
    expect(up2.status).toBe(200);
    const up2Body = await up2.json();

    const streamNoCacheBust = await streamPhoto(
      new Request(`http://localhost:3000/api/candidates/${created.id}/photo/leader`),
      { params: Promise.resolve({ id: created.id, role: "leader" }) }
    );
    expect(streamNoCacheBust.status).toBe(200);
    expect(streamNoCacheBust.headers.get("cache-control")).toContain("max-age=60");
    const bytes2 = Buffer.from(await streamNoCacheBust.arrayBuffer());
    expect(Buffer.compare(bytes1, bytes2)).not.toBe(0);

    // 4. Update profil tidak menghapus photoLeaderUrl
    const putRes = await updateCandidate(
      new NextRequest(`http://localhost:3000/api/admin/candidates/${created.id}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          presidentName: "Budi Santoso",
          vision: "Visi baru setelah ganti foto",
        }),
      }),
      { params: Promise.resolve({ id: created.id }) }
    );
    expect(putRes.status).toBe(200);
    const putBody = await putRes.json();
    expect(putBody.candidate.photoLeaderUrl).toBe(up2Body.photoUrl);

    // 5. Hapus foto -> pesan label Indonesia & kolom URL kembali null
    const delPhotoRes = await deletePhoto(
      new NextRequest(`http://localhost:3000/api/admin/candidates/${created.id}/photo?role=leader`, {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: created.id }) }
    );
    expect(delPhotoRes.status).toBe(200);
    const delPhotoBody = await delPhotoRes.json();
    expect(delPhotoBody.message).toBe("Foto Presma berhasil dihapus.");

    const storedAfterDel = await db.candidate.findUnique({ where: { id: created.id } });
    expect(storedAfterDel?.photoLeaderUrl).toBeNull();
    const blobCount = await db.candidatePhoto.count({ where: { candidateId: created.id } });
    expect(blobCount).toBe(0);

    // 6. List candidates & hapus paslon atomik (termasuk sisa foto jika ada)
    const upAgain = await uploadPhoto(makeUploadReq(created.id, "leader", png1, "again.png", "image/png"), {
      params: Promise.resolve({ id: created.id }),
    });
    expect(upAgain.status).toBe(200);

    const listRes = await listCandidates();
    expect(listRes.status).toBe(200);
    const delCandRes = await deleteCandidate(
      new Request(`http://localhost:3000/api/admin/candidates/${created.id}`, { method: "DELETE" }),
      { params: Promise.resolve({ id: created.id }) }
    );
    expect(delCandRes.status).toBe(200);
    expect(await db.candidatePhoto.count({ where: { candidateId: created.id } })).toBe(0);
    expect(await db.candidate.findUnique({ where: { id: created.id } })).toBeNull();
  });

  it("menolak SVG spoof, file >4 MB (413), secondVice pada PRESMA, dan isEmptyBox", async () => {
    const createRes = await createCandidate(
      new NextRequest("http://localhost:3000/api/admin/candidates", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          category: "PRESMA",
          number: testNumberBase++,
          presidentName: "Uji Validasi File",
          vision: "Visi uji penolakan berkas berbahaya",
        }),
      })
    );
    const created = (await createRes.json()).candidate;
    CREATED_IDS.push(created.id);

    // SVG disamarkan sebagai image/png
    const fakeSvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    const svgSpoof = await uploadPhoto(makeUploadReq(created.id, "leader", fakeSvg, "evil.png", "image/png"), {
      params: Promise.resolve({ id: created.id }),
    });
    expect(svgSpoof.status).toBe(400);

    // File non-gambar
    const txtRes = await uploadPhoto(
      makeUploadReq(created.id, "leader", Buffer.from("hello world"), "note.txt", "text/plain"),
      { params: Promise.resolve({ id: created.id }) }
    );
    expect(txtRes.status).toBe(400);

    // File >4 MB
    const oversized = new Uint8Array(4 * 1024 * 1024 + 10);
    const bigRes = await uploadPhoto(makeUploadReq(created.id, "leader", oversized, "big.png", "image/png"), {
      params: Promise.resolve({ id: created.id }),
    });
    expect(bigRes.status).toBe(413);

    // secondVice tidak boleh untuk PRESMA
    const png = await makePngBuffer(50, 50, 50, 100, 100);
    const wrongRoleRes = await uploadPhoto(makeUploadReq(created.id, "secondVice", png, "sv.png", "image/png"), {
      params: Promise.resolve({ id: created.id }),
    });
    expect(wrongRoleRes.status).toBe(400);

    // Entitas Kotak Kosong tidak boleh punya foto / dihapus fotonya
    const emptyUp = await uploadPhoto(makeUploadReq(emptyBoxId, "leader", png, "empty.png", "image/png"), {
      params: Promise.resolve({ id: emptyBoxId }),
    });
    expect(emptyUp.status).toBe(400);

    const emptyDel = await deletePhoto(
      new NextRequest(`http://localhost:3000/api/admin/candidates/${emptyBoxId}/photo?role=leader`, {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: emptyBoxId }) }
    );
    expect(emptyDel.status).toBe(400);
  });
});
