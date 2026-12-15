// POST /api/kiosk/submit — Alias kompatibilitas ke /api/pemilih/submit
// Menjaga konsistensi campusNatLimit, dukungan Suara Kosong (null), dan status HTTP.
export { POST } from "@/app/api/pemilih/submit/route";
