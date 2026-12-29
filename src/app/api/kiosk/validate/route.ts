// POST /api/kiosk/validate — DIPENSIKAN (A10)
// Bilik suara kiosk bersama tidak lagi dipakai; seluruh pemungutan suara
// berjalan lewat Portal Pemilih BYOD (/api/pemilih/validate + /api/pemilih/submit).
// Endpoint dipertahankan sebagai 410 Gone agar klien lama tahu harus pindah.
import { NextResponse } from "next/server";

const GONE_BODY = {
  ok: false,
  code: "GONE",
  message:
    "Endpoint kiosk telah dipensiunkan. Gunakan /api/pemilih/validate dan /api/pemilih/submit melalui Portal Pemilih.",
};

export async function POST() {
  return NextResponse.json(GONE_BODY, { status: 410 });
}

export async function GET() {
  return NextResponse.json(GONE_BODY, { status: 410 });
}
