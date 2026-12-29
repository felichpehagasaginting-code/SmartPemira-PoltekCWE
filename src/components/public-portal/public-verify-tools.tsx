"use client";

// ============================================================
// ALAT VERIFIKASI PUBLIK — Rekomendasi #6 & #9
// 1) Cek Struk Suara    : bukti kehadiran balok di hash chain
// 2) Verifikasi BA C-KWE: cocokkan tanda tangan dokumen dengan
// perhitungan ulang dari kotak suara saat ini.
// Tanpa identitas, tanpa isi suara — murni bukti integritas.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, FileSearch, FileText, Loader2, ReceiptText, ShieldQuestion, XCircle } from "lucide-react";

interface ReceiptResult {
  ok: boolean;
  found: boolean;
  message?: string;
  tpsName?: string;
  blockSeq?: number;
  recordedAt?: string;
}

interface VerifyBarResult {
  ok: boolean;
  valid: boolean;
  locked?: boolean;
  message?: string;
  summary?: {
    tpsName: string;
    chainHead: string;
    chainValid: boolean;
    checkedBlocks: number;
    totals: { dptTotal: number; voted: number; ballots: number; tokenUsed: number };
    plenoUnlockedAt: string | null;
  };
}

export function ReceiptChecker() {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ReceiptResult | null>(null);
  const autoRanRef = useRef(false);

  // Deep-link dari QR struk di bilik suara (?cek=KODE) — isi otomatis + periksa sekali
  useEffect(() => {
    if (autoRanRef.current) return;
    const q = new URLSearchParams(window.location.search).get("cek")?.trim().toUpperCase() ?? "";
    if (/^[A-Z0-9-]{12,16}$/.test(q)) {
      autoRanRef.current = true;
      setCode(q);
      void (async () => {
        setBusy(true);
        try {
          const res = await fetch(`/api/public/receipt?code=${encodeURIComponent(q)}`, { cache: "no-store" });
          setResult((await res.json()) as ReceiptResult);
        } catch {
          setResult({ ok: false, found: false, message: "Kesalahan jaringan — coba lagi." });
        } finally {
          setBusy(false);
        }
      })();
    }
  }, []);

  async function check() {
    if (!code.trim()) return;
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch(`/api/public/receipt?code=${encodeURIComponent(code.trim())}`, { cache: "no-store" });
      setResult((await res.json()) as ReceiptResult);
    } catch {
      setResult({ ok: false, found: false, message: "Kesalahan jaringan — coba lagi." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="tactile-card p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#1E1B18] bg-[#22301F]">
          <ReceiptText className="h-5 w-5 text-white" aria-hidden />
        </div>
        <div>
          <h3 className="font-display text-lg font-extrabold">Cek Struk Suara</h3>
          <p className="text-[12.5px] text-[#554E45]">
            Masukkan 12 karakter kode struk dari bilik suara untuk memastikan suara Anda tercatat — tanpa membuka isinya.
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === "Enter" && check()}
          placeholder="XXXX-XXXX-XXXX"
          maxLength={16}
          aria-label="Kode struk suara"
          className="h-12 flex-1 rounded-[8px] border border-[#1E1B18] bg-[#FBF7F0] px-4 font-mono text-[16px] font-bold tracking-[0.1em] text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#22301F]"
        />
        <button
          type="button"
          onClick={check}
          disabled={busy || code.trim().length < 12}
          className="flex h-12 items-center justify-center gap-2 rounded-[8px] border border-[#1E1B18] bg-[#1E1B18] px-6 text-[13px] font-extrabold text-white transition-all disabled:opacity-40"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSearch className="h-4 w-4" />}
          {busy ? "MEMERIKSA…" : "PERIKSA"}
        </button>
      </div>

      {result && (
        <div
          role="status"
          className={`mt-4 flex items-start gap-3 rounded-[10px] border-2 px-4 py-3 ${
            result.found ? "border-[#22301F] bg-[#E4ECE6]" : "border-[#A8341F] bg-[#F6E4E0]"
          }`}
        >
          {result.found ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#22301F]" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#A8341F]" />}
          <div className="text-[13px] leading-relaxed">
            <p className={`font-extrabold ${result.found ? "text-[#2D6A4F]" : "text-[#7C2420]"}`}>
              {result.found ? "SUARA TERVERIFIKASI TERCATAT" : "TIDAK DITEMUKAN"}
            </p>
            <p className="mt-0.5 text-[#554E45]">{result.message}</p>
            {result.found && (
              <p className="mt-1.5 font-mono-tabular text-[12px] font-bold text-[#2D6A4F]">
                {result.tpsName} • Blok #{result.blockSeq} • Tercatat{" "}
                {result.recordedAt ? new Date(result.recordedAt).toLocaleString("id-ID") : "-"} WIB
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function BeritaAcaraVerifier({ plenoUnlocked }: { plenoUnlocked: boolean }) {
  const [sig, setSig] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<VerifyBarResult | null>(null);

  async function check() {
    if (!sig.trim()) return;
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch(`/api/public/verify-ba?sig=${encodeURIComponent(sig.trim())}`, { cache: "no-store" });
      setResult((await res.json()) as VerifyBarResult);
    } catch {
      setResult({ ok: false, valid: false, message: "Kesalahan jaringan — coba lagi." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="tactile-card p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#1E1B18] bg-[#245550]">
          <ShieldQuestion className="h-5 w-5 text-white" aria-hidden />
        </div>
        <div>
          <h3 className="font-display text-lg font-extrabold">Verifikasi Berita Acara (C-KWE)</h3>
          <p className="text-[12.5px] text-[#554E45]">
            Tempel tanda tangan SHA-256 pada dokumen Berita Acara — sistem menghitung ulang dari kotak suara digital dan mencocokkannya.
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <input
          value={sig}
          onChange={(e) => setSig(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && check()}
          placeholder="Tempel 64 karakter tanda tangan SHA-256…"
          aria-label="Tanda tangan Berita Acara"
          className="h-12 flex-1 rounded-[8px] border border-[#1E1B18] bg-[#FBF7F0] px-4 font-mono text-[13px] text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#245550]"
        />
        <button
          type="button"
          onClick={check}
          disabled={busy || sig.trim().length < 64}
          className="flex h-12 items-center justify-center gap-2 rounded-[8px] border border-[#1E1B18] bg-[#245550] px-6 text-[13px] font-extrabold text-white transition-all disabled:opacity-40"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSearch className="h-4 w-4" />}
          {busy ? "MEMVERIFIKASI…" : "VERIFIKASI"}
        </button>
      </div>

      {!plenoUnlocked && !result && (
        <p className="mt-3 rounded-[10px] border border-dashed border-[#D7CEC0] px-3 py-2 text-[12px] text-[#554E45]">
          Berita Acara final terbit setelah Sidang Pleno (FR-06.3). Verifikasi dan unduhan dapat dilakukan setelah kotak
          suara dibuka.
        </p>
      )}

      {/* Unduh dokumen BA resmi (PDF) — hanya setelah Pleno Unlocking (Rekomendasi #9) */}
      {plenoUnlocked && (
        <a
          href="/api/public/ba-pdf"
          className="mt-3 flex h-11 items-center justify-center gap-2 rounded-[8px] border border-[#1E1B18] bg-[#F5E9D3] px-4 text-[12.5px] font-extrabold text-[#6F440D] transition-all"
        >
          <FileText className="h-4 w-4" aria-hidden />
          Unduh Berita Acara Resmi (PDF)
        </a>
      )}

      {result && (
        <div
          role="status"
          className={`mt-4 rounded-[10px] border-2 px-4 py-3 ${
            result.valid ? "border-[#22301F] bg-[#E4ECE6]" : result.locked ? "border-[#D7CEC0] bg-[#F1EBE0]" : "border-[#A8341F] bg-[#F6E4E0]"
          }`}
        >
          <div className="flex items-start gap-3">
            {result.valid ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#22301F]" />
            ) : result.locked ? (
              <ShieldQuestion className="mt-0.5 h-5 w-5 shrink-0 text-[#554E45]" />
            ) : (
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#A8341F]" />
            )}
            <div className="text-[13px] leading-relaxed">
              <p className={`font-extrabold ${result.valid ? "text-[#2D6A4F]" : result.locked ? "text-[#554E45]" : "text-[#7C2420]"}`}>
                {result.valid ? "TANDA TANGAN TERVERIFIKASI — DOKUMEN SAH" : result.locked ? "KOTAK SUARA MASIH TERKUNCI" : "TANDA TANGAN TIDAK COCOK"}
              </p>
              <p className="mt-0.5 text-[#554E45]">{result.message}</p>
              {result.valid && result.summary && (
                <div className="mt-2 grid gap-1 font-mono-tabular text-[12px] font-bold text-[#2D6A4F] sm:grid-cols-2">
                  <span>{result.summary.tpsName}</span>
                  <span>DPT {result.summary.totals.dptTotal} • Hadir {result.summary.totals.voted} • Balok {result.summary.totals.ballots}</span>
                  <span className="sm:col-span-2">
                    Chain head: {result.summary.chainHead.slice(0, 24)}… ({result.summary.checkedBlocks} blok ✓)
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
