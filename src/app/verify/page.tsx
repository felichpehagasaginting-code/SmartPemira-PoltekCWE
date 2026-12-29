"use client";

// ============================================================
// HALAMAN VERIFIKASI PUBLIK — Rekomendasi #9
// Target QR pada Berita Acara C-KWE: /verify?sig=<sha256>
// Publik memeriksa keaslian dokumen tanpa login. Halaman ini
// terpisah dari gerbang login (path khusus, tanpa data sensitif).
// ============================================================
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChroniclesBrandMark } from "@/components/botanical/ChroniclesBrandMark";
import { APP_CONSTANTS } from "@/lib/constants/election";
import { CheckCircle2, Loader2, Lock, ShieldCheck, XCircle } from "lucide-react";

interface VerifyResult {
  ok: boolean;
  valid: boolean;
  locked?: boolean;
  message?: string;
  multisig?: {
    valid: boolean;
    totalSigners: number;
    quorumMet: boolean;
    signers: Array<{
      role: string;
      signerName: string;
      signerNim: string;
      signedAt: string;
      valid: boolean;
    }>;
  };
  summary?: {
    chainValid: boolean;
    chains: Array<{ id: string; name: string; headHash: string; checked: number }>;
    checkedBlocks: number;
    revoteStats: { tokensVoted: number; tokensRevoted: number; supersededBallots: number; lockedTokens: number };
    totals: { dptTotal: number; voted: number; ballots: number; tokenUsed: number };
    plenoUnlockedAt: string | null;
  };
}

function VerifyContent() {
  const params = useSearchParams();
  const sig = params.get("sig") ?? "";
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [busy, setBusy] = useState(true);

  const verify = useCallback(async (signature: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/public/verify-ba?sig=${encodeURIComponent(signature)}`, { cache: "no-store" });
      setResult((await res.json()) as VerifyResult);
    } catch {
      setResult({ ok: false, valid: false, message: "Kesalahan jaringan — coba lagi." });
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (sig) void verify(sig);
    else setBusy(false);
  }, [sig, verify]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F1EBE0]">
      <header className="border-b border-[#D7CEC0] bg-[#F1EBE0]">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <ChroniclesBrandMark title="Verifikasi publik" subtitle="Keaslian Berita Acara C-KWE" />
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={APP_CONSTANTS.chroniclesUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-10 items-center rounded-[6px] border border-[#D7CEC0] bg-[#FBF7F0] px-3 text-[0.82rem] font-medium text-[#554E45] hover:border-[#1E1B18] hover:text-[#1E1B18]"
            >
              Parlemen Chronicles
            </a>
            <Link
              href={sig ? `/verifikasi?tab=ba&sig=${encodeURIComponent(sig)}` : "/verifikasi"}
              className="inline-flex min-h-10 items-center rounded-[6px] border border-[#1E1B18] bg-[#22301F] px-3 text-[0.82rem] font-semibold text-[#F6F1E6] hover:bg-[#1E1B18]"
            >
              Portal verifikasi
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
        {busy ? (
          <div className="flex flex-col items-center gap-3 py-20">
            <Loader2 className="h-8 w-8 animate-spin text-[#22301F]" />
            <p className="text-sm font-semibold text-[#554E45]">Memverifikasi tanda tangan dokumen…</p>
          </div>
        ) : !sig ? (
          <div className="tactile-card p-8 text-center">
            <ShieldCheck className="mx-auto h-12 w-12 text-[#22301F]" />
            <h1 className="mt-3 font-display text-2xl font-extrabold">Verifikasi Berita Acara</h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#554E45]">
              Halaman ini memeriksa keaslian dokumen Berita Acara Rekapitulasi Hasil Pemira melalui tanda tangan kriptografisnya.
              Pindai QR pada dokumen, atau tempel tanda tangan 64 karakter di bawah.
            </p>
            <ManualInput onSubmit={(s) => void verify(s)} />
          </div>
        ) : result ? (
          <div
            className={`tactile-card border-2 p-8 ${
              result.valid ? "border-[#22301F] bg-[#EDF3EE]" : result.locked ? "border-[#D7CEC0]" : "border-[#A8341F] bg-[#F9EAE7]"
            }`}
          >
            <div className="flex items-start gap-4">
              {result.valid ? (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[3px] border-[#22301F] bg-[#E1ECE4]">
                  <CheckCircle2 className="h-8 w-8 text-[#22301F]" />
                </div>
              ) : result.locked ? (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[3px] border-[#554E45] bg-[#EAE3D5]">
                  <Lock className="h-8 w-8 text-[#554E45]" />
                </div>
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[3px] border-[#A8341F] bg-[#F6E4E0]">
                  <XCircle className="h-8 w-8 text-[#A8341F]" />
                </div>
              )}
              <div className="flex-1">
                <h1 className={`font-display text-2xl font-extrabold tracking-[-0.02em] ${result.valid ? "text-[#2D6A4F]" : result.locked ? "text-[#554E45]" : "text-[#7C2420]"}`}>
                  {result.valid ? "DOKUMEN SAH — TANDA TANGAN COCOK" : result.locked ? "KOTAK SUARA MASIH TERKUNCI" : "DOKUMEN TIDAK SAH"}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#554E45]">{result.message}</p>

                {result.valid && result.summary && (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {[
                      ["Mode pemungutan", `100% Online — ${result.summary.chains.length} rantai prodi`],
                      ["Pleno dibuka", result.summary.plenoUnlockedAt ? new Date(result.summary.plenoUnlockedAt).toLocaleString("id-ID") : "-"],
                      ["Total DPT", String(result.summary.totals.dptTotal)],
                      ["Hadir memilih", String(result.summary.totals.voted)],
                      ["Balok tersegel", String(result.summary.totals.ballots)],
                      ["Integritas rantai", `${result.summary.chainValid ? "VALID" : "BROKEN"} (${result.summary.checkedBlocks} blok, ${result.summary.chains.filter((c) => true).length} rantai)`],
                      ["Re-vote (Estonia)", `${result.summary.revoteStats.tokensRevoted} token mengganti suara • ${result.summary.revoteStats.supersededBallots} blok usang tak dihitung`],
                    ].map(([k, v]) => (
                      <div key={k} className="rounded-[8px] border border-[#D7CEC0] bg-[#FBF7F0] px-4 py-2.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#554E45]">{k}</p>
                        <p className="font-mono-tabular text-[13px] font-extrabold text-[#1E1B18]">{v}</p>
                      </div>
                    ))}
                    {result.summary.chains.map((c) => (
                      <div key={c.id} className="rounded-[8px] border border-[#D7CEC0] bg-[#FBF7F0] px-4 py-2.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#554E45]">Rantai {c.id} — head SHA-256</p>
                        <p className="break-all font-mono text-[10.5px] text-[#1E1B18]">{c.headHash}</p>
                      </div>
                    ))}
                  </div>
                )}

                {result.valid && result.multisig && (
                  <div className="mt-5 rounded-[10px] border border-[#1E1B18] bg-[#FBF7F0] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-display text-sm font-extrabold text-[#1E1B18]">
                        Pengesahan Multi-Signature Ed25519
                      </p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-extrabold ${
                          result.multisig.quorumMet
                            ? "bg-[#E1ECE4] text-[#2D6A4F]"
                            : "bg-[#F5E9D3] text-[#6F440D]"
                        }`}
                      >
                        {result.multisig.quorumMet
                          ? `KUORUM SAH (${result.multisig.totalSigners} penandatangan)`
                          : `MENUNGGU KUORUM (${result.multisig.totalSigners} penandatangan)`}
                      </span>
                    </div>
                    {result.multisig.signers.length === 0 ? (
                      <p className="mt-2 text-xs text-[#554E45]">
                        Belum ada tanda tangan kolektif tambahan (menggunakan tanda tangan sistem Ed25519).
                      </p>
                    ) : (
                      <ul className="mt-2.5 space-y-1.5">
                        {result.multisig.signers.map((s) => (
                          <li
                            key={s.role}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] bg-[#F1EBE0] px-3 py-1.5 text-xs"
                          >
                            <span className="font-bold text-[#1E1B18]">
                              {s.signerName} <span className="font-mono text-[10.5px] text-[#554E45]">({s.role})</span>
                            </span>
                            <span className={`font-mono text-[10.5px] font-extrabold ${s.valid ? "text-[#2D6A4F]" : "text-[#7C2420]"}`}>
                              {s.valid ? "✓ ED25519 VALID" : "✗ TIDAK SAH"}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => void verify(sig)}
                  className="no-print mt-5 flex h-11 items-center gap-2 rounded-[10px] border border-[#1E1B18] bg-[#FBF7F0] px-5 text-[12.5px] font-extrabold transition-all"
                >
                  <ShieldCheck className="h-4 w-4" /> VERIFIKASI ULANG
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </main>

      <footer className="mt-auto border-t border-[#D7CEC0] bg-[#F1EBE0]">
        <div className="mx-auto max-w-3xl px-4 py-4">
          <p className="text-[11.5px] leading-relaxed text-[#554E45]">
            Verifikasi bekerja dengan menghitung ulang tanda tangan SHA-256 dari kondisi kotak suara digital saat ini dan membandingkannya
            dengan tanda tangan pada dokumen. Tanda tangan identik = dokumen sah & hasil belum berubah.
          </p>
        </div>
      </footer>
    </div>
  );
}

function ManualInput({ onSubmit }: { onSubmit: (sig: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <div className="mx-auto mt-5 flex max-w-md flex-col gap-2.5 sm:flex-row">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Tempel tanda tangan SHA-256…"
        className="h-12 flex-1 rounded-[8px] border border-[#1E1B18] bg-[#FBF7F0] px-4 font-mono text-[13px] focus:outline-none focus:ring-2 focus:ring-[#22301F]"
      />
      <button
        type="button"
        onClick={() => value.trim().length === 64 && onSubmit(value.trim())}
        disabled={value.trim().length !== 64}
        className="h-12 rounded-[8px] border border-[#1E1B18] bg-[#1E1B18] px-6 text-[13px] font-extrabold text-white disabled:opacity-40"
      >
        VERIFIKASI
      </button>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F1EBE0]">
          <Loader2 className="h-8 w-8 animate-spin text-[#22301F]" />
        </div>
      }
    >
      <VerifyContent />
    </Suspense>
  );
}
