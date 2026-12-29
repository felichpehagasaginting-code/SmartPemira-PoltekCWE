"use client";

// ============================================================
// DASHBOARD KOMISIONER KPUM — FR-01, FR-02, FR-03, FR-06.3, FR-07
// Bento Editorial: DPT import, manajemen kandidat, kontrol tahapan,
// Pleno Unlocking & Berita Acara Model C-KWE (Swiss Legal Document).
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { AlertCenter } from "@/components/pleno/alert-center";
import { CandidateFormDialog } from "@/components/kpum/candidate-form-dialog";
import { MultisigPanel } from "@/components/kpum/multisig-panel";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ErrorRetryCard, InfoTooltip, LiveSyncBadge } from "@/components/shared/ux-primitives";
import { textOn } from "@/lib/utils/contrast";
import { usePolling } from "@/hooks/use-polling";
import type { AdminOverviewResponse } from "@/lib/types";
import { toast } from "sonner";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Copy,
  Database,
  Download,
  Edit3,
  FileText,
  FileUp,
  Loader2,
  Lock,
  LockOpen,
  PauseCircle,
  PlayCircle,
  Plus,
  ScrollText,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from "lucide-react";

type TabKey = "dpt" | "kandidat" | "tahapan" | "berita";

/** QR asli (Rekomendasi #9): encode URL verifikasi publik dokumen */
function RealQr({ text, size = 132 }: { text: string; size?: number }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(text, { width: size * 2, margin: 1, color: { dark: "#141E19", light: "#FFFFFF" } })
      .then((url) => alive && setDataUrl(url))
      .catch(() => alive && setDataUrl(null));
    return () => {
      alive = false;
    };
  }, [text, size]);
  if (!dataUrl) {
    return <Loader2 className="h-8 w-8 animate-spin text-[#5A665F]" />;
  }
  return <img src={dataUrl} width={size} height={size} alt="QR verifikasi Berita Acara" className="rounded-[4px]" />;
}

interface BaDocument {
  electionName: string;
  plenoUnlockedAt: string | null;
  generatedAt: string;
  totals: { dptTotal: number; voted: number; absent: number; ballots: number; tokenUsed: number; turnoutPct: number };
  revoteStats: { tokensVoted: number; tokensRevoted: number; supersededBallots: number; lockedTokens: number };
  integrity: { allValid: boolean; chains: Array<{ tpsId: string; name: string; valid: boolean; checkedCount: number; headHash: string }>; totalChecked: number };
  chains: Array<{ id: string; name: string; location: string; headHash: string }>;
  signatories: { kpum: string; panwaslu: string };
  signature: string;
  algorithm: string;
}

export function KpumDashboard({ operatorRole }: { operatorRole?: string | null }) {
  const { data, error: overviewError, loading, refresh } = usePolling<AdminOverviewResponse>("/api/admin/overview", 6000);
  const [tab, setTab] = useState<TabKey>("tahapan");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [csv, setCsv] = useState("");
  const [importResult, setImportResult] = useState<string | null>(null);
  const [dptQuery, setDptQuery] = useState("");
  const [baDoc, setBaDoc] = useState<BaDocument | null>(null);
  const [baLoading, setBaLoading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [candidateDialogOpen, setCandidateDialogOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<AdminOverviewResponse["candidates"][number] | null>(null);
  const [deletingCandidateId, setDeletingCandidateId] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  // H4 + H5: AlertDialog konfirmasi aksi kritis (menggantikan window.confirm)
  const [plenoConfirmOpen, setPlenoConfirmOpen] = useState(false);
  const [plenoPhrase, setPlenoPhrase] = useState("");
  const [freezeConfirmOpen, setFreezeConfirmOpen] = useState(false);
  const [candidateToDelete, setCandidateToDelete] = useState<AdminOverviewResponse["candidates"][number] | null>(null);
  const csvFileRef = useRef<HTMLInputElement>(null);

  const plenoUnlocked = data?.settings.plenoUnlocked ?? false;

  useEffect(() => {
    if (data) setLastSyncedAt(Date.now());
  }, [data]);

  // H5: Pre-flight validasi CSV DPT sebelum dikirim ke server
  const csvPreview = useMemo(() => {
    const lines = csv
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.toLowerCase().startsWith("nim,"));
    let valid = 0;
    let invalid = 0;
    for (const line of lines) {
      const cols = line.split(",").map((c) => c.trim());
      if (cols.length >= 4 && cols[0] && cols[1] && cols[2] && /^\d{4}$/.test(cols[3])) {
        valid++;
      } else {
        invalid++;
      }
    }
    return { total: lines.length, valid, invalid };
  }, [csv]);

  // Muat dokumen Berita Acara saat tab dibuka / pleno berubah (Rekomendasi #9)
  useEffect(() => {
    if (tab !== "berita" || !plenoUnlocked) return;
    let alive = true;
    setBaLoading(true);
    fetch("/api/kpum/berita-acara", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => alive && j.ok && setBaDoc(j.document))
      .catch(() => {})
      .finally(() => alive && setBaLoading(false));
    return () => {
      alive = false;
    };
  }, [tab, plenoUnlocked]);

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }
  if (!data) {
    return (
      <ErrorRetryCard
        title="Dashboard KPUM Gagal Dimuat"
        message={overviewError ? `Kendala jaringan atau server (${overviewError}).` : "Data dashboard tidak tersedia saat ini."}
        onRetry={() => void refresh()}
        retrying={loading}
      />
    );
  }

  const doAction = async (action: "TOGGLE_FREEZE" | "TOGGLE_VOTING" | "UNLOCK_PLENO") => {
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(action === "UNLOCK_PLENO" ? "/api/tally/unlock" : "/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action === "UNLOCK_PLENO" ? {} : { action }),
      });
      const json = await res.json();
      setNotice({ ok: json.ok, text: json.message ?? "Aksi selesai." });
      refresh();
    } catch {
      setNotice({ ok: false, text: "Koneksi gagal." });
    } finally {
      setBusy(false);
    }
  };

  const doImport = async () => {
    setBusy(true);
    setImportResult(null);
    try {
      const res = await fetch("/api/admin/dpt-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv }),
      });
      const json = await res.json();
      if (json.ok) {
        setImportResult(`✅ ${json.added} ditambahkan, ${json.duplicates} duplikat ditolak, ${json.invalid} invalid. Total DPT: ${json.total}.`);
        setCsv("");
        refresh();
      } else {
        setImportResult(`❌ ${json.message}`);
      }
    } catch {
      setImportResult("❌ Koneksi gagal saat import.");
    } finally {
      setBusy(false);
    }
  };

  const { settings, stats, candidates, voters, chains } = data;
  const dptQ = dptQuery.trim().toLowerCase();
  const filteredVoters = dptQ
    ? voters.filter((v) => v.nim.toLowerCase().includes(dptQ) || v.name.toLowerCase().includes(dptQ))
    : voters;

  const executeDeleteCandidate = async (c: AdminOverviewResponse["candidates"][number]) => {
    setDeletingCandidateId(c.id);
    try {
      const res = await fetch(`/api/admin/candidates/${c.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Gagal menghapus kandidat");
      toast.success(json.message || "Kandidat berhasil dihapus.");
      refresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Gagal menghapus kandidat.");
    } finally {
      setDeletingCandidateId(null);
    }
  };

  const downloadCsvTemplate = () => {
    const sample = "NIM,Nama,ProdiID,Angkatan\n22111005,Ahmad Saputra,TPTP,2022\n22121033,Dewi Lestari,TPHP,2022\n";
    const blob = new Blob([sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template-dpt-pemira.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCsvFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCsv(reader.result);
        setImportResult(null);
        toast.success(`File "${file.name}" dimuat — periksa pratinjau sebelum impor.`);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const tabs: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
    { key: "tahapan", label: "Tahapan & Pleno", icon: <Lock className="h-4 w-4" /> },
    { key: "dpt", label: "Manajemen DPT", icon: <Database className="h-4 w-4" /> },
    { key: "kandidat", label: "Kandidat", icon: <Users className="h-4 w-4" /> },
    { key: "berita", label: "Berita Acara", icon: <FileText className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Rekomendasi #7 — pusat peringatan operasional KPUM */}
      <AlertCenter />
      {/* ---------- Bento Row: KPI ---------- */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#5A665F]">Ringkasan Operasional</p>
        <LiveSyncBadge mode="polling" lastUpdated={lastSyncedAt} onRefresh={() => void refresh()} refreshing={loading} />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total DPT", value: stats.dptTotal, cls: "text-[#141E19]" },
          { label: "Sudah Memilih", value: stats.sudah, cls: "text-[#1B7F4E]" },
          { label: "Token Digunakan", value: stats.tokenUsed, cls: "text-[#8A5200]" },
          { label: "Surat Suara Masuk", value: stats.ballots, cls: "text-[#0F766E]" },
        ].map((k) => (
          <div key={k.label} className="bento-card p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5A665F]">{k.label}</p>
            <p className={`mt-1 font-display text-4xl font-extrabold tabular-nums ${k.cls}`}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* ---------- Status strip ---------- */}
      <div className="bento-card flex flex-wrap items-center gap-2.5 p-4">
        <Badge variant="outline" className={`gap-1.5 border ${settings.emergencyFreeze ? "border-[#C94A2F] bg-[#FDE8E5] text-[#842029]" : settings.votingOpen ? "border-[#1B7F4E] bg-[#DCFCE7] text-[#0F5132]" : "border-[#D8D3C8] bg-[#EAE6DF] text-[#4A5851]"}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${settings.votingOpen && !settings.emergencyFreeze ? "bg-[#1B7F4E] live-dot" : "bg-current"}`} />
          {settings.emergencyFreeze ? "EMERGENCY FREEZE" : settings.votingOpen ? "PEMUNGUTAN AKTIF" : "PEMUNGUTAN DITUTUP"}
        </Badge>
        {settings.plenoUnlocked ? (
          <Badge variant="outline" className="gap-1.5 border-[#F2B705] bg-[#FEF5D6] text-[#8A5200]">
            <LockOpen className="h-3 w-3" /> PLENO TERBUKA
          </Badge>
        ) : (
          <Badge variant="outline" className="gap-1.5 border-[#141E19] bg-white text-[#141E19]">
            <Lock className="h-3 w-3" /> PLENO VAULT TERKUNCI
          </Badge>
        )}
        {chains && chains.length > 0 && (
          <span className="text-xs text-[#5A665F]">
            {chains.length} rantai online ({chains.map((c) => c.id).join(", ")}) • Total blok: <span className="font-mono-tabular">{stats.ballots}</span>
          </span>
        )}
      </div>

      {/* ---------- Tabs ---------- */}
      <div className="flex flex-wrap gap-2" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 rounded-[10px] border-2 px-4 py-2 text-[13px] font-bold transition-all ${
              tab === t.key
                ? "border-[#141E19] bg-[#141E19] text-white shadow-[3px_3px_0px_#1B7F4E]"
                : "border-[#D8D3C8] bg-white text-[#4A5851] hover:border-[#141E19]"
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className={`flex items-start gap-2 rounded-[10px] border-2 px-4 py-3 ${notice.ok ? "border-[#1B7F4E] bg-[#DCFCE7]" : "border-[#C94A2F] bg-[#FDE8E5]"}`} role="status">
          {notice.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5132]" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#842029]" />}
          <p className={`text-sm font-semibold ${notice.ok ? "text-[#0F5132]" : "text-[#842029]"}`}>{notice.text}</p>
        </div>
      )}

      {/* ================= TAB: TAHAPAN & PLENO ================= */}
      {tab === "tahapan" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="bento-card p-6">
            <h3 className="font-display text-lg font-bold">Kontrol Tahapan (FR-01)</h3>
            <p className="mt-1 text-[13px] text-[#4A5851]">
              Kelola waktu aktif tahapan pemilihan. Penutupan pemungutan otomatis mengunci penerbitan token di meja PPUR.
            </p>
            <div className="mt-5 space-y-3">
              <button
                type="button"
                disabled={busy || settings.plenoUnlocked}
                onClick={() => doAction("TOGGLE_VOTING")}
                className="flex h-13 w-full items-center justify-center gap-2 rounded-[10px] border-2 border-[#141E19] bg-white py-3.5 text-sm font-extrabold shadow-[4px_4px_0px_#141E19] transition-all enabled:hover:-translate-y-0.5 enabled:hover:shadow-[5px_5px_0px_#141E19] enabled:active:translate-y-0.5 enabled:active:shadow-none disabled:opacity-40"
              >
                {settings.votingOpen ? <PauseCircle className="h-5 w-5 text-[#C94A2F]" /> : <PlayCircle className="h-5 w-5 text-[#1B7F4E]" />}
                {settings.votingOpen ? "TUTUP PEMUNGUTAN SUARA" : "BUKA PEMUNGUTAN SUARA"}
              </button>

              <button
                type="button"
                disabled={busy || settings.plenoUnlocked}
                onClick={() => setFreezeConfirmOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-[10px] border-2 border-[#C94A2F] bg-[#FDE8E5] py-3.5 text-sm font-extrabold text-[#842029] shadow-[4px_4px_0px_#C94A2F] transition-all enabled:hover:-translate-y-0.5 enabled:active:translate-y-0.5 enabled:active:shadow-none disabled:opacity-40"
              >
                <ShieldAlert className="h-5 w-5" />
                {settings.emergencyFreeze ? "CABUT EMERGENCY FREEZE" : "AKTIFKAN EMERGENCY FREEZE (FR-01.2)"}
              </button>
            </div>
          </div>

          <div className="bento-card p-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold">
              Pleno Vault Unlocking (FR-06.3)
              <InfoTooltip
                label="Penjelasan Pleno Unlock"
                text="Membuka kotak suara secara permanen setelah pemungutan selesai agar hasil perolehan suara dapat dihitung dan dicetak ke Berita Acara."
              />
            </h3>
            <p className="mt-1 text-[13px] text-[#4A5851]">
              Hukum 5: endpoint tally mengembalikan <span className="font-mono-tabular">423 Locked</span> selama pemungutan.
              Pembukaan dilakukan serentak oleh Ketua KPUM disaksikan Panwaslu &amp; Saksi.
            </p>
            {settings.plenoUnlocked ? (
              <div className="mt-5 flex items-start gap-3 rounded-[10px] border-2 border-[#F2B705] bg-[#FEF5D6] p-4">
                <LockOpen className="mt-0.5 h-5 w-5 shrink-0 text-[#8A5200]" />
                <div>
                  <p className="text-sm font-extrabold text-[#8A5200]">Kotak suara telah dibuka</p>
                  <p className="mt-0.5 text-[12px] text-[#8A5200]">
                    {settings.plenoUnlockedAt ? `Dibuka pada ${new Date(settings.plenoUnlockedAt).toLocaleString("id-ID")}. ` : ""}
                    Hasil tampil di Monitor Panwaslu &amp; layar publik.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  disabled={busy || operatorRole !== "KPUM"}
                  onClick={() => {
                    setPlenoPhrase("");
                    setPlenoConfirmOpen(true);
                  }}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-[10px] border-2 border-[#141E19] bg-[#F2B705] py-4 text-sm font-extrabold tracking-wide text-[#141E19] shadow-[5px_5px_0px_#141E19] transition-all enabled:hover:-translate-y-0.5 enabled:hover:shadow-[6px_6px_0px_#141E19] enabled:active:translate-y-0.5 enabled:active:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <LockOpen className="h-5 w-5" />
                  BUKA KOTAK SUARA DIGITAL (PLENO UNLOCK)
                </button>
                {operatorRole && operatorRole !== "KPUM" && (
                  <p className="mt-2 rounded-[8px] border border-[#C94A2F] bg-[#FDE8E5] px-3 py-2 text-[12px] font-semibold text-[#842029]">
                    Sesi Anda {operatorRole} — Pleno Unlocking hanya kewenangan Ketua KPUM (FR-06.3). Login sebagai <span className="font-mono">kpum</span> untuk mengeksekusi.
                  </p>
                )}
              </>
            )}
            <p className="mt-3 text-[11px] leading-relaxed text-[#5A665F]">
              ⚠️ Aksi ini menutup pemungutan suara secara permanen dan mendekripsi distribusi suara untuk rekapitulasi sidang pleno.
            </p>
          </div>
        </div>
      )}

      {/* ================= TAB: DPT ================= */}
      {tab === "dpt" && (
        <div className="space-y-4">
          <div className="bento-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                <Plus className="h-5 w-5 text-[#1B7F4E]" /> Import DPT dari BAAK (FR-02.1)
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={csvFileRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleCsvFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => csvFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#141E19] bg-white px-3 py-1.5 text-xs font-bold text-[#141E19] hover:bg-[#EAE6DF]"
                >
                  <FileUp className="h-3.5 w-3.5" aria-hidden /> Upload File .csv
                </button>
                <button
                  type="button"
                  onClick={downloadCsvTemplate}
                  className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#D8D3C8] bg-[#F6F4EE] px-3 py-1.5 text-xs font-bold text-[#4A5851] hover:border-[#141E19] hover:text-[#141E19]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden /> Template CSV
                </button>
              </div>
            </div>
            <p className="mt-1 text-[13px] text-[#4A5851]">
              Tempel data CSV atau unggah file — format per baris: <span className="font-mono-tabular">NIM,Nama,ProdiID,Angkatan</span>. Kode prodi: TPTP, TPHP, MANLOG, BD, TRPL.
            </p>
            <Textarea
              value={csv}
              onChange={(e) => setCsv(e.target.value)}
              placeholder={"22111005,Ahmad Saputra,TPTP,2022\n22121033,Dewi Lestari,TPHP,2022"}
              className="mt-3 min-h-24 rounded-[10px] border-[#D8D3C8] font-mono-tabular text-[13px] focus-visible:ring-2 focus-visible:ring-[#1B7F4E]"
            />
            {csvPreview.total > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-3 rounded-[8px] border border-[#D8D3C8] bg-[#F6F4EE] px-3 py-2 text-xs">
                <span className="font-bold text-[#141E19]">Pratinjau CSV: {csvPreview.total} baris</span>
                <span className="font-bold text-[#0F5132]">✓ {csvPreview.valid} format valid</span>
                {csvPreview.invalid > 0 && (
                  <span className="font-bold text-[#842029]">⚠ {csvPreview.invalid} baris format tidak lengkap</span>
                )}
              </div>
            )}
            <button
              type="button"
              disabled={busy || !csv.trim()}
              onClick={doImport}
              className="mt-3 rounded-[10px] border-2 border-[#141E19] bg-[#1B7F4E] px-5 py-2.5 text-[13px] font-extrabold text-white shadow-[3px_3px_0px_#141E19] transition-all enabled:hover:-translate-y-0.5 enabled:active:translate-y-0.5 enabled:active:shadow-none disabled:opacity-40"
            >
              {busy ? "MENGIMPOR…" : "IMPORT & VALIDASI"}
            </button>
            {importResult && <p className="mt-3 rounded-[8px] bg-[#F6F4EE] px-3 py-2 text-[13px] font-semibold text-[#141E19]">{importResult}</p>}
          </div>

          <div className="bento-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8D3C8] px-5 py-4">
              <h3 className="font-display text-lg font-bold">DPT Terkunci — {stats.dptTotal} Pemilih (FR-02.4)</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setDptQuery((q) => q.trim());
                }}
                className="flex items-center gap-2"
              >
                <div className="relative">
                  <input
                    value={dptQuery}
                    onChange={(e) => setDptQuery(e.target.value)}
                    placeholder="Cari NIM/nama lalu Enter…"
                    aria-label="Cari DPT berdasarkan NIM atau nama"
                    className="h-10 w-64 rounded-[8px] border border-[#D8D3C8] bg-white px-3 pr-8 text-sm outline-none focus:border-[#1B7F4E]"
                  />
                  {dptQuery && (
                    <button
                      type="button"
                      onClick={() => setDptQuery("")}
                      aria-label="Bersihkan pencarian DPT"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#5A665F] hover:bg-[#EAE6DF] hover:text-[#141E19]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="h-10 rounded-[8px] border border-[#141E19] bg-[#141E19] px-3.5 text-xs font-bold text-white hover:bg-[#1B7F4E]"
                >
                  Cari
                </button>
              </form>
            </div>
            <div className="nice-scroll max-h-[440px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-[#EAE6DF] text-[11px] uppercase tracking-wider text-[#4A5851]">
                  <tr>
                    <th className="px-5 py-3 text-left font-bold">NIM</th>
                    <th className="px-5 py-3 text-left font-bold">Nama</th>
                    <th className="px-5 py-3 text-left font-bold">Prodi</th>
                    <th className="px-5 py-3 text-center font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D3C8]">
                  {filteredVoters.map((v) => (
                    <tr key={v.id} className="hover:bg-[#F6F4EE]">
                      <td className="px-5 py-2 font-mono-tabular text-[13px]">{v.nim}</td>
                      <td className="px-5 py-2 font-semibold">{v.name}</td>
                      <td className="px-5 py-2 text-[12px] text-[#4A5851]">{v.studyProgramId}</td>
                      <td className="px-5 py-2 text-center">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${v.status === "SUDAH_MEMILIH" ? "border-[#1B7F4E] bg-[#DCFCE7] text-[#0F5132]" : v.status === "DALAM_ANTREAN" ? "border-[#F2B705] bg-[#FEF5D6] text-[#8A5200]" : "border-[#D8D3C8] bg-[#EAE6DF] text-[#4A5851]"}`}>
                          {v.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB: KANDIDAT ================= */}
      {tab === "kandidat" && (
        <div className="space-y-5">
          {/* Action Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bento-card p-5">
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#141E19]">
                Manajemen Calon & Paslon Pemira
              </h3>
              <p className="text-xs text-[#4A5851]">
                Kelola penetapan nomor urut, profil, visi-misi, serta berkas foto potret resmi (BLOB Turso) per peran paslon.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingCandidate(null);
                setCandidateDialogOpen(true);
              }}
              className="flex items-center justify-center gap-1.5 rounded-[8px] border-2 border-[#141E19] bg-[#1B7F4E] hover:bg-[#14653D] px-4 py-2 font-display text-xs font-extrabold text-white shadow-[3px_3px_0px_#141E19] transition-all hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
            >
              <Plus className="h-4 w-4" /> Tambah Paslon Baru
            </button>
          </div>

          {(["PRESMA", "DPM", "HIMA"] as const).map((cat) => {
            const list = candidates.filter((c) => c.category === cat && !c.isEmptyBox);
            if (list.length === 0) return null;
            return (
              <div key={cat} className="bento-card p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold">
                    {cat === "PRESMA" ? "Presma & Wapresma (BEM)" : cat === "DPM" ? "Pimpinan DPM" : "Ketua Hima Prodi"}
                  </h3>
                  <span className="text-[11px] font-bold text-[#5A665F]">
                    {list.length} Paslon Terdaftar
                  </span>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {list.map((c) => {
                    const members = [
                      { role: cat === "DPM" ? "Ketua Umum" : cat === "PRESMA" ? "Presma" : "Ketua", name: c.presidentName, photo: c.photoLeaderUrl },
                      ...(c.viceName ? [{ role: cat === "DPM" ? "Ketua 1" : cat === "PRESMA" ? "Wapresma" : "Wakil", name: c.viceName, photo: c.photoViceUrl }] : []),
                      ...(c.secondViceName && cat === "DPM" ? [{ role: "Ketua 2", name: c.secondViceName, photo: c.photoSecondViceUrl }] : []),
                    ];

                    return (
                      <div key={c.id} className="flex flex-col justify-between rounded-[10px] border-2 border-[#141E19] bg-[#F6F4EE] p-4 shadow-[3px_3px_0px_#141E19]">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#141E19] font-display text-sm font-extrabold" style={{ background: textOn(c.photoAccent).surface, color: textOn(c.photoAccent).text }}>
                              {String(c.number).padStart(2, "0")}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {cat === "HIMA" && (
                                <span className="rounded-full border border-[#141E19] bg-white px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#141E19]">
                                  {c.studyProgramId}
                                </span>
                              )}
                              <span className="rounded-full border border-[#141E19]/30 bg-[#EAE6DF] px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-[#5A665F]">
                                {cat}
                              </span>
                            </div>
                          </div>

                          {/* Member Photos Row */}
                          <div className="mt-3 flex gap-2">
                            {members.map((m, idx) => (
                              <div key={idx} className="flex flex-1 flex-col items-center">
                                <div
                                  className="relative w-full overflow-hidden rounded-[6px] border border-[#141E19] shadow-[1px_1px_0px_#141E19]"
                                  style={{ aspectRatio: "3 / 4", background: textOn(c.photoAccent).surface }}
                                >
                                  {m.photo ? (
                                    <img
                                      src={m.photo}
                                      alt={`Foto ${m.name}`}
                                      className="h-full w-full object-cover object-top"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center font-display text-xs font-extrabold" style={{ color: textOn(c.photoAccent).text }}>
                                      {m.name.split(" ").slice(0, 2).map((w) => w[0] || "").join("").toUpperCase()}
                                    </div>
                                  )}
                                </div>
                                <span className="mt-1 text-center text-[9px] font-bold text-[#5A665F] line-clamp-1">
                                  {m.role}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Candidate Names */}
                          <div className="mt-2.5">
                            <p className="font-display text-sm font-extrabold leading-snug text-[#141E19]">{c.presidentName}</p>
                            {c.viceName && <p className="text-[12px] font-semibold text-[#4A5851]">& {c.viceName}</p>}
                            {c.secondViceName && <p className="text-[12px] font-semibold text-[#4A5851]">& {c.secondViceName}</p>}
                          </div>

                          <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-[#4A5851]">{c.vision}</p>
                        </div>

                        {/* Card Actions */}
                        <div className="mt-4 flex items-center gap-2 border-t border-[#D8D3C8] pt-3">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCandidate(c);
                              setCandidateDialogOpen(true);
                            }}
                            className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-[6px] border border-[#141E19] bg-white hover:bg-[#EAE6DF] py-1.5 text-[11px] font-extrabold text-[#141E19] shadow-[1px_1px_0px_#141E19]"
                          >
                            <Camera className="h-3 w-3" /> Kelola & Foto
                          </button>
                          <button
                            type="button"
                            disabled={deletingCandidateId === c.id}
                            onClick={() => setCandidateToDelete(c)}
                            title="Hapus Paslon"
                            aria-label={`Hapus paslon #${c.number} ${c.presidentName}`}
                            className="flex h-11 w-11 items-center justify-center rounded-[6px] border border-[#C94A2F] bg-white hover:bg-[#FCECE8] text-[#C94A2F] shadow-[1px_1px_0px_#C94A2F] transition-colors"
                          >
                            {deletingCandidateId === c.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          <p className="text-[12px] text-[#5A665F]">
            Nomor urut ditetapkan melalui sidang penetapan KPUM. Sistem otomatis menyediakan opsi SUARA KOSONG di akhir setiap surat suara (DPM, BEM, HIMA) — terhitung sebagai suara sah, tidak mungkin menjadi pemenang.
          </p>
        </div>
      )}

      {/* ================= TAB: BERITA ACARA ================= */}
      {tab === "berita" && (
        <div className="print-area bento-card p-8 md:p-10">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A665F]">
                Ikatan Keluarga Mahasiswa Politeknik Kelapa Sawit Citra Widya Edukasi
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.02em]">
                BERITA ACARA REKAPITULASI HASIL PEMIRA — MODEL C-KWE
              </h2>
              <p className="mt-1 text-[12px] text-[#4A5851]">
                Sesuai RUU Pemira Pasal 64 — Pemungutan Online ({chains.map((c) => c.id).join(", ")})
              </p>
            </div>

            {settings.plenoUnlocked ? (
              <p className="mt-6 rounded-[8px] border border-[#1B7F4E] bg-[#DCFCE7] px-4 py-2.5 text-center text-[13px] font-bold text-[#0F5132]">
                Dokumen sah — Pleno dibuka pada {settings.plenoUnlockedAt ? new Date(settings.plenoUnlockedAt).toLocaleString("id-ID") : "-"}
              </p>
            ) : (
              <p className="mt-6 flex items-center justify-center gap-2 rounded-[8px] border border-[#D8D3C8] bg-[#EAE6DF] px-4 py-2.5 text-center text-[13px] font-bold text-[#4A5851]">
                <Lock className="h-4 w-4" /> DRAF — dokumen final terbit setelah Pleno Unlocking
              </p>
            )}

            <table className="mt-6 w-full border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#EAE6DF] text-[11px] uppercase tracking-wider">
                  <th className="border border-[#D8D3C8] px-3 py-2 text-left">Komponen</th>
                  <th className="border border-[#D8D3C8] px-3 py-2 text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8D3C8]">
                {[
                  ["Total Daftar Pemilih Tetap (DPT)", stats.dptTotal],
                  ["Pemilih yang menggunakan hak pilih", stats.sudah],
                  ["Pemilih tidak hadir / absen", stats.dptTotal - stats.sudah],
                  ["Tingkat partisipasi", `${stats.dptTotal > 0 ? ((stats.sudah / stats.dptTotal) * 100).toFixed(2) : "0.00"} %`],
                  ["Total surat suara tercatat", stats.ballots],
                  ["Token digunakan & dihanguskan", stats.tokenUsed],
                ].map(([k, v]) => (
                  <tr key={String(k)}>
                    <td className="border border-[#D8D3C8] px-3 py-2">{k}</td>
                    <td className="border border-[#D8D3C8] px-3 py-2 text-right font-mono-tabular font-bold">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Panel tanda tangan + seal QR asli (Rekomendasi #9) */}
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5A665F]">Panel Status Tanda Tangan Digital</p>
                {baDoc && (
                  <>
                    <div className="flex items-center justify-between rounded-[8px] border border-[#1B7F4E] bg-[#F0FAF4] px-4 py-3">
                      <div>
                        <p className="text-[13px] font-bold">Ketua KPUM</p>
                        <p className="text-[11px] text-[#5A665F]">{baDoc.signatories.kpum}</p>
                      </div>
                      <span className="rounded-full border border-[#1B7F4E] bg-[#DCFCE7] px-2.5 py-1 text-[10px] font-bold text-[#0F5132]">TTD ELEKTRONIK ✓</span>
                    </div>
                    <div className="flex items-center justify-between rounded-[8px] border border-[#1B7F4E] bg-[#F0FAF4] px-4 py-3">
                      <div>
                        <p className="text-[13px] font-bold">Ketua Panwaslu</p>
                        <p className="text-[11px] text-[#5A665F]">{baDoc.signatories.panwaslu}</p>
                      </div>
                      <span className="rounded-full border border-[#1B7F4E] bg-[#DCFCE7] px-2.5 py-1 text-[10px] font-bold text-[#0F5132]">TTD ELEKTRONIK ✓</span>
                    </div>
                  </>
                )}
                {["Ketua PPUR TPS 01", "Saksi Paslon"].map((role) => (
                  <div key={role} className="flex items-center justify-between rounded-[8px] border border-[#D8D3C8] bg-white px-4 py-3">
                    <p className="text-[13px] font-bold">{role}</p>
                    <span className="rounded-full border border-[#D8D3C8] bg-[#EAE6DF] px-2.5 py-1 text-[10px] font-bold text-[#4A5851]">TERCATAT</span>
                  </div>
                ))}
                {baDoc && (
                  <div className="rounded-[8px] border border-[#141E19] bg-[#F6F4EE] px-4 py-3">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#5A665F]">Tanda Tangan SHA-256 ({baDoc.algorithm})</p>
                    <p className="mt-1 break-all font-mono text-[11px] leading-relaxed text-[#141E19]">{baDoc.signature}</p>
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center justify-center gap-3 rounded-[10px] border border-dashed border-[#D8D3C8] bg-[#F6F4EE] p-6">
                {baLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin text-[#5A665F]" />
                ) : baDoc ? (
                  <>
                    <div className="rounded-[8px] border-2 border-[#141E19] bg-white p-2 shadow-[3px_3px_0px_#141E19]">
                      <RealQr text={`${typeof window !== "undefined" ? window.location.origin : ""}/verify?sig=${baDoc.signature}`} />
                    </div>
                    <p className="text-center text-[11px] font-semibold text-[#4A5851]">
                      QR Verifikasi Publik — pindai untuk memeriksa keaslian dokumen
                      <br />
                      <span className="font-mono-tabular text-[10px] text-[#5A665F]">
                        {baDoc.integrity.chains.filter((c) => c.valid).length}/{baDoc.integrity.chains.length} rantai sah • {baDoc.integrity.totalChecked} blok ✓ • Re-vote: {baDoc.revoteStats.tokensRevoted} token
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(`${window.location.origin}/verify?sig=${baDoc.signature}`);
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2000);
                      }}
                      className="no-print flex h-9 items-center gap-1.5 rounded-full border-2 border-[#141E19] bg-white px-4 text-[11px] font-extrabold shadow-[2px_2px_0px_#141E19] transition-all hover:-translate-y-0.5"
                    >
                      {copiedLink ? <CheckCircle2 className="h-3.5 w-3.5 text-[#1B7F4E]" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedLink ? "TAUTAN TERSALIN" : "SALIN TAUTAN VERIFIKASI"}
                    </button>
                  </>
                ) : (
                  <p className="text-center text-[12px] text-[#5A665F]">Dokumen final & QR verifikasi terbit setelah Pleno Unlocking.</p>
                )}
              </div>
            </div>

            {plenoUnlocked && <MultisigPanel operatorRole={operatorRole} />}

            <button
              type="button"
              onClick={() => window.print()}
              className="no-print mx-auto mt-8 flex items-center gap-2 rounded-[10px] border-2 border-[#141E19] bg-white px-6 py-3 text-sm font-extrabold shadow-[4px_4px_0px_#141E19] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <ScrollText className="h-4 w-4" /> Ekspor / Cetak PDF Berita Acara
            </button>
          </div>
        </div>
      )}

      {/* Dialog Kelola Profil & Unggah Foto Paslon (BLOB) */}
      {candidateDialogOpen && (
        <CandidateFormDialog
          open={candidateDialogOpen}
          onOpenChange={setCandidateDialogOpen}
          candidate={editingCandidate}
          prodis={data?.prodis || []}
          onSuccess={() => {
            refresh();
          }}
        />
      )}

      {/* H4 + H5: Konfirmasi High-Friction untuk Pleno Unlock */}
      <AlertDialog open={plenoConfirmOpen} onOpenChange={setPlenoConfirmOpen}>
        <AlertDialogContent className="border-2 border-[#141E19] bg-[#F6F4EE] text-[#141E19] shadow-[6px_6px_0px_#141E19]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-lg font-extrabold">Buka Kotak Suara Digital (Pleno Unlock)?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-[#4A5851]">
              Aksi ini <strong>menutup pemungutan suara secara permanen</strong>, membuka hasil rekapitulasi, dan <strong>tidak dapat dibatalkan</strong>. Pastikan dilaksanakan resmi oleh Ketua KPUM disaksikan Panwaslu &amp; Saksi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="my-2">
            <label className="block text-xs font-bold uppercase tracking-wide text-[#4A5851]">
              Ketik <span className="font-mono text-[#141E19]">BUKA PLENO</span> untuk konfirmasi:
            </label>
            <input
              value={plenoPhrase}
              onChange={(e) => setPlenoPhrase(e.target.value)}
              placeholder="BUKA PLENO"
              className="mt-1.5 h-10 w-full rounded-[8px] border-2 border-[#141E19] bg-white px-3 font-mono text-sm font-bold uppercase"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-2 border-[#141E19] bg-white font-bold">Batal</AlertDialogCancel>
            <AlertDialogAction
              disabled={plenoPhrase.trim().toUpperCase() !== "BUKA PLENO"}
              onClick={() => {
                setPlenoConfirmOpen(false);
                void doAction("UNLOCK_PLENO");
              }}
              className="border-2 border-[#141E19] bg-[#F2B705] font-extrabold text-[#141E19] hover:bg-[#d9a404] disabled:opacity-40"
            >
              Konfirmasi Buka Pleno
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* H4 + H5: Konfirmasi Emergency Freeze */}
      <AlertDialog open={freezeConfirmOpen} onOpenChange={setFreezeConfirmOpen}>
        <AlertDialogContent className="border-2 border-[#141E19] bg-[#F6F4EE] text-[#141E19] shadow-[6px_6px_0px_#141E19]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-lg font-extrabold">
              {settings.emergencyFreeze ? "Cabut Emergency Freeze?" : "Aktifkan Emergency Freeze?"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-[#4A5851]">
              {settings.emergencyFreeze
                ? "Mencabut Emergency Freeze akan mengizinkan pemilih kembali masuk dan mengirim suara di bilik."
                : "Mengaktifkan Emergency Freeze akan menghentikan sementara seluruh aktivitas pemungutan suara di bilik pemilih."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-2 border-[#141E19] bg-white font-bold">Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setFreezeConfirmOpen(false);
                void doAction("TOGGLE_FREEZE");
              }}
              className="border-2 border-[#141E19] bg-[#C94A2F] font-extrabold text-white hover:bg-[#A93A25]"
            >
              {settings.emergencyFreeze ? "Ya, Cabut Freeze" : "Ya, Aktifkan Freeze"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* H4: Konfirmasi Hapus Kandidat */}
      <AlertDialog open={!!candidateToDelete} onOpenChange={(v) => !v && setCandidateToDelete(null)}>
        <AlertDialogContent className="border-2 border-[#141E19] bg-[#F6F4EE] text-[#141E19] shadow-[6px_6px_0px_#141E19]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-lg font-extrabold">Hapus Paslon?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-[#4A5851]">
              Paslon #{candidateToDelete?.number} <strong>{candidateToDelete?.presidentName}</strong> ({candidateToDelete?.category}) akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-2 border-[#141E19] bg-white font-bold">Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const target = candidateToDelete;
                setCandidateToDelete(null);
                if (target) void executeDeleteCandidate(target);
              }}
              className="border-2 border-[#141E19] bg-[#C94A2F] font-extrabold text-white hover:bg-[#A93A25]"
            >
              Ya, Hapus Paslon
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
