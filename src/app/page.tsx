"use client";

// ============================================================
// SHELL UTAMA SMART PEMIRA — LOGIN-FIRST + ROUTING RBAC (PRD Bab 3)
// Alur: / → Login page (gerbang tunggal) → login sukses →
// diarahkan ke terminal sesuai peran → navigasi hanya menampilkan
// modul yang diizinkan peran tersebut. Endpoint tetap divalidasi
// server-side (requireRole → 401/403) sebagai lapisan kedua.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import { ChangePasswordDialog } from "@/components/auth/change-password-dialog";
import { ElectionResetPanel } from "@/components/admin/election-reset-panel";
import { OperatorManager } from "@/components/admin/operator-manager";
import { KpumDashboard } from "@/components/kpum/kpum-dashboard";
import { LoginScreen, type DemoAccount } from "@/components/auth/login-screen";
import { ChroniclesBrandMark } from "@/components/botanical/ChroniclesBrandMark";
import { PanwasluMonitor } from "@/components/pleno/panwaslu-monitor";
import { PublicPortal } from "@/components/public-portal/public-portal";
import { PpurDesk } from "@/components/ppur/ppur-desk";
import { HelpGuideDialog, type HelpRole } from "@/components/shared/help-guide-dialog";
import { NetworkStatusPill } from "@/components/shared/ux-primitives";
import { APP_CONSTANTS } from "@/lib/constants/election";
import { useNetworkStatus } from "@/lib/hooks/use-network-status";
import { Ban, ExternalLink, HelpCircle, KeyRound, Landmark, LogOut, MonitorCheck, ScanBarcode, ShieldHalf, UserCog, X } from "lucide-react";

type ModuleKey = "public" | "ppur" | "kpum" | "panwaslu" | "operators";

interface SessionInfo {
  username: string;
  role: string;
  fullName: string;
  tpsId: string | null;
  mustChangePassword?: boolean;
}

// ---- Matriks RBAC (PRD Bab 3) ----
// Pemira 100% online: bilik suara berpindah ke halaman /pemilih (BYOD) —
// bukan lagi tab operator. Portal publik & token terbuka bagi semua sesi login.
const MODULE_ROLES: Partial<Record<ModuleKey, string[]>> = {
  ppur: ["PPUR", "ITPO"],
  kpum: ["KPUM", "ITPO"],
  panwaslu: ["PANWASLU", "SAKSI", "KPUM", "ITPO"],
  operators: ["ITPO"],
};

// Terminal awal (landing) setelah login, sesuai peran.
const ROLE_HOME: Record<string, ModuleKey> = {
  ITPO: "public",
  KPUM: "kpum",
  PPUR: "ppur",
  PANWASLU: "panwaslu",
  SAKSI: "panwaslu",
};

const SHOW_DEMO_ACCOUNTS =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const DEMO_ACCOUNTS: (DemoAccount & { landing: string })[] = SHOW_DEMO_ACCOUNTS
  ? [
      { username: "itpo", password: "itpo123", role: "ITPO", fullName: "Felich — Koordinator Tim ITPO", landing: "Portal Publik (semua modul)" },
      { username: "kpum", password: "kpum123", role: "KPUM", fullName: "Sri Wahyuni — Ketua KPUM", landing: "Dashboard KPUM" },
      { username: "ppur", password: "ppur123", role: "PPUR", fullName: "Bagas Setiawan — Petugas Pos Bantuan PPUR", landing: "Pos Bantuan PPUR" },
      { username: "panwaslu", password: "panwaslu123", role: "PANWASLU", fullName: "Richo Dwi Putra — Ketua Panwaslu", landing: "Monitor Panwaslu & Pleno" },
      { username: "saksi01", password: "saksi123", role: "SAKSI", fullName: "Rizky Fadhilah — Saksi Paslon BEM 01", landing: "Monitor Panwaslu (baca)" },
    ]
  : [];

const MODULES: Array<{ key: ModuleKey; label: string; short: string; icon: React.ReactNode }> = [
  { key: "public", label: "Portal Publik", short: "Publik", icon: <Landmark className="h-4 w-4" /> },
  { key: "ppur", label: "Pos Bantuan PPUR", short: "PPUR", icon: <ScanBarcode className="h-4 w-4" /> },
  { key: "kpum", label: "Dashboard KPUM", short: "KPUM", icon: <MonitorCheck className="h-4 w-4" /> },
  { key: "panwaslu", label: "Monitor Panwaslu & Pleno", short: "Panwaslu", icon: <ShieldHalf className="h-4 w-4" /> },
  { key: "operators", label: "Manajemen Operator", short: "Operator", icon: <UserCog className="h-4 w-4" /> },
];

export default function Home() {
  const [active, setActive] = useState<ModuleKey>("public");
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const { isOnline } = useNetworkStatus();
  const landedFor = useRef<string | null>(null); // agar auto-landing hanya sekali per login

  useEffect(() => {
    try {
      if (window.localStorage.getItem("pemira-public-banner-dismissed") === "1") {
        setBannerDismissed(true);
      }
    } catch {
      /* noop */
    }
  }, []);

  const dismissBanner = () => {
    setBannerDismissed(true);
    try {
      window.localStorage.setItem("pemira-public-banner-dismissed", "1");
    } catch {
      /* noop */
    }
  };

  const refreshSession = useCallback(async (directOperator?: SessionInfo) => {
    if (directOperator) {
      setSession(directOperator);
      setSessionLoaded(true);
      return;
    }
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const body = await res.json();
      setSession(body.authenticated ? (body.operator as SessionInfo) : null);
    } catch {
      setSession(null);
    } finally {
      setSessionLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  // ---- Routing RBAC: setelah login, arahkan ke terminal sesuai peran ----
  useEffect(() => {
    if (!session) {
      landedFor.current = null;
      return;
    }
    if (landedFor.current === session.username) return;
    landedFor.current = session.username;
    const allowed = (k: ModuleKey): boolean => {
      const req = MODULE_ROLES[k];
      return !req || req.includes(session.role);
    };
    const home = ROLE_HOME[session.role] ?? "public";
    setActive(allowed(home) ? home : "public");
    // Sandi sementara aktif → dialog wajib ganti sandi terbuka otomatis (Rekomendasi #2)
    if (session.mustChangePassword) setPwOpen(true);
  }, [session]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshSession();
    setActive("public");
  }

  // ============ BELUM LOGIN → LOGIN PAGE (GERBANG UTAMA) ============
  if (!sessionLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#22301F]">
        <div className="flex flex-col items-center gap-4">
          <ChroniclesBrandMark tone="field" size="lg" subtitle="Memuat sesi..." />
        </div>
      </div>
    );
  }

  if (!session) {
    return <LoginScreen accounts={DEMO_ACCOUNTS} onLogin={refreshSession} />;
  }

  // ============ SUDAH LOGIN → TERMINAL SESUAI PERAN ============
  const visibleModules = MODULES.filter((m) => {
    const req = MODULE_ROLES[m.key];
    return !req || req.includes(session.role);
  });
  const hasAccess = !MODULE_ROLES[active] || MODULE_ROLES[active]!.includes(session.role);

  const roleBadgeColor =
    session.role === "KPUM"
      ? "bg-[#245550]"
      : session.role === "PPUR"
        ? "bg-[#22301F]"
        : session.role === "PANWASLU"
          ? "bg-[#4A433C]"
          : session.role === "SAKSI"
            ? "bg-[#2E4A6B]"
            : "bg-[#A8341F]";

  return (
    <div className="flex min-h-screen flex-col bg-[#F1EBE0]">
      {/* ================= NAVBAR ================= */}
      <header className="sticky top-0 z-40 border-b border-[#D7CEC0] bg-[#F1EBE0]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3 md:px-6">
          {/* Brand */}
          <ChroniclesBrandMark size="sm" subtitle="Poltek CWE · IKM" />

          {/* Module tabs — hanya modul yang diizinkan peran */}
          <nav className="nice-scroll flex flex-1 items-center gap-2 overflow-x-auto" aria-label="Terminal modul sesuai kewenangan peran">
            {visibleModules.map((m) => {
              const isActive = m.key === active;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setActive(m.key)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative flex min-h-10 shrink-0 items-center gap-2 rounded-[6px] border px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                    isActive
                      ? "border-[#22301F] bg-[#22301F] text-[#F6F1E6]"
                      : "border-[#D7CEC0] bg-[#FBF7F0] text-[#554E45] hover:border-[#1E1B18] hover:text-[#1E1B18]"
                  }`}
                >
                  {m.icon}
                  <span className="hidden sm:inline">{m.label}</span>
                  <span className="sm:hidden">{m.short}</span>
                </button>
              );
            })}
          </nav>

          {/* Session badge */}
          <div className="flex items-center gap-2">
            <NetworkStatusPill isOnline={isOnline} />
            <div className="flex items-center gap-2 rounded-[6px] border border-[#D7CEC0] bg-[#FBF7F0] px-3 py-1.5">
              <span className={`flex h-6 w-6 items-center justify-center rounded-full font-display text-[10px] font-bold text-white ${roleBadgeColor}`} aria-hidden>
                {session.fullName.slice(0, 1).toUpperCase()}
              </span>
              <div className="leading-tight">
                <p className="text-[11.5px] font-semibold text-[#1E1B18]">{session.fullName.split(" — ")[0]}</p>
                <p className="font-mono text-[10px] font-semibold text-[#22301F]">{session.role}{session.tpsId ? ` · ${session.tpsId}` : ""}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              title="Buka panduan penggunaan sesuai peran Anda"
              aria-label="Bantuan"
              className="flex min-h-10 items-center gap-1.5 rounded-[6px] border border-[#D7CEC0] bg-[#F5E9D3] px-3 text-[12px] font-semibold text-[#1E1B18] transition-colors hover:border-[#1E1B18]"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden sm:inline">Bantuan</span>
            </button>
            <button
              type="button"
              onClick={() => setPwOpen(true)}
              title="Ganti password akun ini"
              aria-label="Ganti password"
              className="flex min-h-10 items-center gap-1.5 rounded-[6px] border border-[#D7CEC0] bg-[#FBF7F0] px-3 text-[12px] font-semibold transition-colors hover:border-[#1E1B18]"
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden sm:inline">Sandi</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="flex min-h-10 items-center gap-1.5 rounded-[6px] border border-[#1E1B18] bg-[#FBF7F0] px-3 text-[12px] font-semibold transition-colors hover:bg-[#1E1B18] hover:text-[#F1EBE0]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden />
              Keluar
            </button>
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 md:px-6 md:py-8">
        {active === "public" && (
          <>
            {!bannerDismissed && (
              <div className="mb-6 flex items-start gap-2.5 rounded-[10px] border border-[#D7CEC0] bg-[#FBF7F0] px-4 py-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C9922A] text-[11px] font-extrabold text-[#1E1B18]">i</span>
                <p className="flex-1 text-[13px] leading-relaxed text-[#554E45]">
                  Anda masuk sebagai <strong className="text-[#1E1B18]">{session.role}</strong> — navigasi di atas menampilkan terminal sesuai kewenangan Anda.
                  Pemira dilaksanakan <strong className="text-[#1E1B18]">100% online</strong>: mahasiswa memilih dari perangkat sendiri di <strong className="text-[#1E1B18]">/pemilih</strong> menggunakan token dari Pos Bantuan PPUR.
                </p>
                <button
                  type="button"
                  onClick={dismissBanner}
                  aria-label="Tutup informasi ini"
                  title="Tutup banner"
                  className="shrink-0 rounded-full p-1 text-[#554E45] transition-colors hover:bg-[#EAE3D5] hover:text-[#1E1B18]"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>
            )}
            <PublicPortal />
          </>
        )}

        {active === "ppur" &&
          (hasAccess ? (
            <>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-extrabold tracking-[-0.02em]">Pos Bantuan PPUR</h1>
                  <p className="mt-1 text-sm text-[#554E45]">
                    Verifikasi identitas mahasiswa (KTM/KRS) via NIM, terbitkan token + QR, dan tangani kasus khusus (cabut token / pulihkan hak pilih).
                  </p>
                </div>
                <span className="rounded-full border border-[#1E1B18] bg-[#E4ECE6] px-3 py-1 font-mono text-[11px] font-bold text-[#2D6A4F]">
                  SESI AKTIF: {session.fullName.split(" — ")[0]} ({session.role})
                </span>
              </div>
              <PpurDesk />
            </>
          ) : (
            <AccessDenied role={session.role} />
          ))}

        {active === "kpum" &&
          (hasAccess ? (
            <>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-extrabold tracking-[-0.02em]">Dashboard Komisioner KPUM</h1>
                  <p className="mt-1 text-sm text-[#554E45]">
                    Manajemen DPT &amp; kandidat, kontrol tahapan, Pleno Unlocking, dan Berita Acara Model C-KWE.
                  </p>
                </div>
                <span className="rounded-full border border-[#1E1B18] bg-[#E4ECE6] px-3 py-1 font-mono text-[11px] font-bold text-[#2D6A4F]">
                  SESI AKTIF: {session.fullName.split(" — ")[0]} ({session.role})
                  {session.role !== "KPUM" && " • Pleno Unlock: khusus KPUM"}
                </span>
              </div>
              <KpumDashboard operatorRole={session.role} />
            </>
          ) : (
            <AccessDenied role={session.role} />
          ))}

        {active === "panwaslu" &&
          (hasAccess ? (
            <PanwasluMonitor operatorRole={session.role} />
          ) : (
            <AccessDenied role={session.role} />
          ))}

        {active === "operators" &&
          (hasAccess ? (
            <div className="space-y-6">
              <OperatorManager currentUsername={session.username} />
              <ElectionResetPanel onSessionInvalidated={refreshSession} />
            </div>
          ) : (
            <AccessDenied role={session.role} />
          ))}
      </main>

      {/* ================= FOOTER (sticky) ================= */}
      <footer className="mt-auto border-t border-[#D7CEC0] bg-[#F1EBE0]">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-6">
          <p className="text-[12px] font-semibold text-[#554E45]">
            {APP_CONSTANTS.appName} — {APP_CONSTANTS.institute} • {APP_CONSTANTS.legalBasis}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={APP_CONSTANTS.chroniclesUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-[12px] font-semibold text-[#554E45] underline decoration-dotted underline-offset-4 transition-colors hover:text-[#1E1B18]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              Portal Parlemen Chronicles
            </a>
            <a
              href="/pemilih"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-[12px] font-semibold text-[#554E45] underline decoration-dotted underline-offset-4 transition-colors hover:text-[#1E1B18]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              Bilik suara mahasiswa
            </a>
            <p className="flex items-center gap-2 text-[12px] text-[#554E45]">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#22301F]" />
              Zero-Knowledge · 100% online · Re-vote Estonia
            </p>
          </div>
        </div>
      </footer>

      {/* Dialog ganti password (semua peran, butuh sesi aktif; mode wajib saat sandi sementara) */}
      <ChangePasswordDialog
        open={pwOpen}
        onOpenChange={setPwOpen}
        fullName={session.fullName}
        role={session.role}
        mustChange={!!session.mustChangePassword}
        onPasswordChanged={refreshSession}
      />
      <HelpGuideDialog
        open={helpOpen}
        onOpenChange={setHelpOpen}
        role={(active === "public" ? "PUBLIC" : session.role) as HelpRole}
      />
    </div>
  );
}

// Kartu akses ditolak (lapisan UI; server tetap menolak 403 di API)
function AccessDenied({ role }: { role: string }) {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#1E1B18] bg-[#F6E4E0] text-[#A8341F]">
        <Ban className="h-7 w-7" aria-hidden />
      </div>
      <h2 className="mt-4 font-display text-xl font-extrabold text-[#1E1B18]">Akses Ditolak (403)</h2>
      <p className="mt-2 text-sm leading-relaxed text-[#554E45]">
        Peran <span className="font-mono font-bold">{role}</span> tidak memiliki kewenangan pada modul ini sesuai pembagian tugas resmi penyelenggara Pemira.
        Silakan keluar dan login dengan akun petugas yang berwenang.
      </p>
    </div>
  );
}
