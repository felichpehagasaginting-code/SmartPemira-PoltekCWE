"use client";

// ============================================================
// MULTISIG PANEL BERITA ACARA — Rekomendasi #8
// Menampilkan status kuorum & daftar tanda tangan digital kolektif
// Ed25519 (Ketua KPUM, Ketua Panwaslu, Saksi Paslon, Perwakilan DPM)
// serta tombol penandatanganan sesuai peran operator aktif.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, FileSignature, Loader2, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";

interface MultisigRoleMeta {
  role: string;
  label: string;
  description: string;
  required: boolean;
}

interface MultisigSignerStatus {
  role: string;
  signerName: string;
  signerNim: string;
  signedAt: string;
  valid: boolean;
}

interface MultisigResponse {
  ok: boolean;
  locked?: boolean;
  canonical?: string;
  quorumMet?: boolean;
  roles?: Record<string, MultisigRoleMeta>;
  allRoles?: string[];
  verification?: {
    valid: boolean;
    totalSigners: number;
    quorumMet: boolean;
    missingRequiredRoles: string[];
    signers: MultisigSignerStatus[];
  };
}

function allowedSignerRolesForOperator(operatorRole?: string | null): string[] {
  if (operatorRole === "KPUM") return ["KPUM_CHAIR"];
  if (operatorRole === "PANWASLU") return ["PANWASLU_CHAIR"];
  if (operatorRole === "SAKSI") return ["WITNESS_PASLON_01", "WITNESS_PASLON_02", "DPM_REPRESENTATIVE"];
  // ITPO admin teknis — bukan aktor elektoral, tidak menandatangani BA.
  return [];
}

function toBase64(bytes: ArrayBuffer): string {
  let binary = "";
  for (const b of new Uint8Array(bytes)) binary += String.fromCharCode(b);
  return btoa(binary);
}

/**
 * Produksi: keypair Ed25519 dibuat DI PERANGKAT penandatangan, private key
 * tidak pernah dikirim ke server (hanya public key + tanda tangan).
 */
async function signInBrowser(canonical: string): Promise<{ publicKeyPem: string; signatureB64: string }> {
  const keyPair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, [
    "sign",
    "verify",
  ])) as CryptoKeyPair;
  const spki = await crypto.subtle.exportKey("spki", keyPair.publicKey);
  const signature = await crypto.subtle.sign(
    "Ed25519",
    keyPair.privateKey,
    new TextEncoder().encode(canonical)
  );
  const body = toBase64(spki);
  const lines = body.match(/.{1,64}/g)?.join("\n") ?? body;
  return {
    publicKeyPem: `-----BEGIN PUBLIC KEY-----\n${lines}\n-----END PUBLIC KEY-----\n`,
    signatureB64: toBase64(signature),
  };
}

export function MultisigPanel({ operatorRole }: { operatorRole?: string | null }) {
  const [data, setData] = useState<MultisigResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingRole, setSigningRole] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/operator/pleno/multisig", { cache: "no-store" });
      const json = (await res.json()) as MultisigResponse;
      setData(json);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const signAsRole = async (role: string) => {
    setSigningRole(role);
    try {
      let payload: Record<string, unknown> = { role, autoSignWithNewKey: true };
      if (process.env.NODE_ENV === "production") {
        if (!data?.canonical) {
          toast.error("Kanonikal Berita Acara belum tersedia — muat ulang status pleno.");
          return;
        }
        payload = { role, ...(await signInBrowser(data.canonical)) };
      }
      const res = await fetch("/api/operator/pleno/multisig", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toast.error(json.message ?? "Gagal membubuhkan tanda tangan digital.");
        return;
      }
      toast.success(json.message ?? "Tanda tangan digital Ed25519 berhasil dibubuhkan.");
      void load();
    } catch {
      toast.error("Koneksi gagal saat menandatangani Berita Acara.");
    } finally {
      setSigningRole(null);
    }
  };

  if (loading) {
    return (
      <div className="no-print mt-6 flex items-center gap-2 rounded-[12px] border border-[#D8D3C8] bg-[#F6F4EE] p-4 text-xs font-semibold text-[#4A5851]">
        <Loader2 className="h-4 w-4 animate-spin text-[#1B7F4E]" aria-hidden />
        Memuat status Multi-Signature Ed25519…
      </div>
    );
  }

  if (!data?.ok || !data.roles || !data.allRoles) return null;

  const allowed = allowedSignerRolesForOperator(operatorRole);
  const signedMap = new Map((data.verification?.signers ?? []).map((s) => [s.role, s]));

  return (
    <section className="no-print mt-6 rounded-[12px] border-2 border-[#141E19] bg-[#F6F4EE] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="flex items-center gap-2 font-display text-base font-extrabold text-[#141E19]">
            <Users className="h-4 w-4 text-[#1B7F4E]" aria-hidden />
            Pengesahan Kolektif Berita Acara (Multi-Signature Ed25519)
          </h4>
          <p className="mt-0.5 text-xs text-[#4A5851]">
            Kuorum wajib terpenuhi dengan tanda tangan digital Ketua KPUM dan Ketua Panwaslu. Saksi Paslon &amp; DPM dapat turut menandatangani.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#141E19] px-3 py-1 font-mono text-[11px] font-extrabold ${
            data.quorumMet ? "bg-[#DCFCE7] text-[#0F5132]" : "bg-[#FEF5D6] text-[#8A5200]"
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
          {data.quorumMet
            ? `KUORUM TERPENUHI (${data.verification?.totalSigners ?? 0}/${data.allRoles.length})`
            : `MENUNGGU KUORUM (${data.verification?.totalSigners ?? 0}/${data.allRoles.length})`}
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {data.allRoles.map((roleKey) => {
          const meta = data.roles![roleKey];
          const signed = signedMap.get(roleKey);
          const canSign = allowed.includes(roleKey);
          return (
            <div
              key={roleKey}
              className={`flex flex-col justify-between gap-2 rounded-[10px] border-2 bg-white p-3.5 ${
                signed?.valid ? "border-[#1B7F4E]" : "border-[#D8D3C8]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-extrabold text-[#141E19]">{meta.label}</span>
                  {meta.required && (
                    <span className="rounded-full bg-[#FEF5D6] px-2 py-0.5 text-[9.5px] font-extrabold text-[#8A5200]">
                      WAJIB KUORUM
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-[#5A665F]">{meta.description}</p>
                {signed ? (
                  <p className="mt-2 flex items-center gap-1.5 text-[11.5px] font-bold text-[#0F5132]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    Ditandatangani oleh {signed.signerName} ({new Date(signed.signedAt).toLocaleTimeString("id-ID")})
                  </p>
                ) : (
                  <p className="mt-2 text-[11.5px] font-semibold text-[#5A665F]">Belum ditandatangani</p>
                )}
              </div>

              {canSign && (
                <button
                  type="button"
                  disabled={signingRole !== null}
                  onClick={() => void signAsRole(roleKey)}
                  className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-[8px] border-2 border-[#141E19] bg-[#141E19] px-3 py-1.5 text-[11px] font-extrabold text-white transition-colors hover:bg-[#1B7F4E] disabled:opacity-50"
                >
                  {signingRole === roleKey ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  ) : (
                    <FileSignature className="h-3.5 w-3.5" aria-hidden />
                  )}
                  {signed ? "Perbarui Tanda Tangan" : "Tandatangani Sekarang"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
