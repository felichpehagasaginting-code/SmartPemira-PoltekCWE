// POST /api/kiosk/submit — DIPENSIKAN (A10)
// Alias lama ke /api/pemilih/submit. Pemungutan suara kini hanya via Portal
// Pemilih BYOD; endpoint kiosk dijawab 410 Gone agar klien lama bermigrasi.
import { NextResponse } from "next/server";

const GONE_BODY = {
  ok: false,
  code: "GONE",
  message: "Endpoint kiosk telah dipensiunkan. Gunakan POST /api/pemilih/submit melalui Portal Pemilih.",
};

export async function POST() {
  return NextResponse.json(GONE_BODY, { status: 410 });
}

export async function GET() {
  return NextResponse.json(GONE_BODY, { status: 410 });
}
