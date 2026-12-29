"use client";

// ============================================================
// LOGIN SCREEN — GERBANG UTAMA SMART PEMIRA (Login-First RBAC)
// Layar penuh: identitas sistem + form otentikasi petugas.
// Setelah login sukses, pengguna diarahkan ke terminal sesuai peran
// (matriks RBAC PRD Bab 3). Ditegakkan server-side via requireRole.
// ============================================================
import { useState } from "react";
import { ArrowRight, ExternalLink, Eye, EyeOff, Fingerprint, KeyRound, Landmark, LogIn, MonitorCheck, ScanBarcode, ShieldCheck, ShieldHalf, Vote } from "lucide-react";
import { ChroniclesBrandMark } from "@/components/botanical/ChroniclesBrandMark";
import { APP_CONSTANTS } from "@/lib/constants/election";

export interface DemoAccount {
  username: string;
  password: string;
  role: string;
  fullName: string;
  landing: string;
}

const ROLE_BADGE: Record<string, string> = {
  ITPO: "bg-[#A8341F]",
  KPUM: "bg-[#245550]",
  PPUR: "bg-[#22301F]",
  PANWASLU: "bg-[#4A433C]",
  SAKSI: "bg-[#2E4A6B]",
};

const TERMINALS = [
  { icon: <Landmark className="h-3.5 w-3.5" />, label: "Portal Informasi Publik", access: "Semua pengguna" },
  { icon: <ScanBarcode className="h-3.5 w-3.5" />, label: "Meja Registrasi PPUR", access: "PPUR • ITPO" },
  { icon: <Vote className="h-3.5 w-3.5" />, label: "Portal Pemilih Online (/pemilih)", access: "Token pemilih", href: "/pemilih" },
  { icon: <MonitorCheck className="h-3.5 w-3.5" />, label: "Dashboard KPUM", access: "KPUM • ITPO" },
  { icon: <ShieldHalf className="h-3.5 w-3.5" />, label: "Monitor Panwaslu & Pleno", access: "PANWASLU • SAKSI • KPUM • ITPO" },
] as Array<{ icon: React.ReactNode; label: string; access: string; href?: string }>;

export function LoginScreen({ accounts, onLogin }: { accounts: DemoAccount[]; onLogin: (operator?: { username: string; role: string; fullName: string; tpsId: string | null; mustChangePassword?: boolean }) => Promise<void> }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [totpCode, setTotpCode] = useState("");
  const [needs2fa, setNeeds2fa] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successName, setSuccessName] = useState<string | null>(null);

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!username.trim() || !password) {
      setError("Username dan password wajib diisi.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password, totpCode: totpCode.trim() }),
      });
      const body = await res.json();
      if (!res.ok || !body.ok) {
        if (body.needs2fa) setNeeds2fa(true);
        setError(body.message ?? "Login gagal.");
        return;
      }
      setSuccessName(body.operator?.fullName ?? username);
      await onLogin(body.operator);
    } catch {
      setError("Kesalahan jaringan — coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F1EBE0] lg:grid-cols-[1.05fr_1fr]">
      {/* ============ PANEL BRAND (kiri, Field Chronicles) ============ */}
      <aside className="relative flex flex-col justify-between overflow-hidden bg-[#22301F] px-6 py-8 text-[#F6F1E6] md:px-10 lg:py-10">
        {/* ornamen botanikal */}
        <svg className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] opacity-[0.07]" viewBox="0 0 200 200" fill="none" aria-hidden>
          <circle cx="100" cy="100" r="86" stroke="#F6F1E6" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="60" stroke="#F6F1E6" strokeWidth="1" />
          <circle cx="100" cy="100" r="34" stroke="#B4C99E" strokeWidth="1.5" />
          <path d="M100 14v172M14 100h172M39 39l122 122M161 39 39 161" stroke="#F6F1E6" strokeWidth="0.75" />
        </svg>
        <svg className="pointer-events-none absolute -bottom-28 -left-20 h-[380px] w-[380px] opacity-[0.06]" viewBox="0 0 200 200" fill="none" aria-hidden>
          <path d="M100 10c30 40 60 60 60 95a60 60 0 1 1-120 0c0-35 30-55 60-95Z" stroke="#B4C99E" strokeWidth="1.5" />
          <path d="M100 40v130M100 90c-14-8-26-8-38-4M100 120c14-8 26-8 38-4" stroke="#B4C99E" strokeWidth="1" />
        </svg>

        {/* Brand */}
        <div className="relative">
          <ChroniclesBrandMark tone="field" size="lg" subtitle="Poltek CWE · E-Voting IKM" />

          <h1 className="mt-10 max-w-[520px] font-display text-4xl font-bold leading-[1.04] tracking-[-0.03em] md:text-[52px]">
            Pemilihan raya mahasiswa yang terbuka dan bisa dicek.
          </h1>
          <p className="mt-5 max-w-[480px] text-[15px] leading-relaxed text-[#D5CFC2]">
            Satu pintu untuk lima terminal penyelenggara. Masuk dengan akun petugas untuk langsung
            menuju ruang kerja sesuai peranmu.
          </p>
          <a
            href={APP_CONSTANTS.chroniclesUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex min-h-11 items-center gap-1.5 border-b border-[#D5CFC2]/70 text-[0.9rem] font-medium text-[#F6F1E6] transition-colors hover:border-[#F6F1E6]"
          >
            Kembali ke portal Parlemen Chronicles
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          </a>
        </div>

        {/* Daftar terminal */}
        <div className="relative mt-10 lg:mt-0">
          <p className="mb-3 flex items-center gap-2 text-[0.8rem] font-medium text-[#D5CFC2]">
            <Fingerprint className="h-3.5 w-3.5" aria-hidden /> Peta terminal dan kewenangan
          </p>
          <ul className="space-y-2">
            {TERMINALS.map((t) => {
              const row = (
                <>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#4A5D3B] bg-[#1B2618] text-[#B4C99E]">{t.icon}</span>
                  <span className="flex-1 text-[13px] font-bold">{t.label}</span>
                  <span className="hidden font-mono text-[10px] font-bold tracking-wide text-[#C3C0B4] sm:inline">{t.access}</span>
                  {t.href && (
                    <span className="flex items-center gap-0.5 rounded-full border border-[#B4C99E] bg-[#1B2618] px-2 py-0.5 font-mono text-[9.5px] font-extrabold tracking-wide text-[#B4C99E]">
                      BUKA <ArrowRight className="h-3 w-3" aria-hidden />
                    </span>
                  )}
                </>
              );
              const rowCls = "flex items-center gap-3 rounded-[10px] border px-3.5 py-2.5";
              return (
                <li key={t.label}>
                  {t.href ? (
                    <a
                      href={t.href}
                      target="_blank"
                      rel="noreferrer"
                      title="Buka Portal Pemilih di tab baru — tanpa login akun"
                      className={`${rowCls} border-[#344730] bg-[#172115]/80 transition-colors hover:border-[#B4C99E] hover:bg-[#1B2618]`}
                    >
                      {row}
                    </a>
                  ) : (
                    <div className={`${rowCls} border-[#344730] bg-[#172115]/80`}>{row}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Footer keamanan */}
        <div className="relative mt-10 flex flex-wrap items-center gap-2 lg:mt-0">
          {[
           "RBAC 5 Peran",
           "Zero-Knowledge Ballot",
           "Sesi HMAC-SHA256",
           "Password scrypt",
          ].map((chip) => (
            <span key={chip} className="rounded-full border border-[#4A5D3B] bg-[#1B2618] px-3 py-1 text-[11px] font-bold tracking-wide text-[#D5CFC2]">
              {chip}
            </span>
          ))}
        </div>
      </aside>

      {/* ============ PANEL FORM (kanan, oat milk) ============ */}
      <main className="flex items-center justify-center px-4 py-10 md:px-8">
        <div className="w-full max-w-[520px]">
          {/* Kartu login */}
          <form
            onSubmit={submit}
            className="rounded-[16px] border border-[#1E1B18] bg-[#FBF7F0] p-6 md:p-8"
            aria-label="Login petugas Smart Pemira"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#1E1B18] bg-[#C9922A]">
                <KeyRound className="h-5 w-5 text-[#1E1B18]" aria-hidden />
              </div>
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-[-0.02em] text-[#1E1B18]">Masuk Sistem</h2>
                <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#554E45]">Otentikasi Petugas / Operator</p>
              </div>
            </div>

            <div className="mt-5 space-y-3.5">
              <label className="block">
                <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#554E45]">Username Petugas</span>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  autoFocus
                  className="mt-1 h-12 w-full rounded-[8px] border border-[#1E1B18] bg-[#FBF7F0] px-3 font-mono text-[15px] text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#22301F]"
                  placeholder="mis. kpum"
                />
              </label>
              <label className="block">
                <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#554E45]">Password</span>
                <div className="relative mt-1">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    className="h-12 w-full rounded-[8px] border border-[#1E1B18] bg-[#FBF7F0] px-3 pr-11 font-mono text-[15px] text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#22301F]"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                    className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded text-[#554E45] hover:text-[#1E1B18]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
                  </button>
                </div>
              </label>
              <label className={`block ${needs2fa ? "rounded-[8px] border-2 border-[#C9922A] bg-[#F5E9D3] p-2.5" : ""}`}>
                <span className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-[#554E45]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#22301F]" aria-hidden />
                  Kode 2FA {needs2fa ? <span className="text-[#6F440D]">— WAJIB untuk akun ini</span> : <span className="font-medium normal-case text-[#554E45]">(jika 2FA aktif)</span>}
                </span>
                <input
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/[^\dA-Za-z-]/g, ""))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={10}
                  className={`mt-1 h-12 w-full rounded-[8px] border-2 bg-[#FBF7F0] px-3 font-mono text-[15px] tracking-[0.35em] text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#22301F] ${needs2fa ? "border-[#6F440D]" : "border-[#1E1B18]"}`}
                  placeholder="• • • • • •"
                />
              </label>
            </div>

            {error && (
              <div role="alert" className="mt-4 rounded-[8px] border border-[#A8341F] bg-[#F6E4E0] px-3 py-2.5 text-[13px] text-[#7C2420]">
                <p className="font-semibold">{error}</p>
                <p className="mt-1 text-[11.5px] text-[#7C2420]/85">
                  Lupa kata sandi? Hubungi Koordinator ITPO untuk penerbitan sandi sementara.
                </p>
              </div>
            )}
            {successName && !error && (
              <p role="status" className="mt-4 rounded-[8px] border border-[#22301F] bg-[#E4ECE6] px-3 py-2.5 text-[13px] font-semibold text-[#2D6A4F]">
                Selamat datang, {successName.split(" — ")[0]} — membuka terminal Anda...
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="mt-5 flex h-[56px] w-full items-center justify-center gap-2 rounded-[10px] border border-[#1E1B18] bg-[#22301F] text-[15px] font-extrabold tracking-wide text-white transition-all hover:-translate-x-0.5 active:translate-x-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogIn className="h-5 w-5" aria-hidden />
              {busy ? "MEMVERIFIKASI..." : "MASUK KE SISTEM"}
            </button>

            <p className="mt-3.5 flex items-start gap-2 text-[11.5px] leading-relaxed text-[#554E45]">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22301F]" aria-hidden />
              Sesi berlaku 8 jam (shift petugas) • cookie httpOnly bertanda tangan HMAC • seluruh endpoint modul divalidasi ulang server-side (401/403) sesuai matriks RBAC.
            </p>
          </form>

          {/* ===== KARTU PINTU PEMILIH — pemilih TIDAK login akun, masuk via token ===== */}
          <div className="mt-5 rounded-[14px] border border-[#1E1B18] bg-[#E4ECE6] p-5">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-[#1E1B18] bg-[#22301F]">
                <Vote className="h-6 w-6 text-white" aria-hidden />
              </div>
              <div className="min-w-[200px] flex-1">
                <h3 className="font-display text-[16px] font-extrabold tracking-[-0.01em] text-[#1E1B18]">Anda mahasiswa / pemilih?</h3>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#3D4A43]">
                  Pemilih <strong className="text-[#1E1B18]">tidak perlu akun</strong> — masuk bilik suara pakai <strong className="text-[#1E1B18]">token 6 karakter</strong> dari slip QR pos bantuan PPUR, langsung dari HP Anda.
                </p>
              </div>
              <a
                href="/pemilih"
                target="_blank"
                rel="noreferrer"
                className="flex h-12 shrink-0 items-center gap-2 rounded-[10px] border border-[#1E1B18] bg-[#22301F] px-5 text-[13.5px] font-extrabold tracking-wide text-white transition-all hover:-translate-x-0.5 active:translate-x-0.5"
              >
                <Vote className="h-4 w-4" aria-hidden />
                BUKA PORTAL PEMILIH
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </div>

          {/* Matriks akun demo — hanya tampil di mode dev atau NEXT_PUBLIC_DEMO_MODE=true */}
          {accounts.length > 0 && (
          <div className="mt-5 rounded-[14px] border border-[#D7CEC0] bg-[#FBF7F0]/70 p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-[15px] font-extrabold text-[#1E1B18]">Matriks Akun Demo</h3>
              <span className="rounded-full border border-[#1E1B18] bg-[#C9922A] px-2.5 py-0.5 font-mono text-[10.5px] font-extrabold text-[#1E1B18]">KLIK UNTUK ISI OTOMATIS</span>
            </div>
            <div className="mt-3 overflow-hidden rounded-[10px] border border-[#D7CEC0]">
              <table className="w-full text-left text-[12.5px]">
                <thead>
                  <tr className="bg-[#EAE3D5] text-[#554E45]">
                    <th className="px-3 py-2 font-bold uppercase tracking-[0.06em]">Peran</th>
                    <th className="px-3 py-2 font-bold uppercase tracking-[0.06em]">Akun</th>
                    <th className="hidden px-3 py-2 font-bold uppercase tracking-[0.06em] sm:table-cell">Diarahkan ke</th>
                    <th className="px-3 py-2 font-bold uppercase tracking-[0.06em]"><span className="sr-only">Aksi</span></th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map((a) => {
                    const fill = () => {
                      setUsername(a.username);
                      setPassword(a.password);
                      setError(null);
                    };
                    return (
                      <tr
                        key={a.username}
                        className="border-t border-[#D7CEC0] transition-colors hover:bg-[#F1EBE0]"
                      >
                        <td className="px-3 py-1.5">
                          <span className={`inline-flex items-center gap-1.5 rounded-full border border-[#1E1B18] px-2 py-0.5 font-mono text-[11px] font-extrabold text-white ${ROLE_BADGE[a.role] ?? "bg-[#4A433C]"}`}>
                            {a.role}
                          </span>
                        </td>
                        <td className="px-3 py-1.5 font-mono font-semibold text-[#1E1B18]">
                          {a.username} / {a.password}
                        </td>
                        <td className="hidden px-3 py-1.5 text-[12.5px] text-[#554E45] sm:table-cell">{a.landing}</td>
                        <td className="px-3 py-1.5 text-right">
                          <button
                            type="button"
                            onClick={fill}
                            aria-label={`Isi akun demo ${a.role} (${a.username})`}
                            className="inline-flex min-h-11 items-center rounded-full border border-[#1E1B18] bg-[#FBF7F0] px-3 text-[11px] font-extrabold text-[#1E1B18] transition-colors hover:bg-[#F5E9D3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22301F]"
                          >
                            Isi
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 rounded-[10px] border border-dashed border-[#D7CEC0] px-3 py-2.5 text-[12px] leading-relaxed text-[#554E45]">
              <strong className="text-[#1E1B18]">Pemisahan kewenangan tetap dijaga:</strong> Pleno Unlock (FR-06.3) hanya dapat dieksekusi{" "}
              <span className="font-mono font-bold text-[#2D6A4F]">KPUM</span> — meski ITPO super admin, server menolak dengan 403 demi integritas penyelenggara.
            </p>
          </div>
          )}
        </div>
      </main>
    </div>
  );
}
