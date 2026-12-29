"use client";

// ============================================================
// UX PRIMITIVES — Komponen Reusable Penerapan 10 Heuristik Nielsen
//  - LiveSyncBadge (H1: Visibility of System Status)
//  - CopyableHash  (H8: Aesthetic & Minimalist Design + H7: Efficiency)
//  - ErrorRetryCard (H9: Help Users Recognize, Diagnose, and Recover)
//  - InfoTooltip   (H10: Help and Documentation)
// ============================================================
import { useEffect, useState } from "react";
import { AlertTriangle, Check, Copy, HelpCircle, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** H1: Indikator sinkronisasi real-time/polling dengan tombol refresh manual */
export function LiveSyncBadge({
  mode = "polling",
  lastUpdated,
  onRefresh,
  refreshing = false,
  className = "",
}: {
  mode?: "sse" | "polling" | "offline";
  lastUpdated?: Date | number | null;
  onRefresh?: () => void;
  refreshing?: boolean;
  className?: string;
}) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  void tick;
  const elapsedSec = lastUpdated
    ? Math.max(0, Math.floor((Date.now() - (typeof lastUpdated === "number" ? lastUpdated : lastUpdated.getTime())) / 1000))
    : null;

  const label =
    mode === "offline"
      ? "Offline"
      : mode === "sse"
        ? "Live SSE"
        : elapsedSec === null
          ? "Sinkron"
          : elapsedSec < 5
            ? "Baru saja"
            : `${elapsedSec} dtk lalu`;

  const dotCls =
    mode === "offline"
      ? "bg-[#C94A2F]"
      : mode === "sse"
        ? "bg-[#1B7F4E] animate-pulse"
        : "bg-[#0F766E]";

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border border-[#D8D3C8] bg-white px-3 py-1 text-[11px] font-bold text-[#4A5851] ${className}`}
      aria-live="polite"
    >
      {mode === "offline" ? (
        <WifiOff className="h-3.5 w-3.5 text-[#C94A2F]" aria-hidden />
      ) : (
        <span className={`inline-block h-2 w-2 rounded-full ${dotCls}`} aria-hidden />
      )}
      <span>{label}</span>
      {onRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing || mode === "offline"}
          title="Muat ulang data sekarang"
          aria-label="Muat ulang data"
          className="relative ml-0.5 inline-flex min-h-6 items-center gap-1 rounded-full border border-[#D8D3C8] bg-[#F6F4EE] px-2 py-0.5 text-[10px] font-extrabold text-[#141E19] transition-colors after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-[''] hover:border-[#141E19] hover:bg-[#EAE6DF] disabled:opacity-50"
        >
          <RefreshCw className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`} aria-hidden />
          <span className="hidden sm:inline">Segarkan</span>
        </button>
      )}
    </div>
  );
}

/** H8 + H7: Hash panjang diringkas agar tampilan bersih, dengan tombol salin 1-klik */
export function CopyableHash({
  hash,
  prefixLen = 10,
  suffixLen = 8,
  emptyText = "(genesis — belum ada suara)",
  className = "",
}: {
  hash?: string | null;
  prefixLen?: number;
  suffixLen?: number;
  emptyText?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  if (!hash) {
    return <span className={`font-mono text-[11px] italic text-[#5A665F] ${className}`}>{emptyText}</span>;
  }

  const short =
    hash.length > prefixLen + suffixLen + 3
      ? `${hash.slice(0, prefixLen)}…${hash.slice(-suffixLen)}`
      : hash;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(hash);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard tidak tersedia */
    }
  };

  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-[11px] ${className}`}>
      <code className="rounded bg-[#EAE6DF] px-1.5 py-0.5 font-bold text-[#141E19]" title={hash}>
        {short}
      </code>
      <button
        type="button"
        onClick={copy}
        title="Salin hash lengkap"
        aria-label="Salin hash lengkap"
        className="relative inline-flex h-6 w-6 items-center justify-center rounded border border-[#D8D3C8] bg-white text-[#4A5851] transition-colors after:absolute after:-inset-2.5 after:content-[''] hover:border-[#141E19] hover:text-[#141E19] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B7F4E]"
      >
        {copied ? <Check className="h-3 w-3 text-[#1B7F4E]" /> : <Copy className="h-3 w-3" />}
      </button>
    </span>
  );
}

/** H9: Kartu error terstruktur dengan diagnosis & tombol pemulihan (Coba Lagi) */
export function ErrorRetryCard({
  title = "Gagal Memuat Data",
  message = "Terjadi kendala saat mengambil data dari server. Periksa koneksi jaringan Anda lalu coba lagi.",
  onRetry,
  retrying = false,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retrying?: boolean;
}) {
  return (
    <div
      role="alert"
      className="bento-card flex flex-col items-start justify-between gap-4 border-2 border-[#C94A2F] bg-[#FDE8E5]/60 p-5 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border-2 border-[#141E19] bg-[#C94A2F] text-white">
          <AlertTriangle className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <p className="font-display text-base font-extrabold text-[#141E19]">{title}</p>
          <p className="mt-0.5 text-sm leading-relaxed text-[#4A5851]">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border-2 border-[#141E19] bg-white px-4 py-2 text-xs font-extrabold text-[#141E19] shadow-[2px_2px_0px_#141E19] transition-all hover:-translate-y-0.5 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`} aria-hidden />
          {retrying ? "Memuat ulang…" : "Coba Lagi"}
        </button>
      )}
    </div>
  );
}

/** H10: Tooltip penjelas ringkas untuk istilah/kontrol kritis */
export function InfoTooltip({
  text,
  label = "Informasi",
  className = "",
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          className={`relative inline-flex h-4 w-4 items-center justify-center rounded-full text-[#5A665F] transition-colors after:absolute after:-inset-3.5 after:content-[''] hover:text-[#141E19] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B7F4E] ${className}`}
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-[260px] border border-[#141E19] bg-[#141E19] px-3 py-2 text-[11.5px] leading-relaxed text-[#F4F1EA]">
        {text}
      </TooltipContent>
    </Tooltip>
  );
}

/** H1: Pill indikator status jaringan global */
export function NetworkStatusPill({ isOnline }: { isOnline: boolean }) {
  return (
    <span
      title={isOnline ? "Perangkat terhubung ke server Smart Pemira" : "Koneksi terputus — beberapa aksi membutuhkan jaringan"}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-extrabold tracking-wide ${
        isOnline
          ? "border-[#1B7F4E]/40 bg-[#E6F4EC] text-[#0F5132]"
          : "border-[#C94A2F] bg-[#FDE8E5] text-[#842029]"
      }`}
    >
      {isOnline ? <Wifi className="h-3 w-3" aria-hidden /> : <WifiOff className="h-3 w-3" aria-hidden />}
      <span className="hidden md:inline">{isOnline ? "TERHUBUNG" : "OFFLINE"}</span>
    </span>
  );
}
