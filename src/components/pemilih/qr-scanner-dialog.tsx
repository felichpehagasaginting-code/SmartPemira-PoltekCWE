"use client";

// ============================================================
// IN-APP QR SCANNER DIALOG — Rekomendasi #10
// Memindai QR Code pada slip token PPUR langsung dari kamera browser
// menggunakan native BarcodeDetector API (tanpa dependensi berat),
// dengan pesan fallback ramah bila peramban belum mendukungnya.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertTriangle, Camera, Loader2, ScanLine } from "lucide-react";

interface BarcodeDetectorResult {
  rawValue?: string;
}

interface BarcodeDetectorLike {
  detect(source: HTMLVideoElement): Promise<BarcodeDetectorResult[]>;
}

interface BarcodeDetectorConstructor {
  new (options?: { formats?: string[] }): BarcodeDetectorLike;
}

/** Ekstrak kode token 6 karakter dari URL (?token=XXXXXX) atau teks mentah */
export function extractTokenFromQr(raw: string): string | null {
  const trimmed = raw.trim();
  try {
    const url = new URL(trimmed);
    const param = url.searchParams.get("token")?.trim().toUpperCase();
    if (param && /^[A-Z0-9]{6}$/.test(param)) return param;
  } catch {
    /* bukan URL, lanjut cek teks langsung */
  }
  const upper = trimmed.toUpperCase();
  if (/^[A-Z0-9]{6}$/.test(upper)) return upper;
  return null;
}

export function QrScannerDialog({
  open,
  onOpenChange,
  onDetected,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onDetected: (token: string) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [status, setStatus] = useState<"starting" | "scanning" | "unsupported" | "error">("starting");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    let stream: MediaStream | null = null;
    let rafId = 0;

    async function start() {
      setStatus("starting");
      setErrorMsg(null);

      const Detector = (window as unknown as { BarcodeDetector?: BarcodeDetectorConstructor }).BarcodeDetector;
      if (!Detector) {
        setStatus("unsupported");
        setErrorMsg("Peramban Anda belum mendukung pemindaian QR langsung (BarcodeDetector). Gunakan kamera bawaan HP untuk memindai QR slip PPUR, atau ketik 6 karakter token secara manual.");
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus("error");
        setErrorMsg("Akses kamera tidak tersedia di perangkat ini (pastikan mengakses melalui HTTPS).");
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        setStatus("scanning");

        const detector = new Detector({ formats: ["qr_code"] });
        const scanLoop = async () => {
          if (!active || !videoRef.current) return;
          try {
            if (videoRef.current.readyState >= 2) {
              const codes = await detector.detect(videoRef.current);
              for (const code of codes) {
                const token = code.rawValue ? extractTokenFromQr(code.rawValue) : null;
                if (token) {
                  active = false;
                  stream?.getTracks().forEach((t) => t.stop());
                  onDetected(token);
                  onOpenChange(false);
                  return;
                }
              }
            }
          } catch {
            /* frame gagal dipindai — lanjut frame berikutnya */
          }
          if (active) rafId = window.requestAnimationFrame(() => void scanLoop());
        };
        rafId = window.requestAnimationFrame(() => void scanLoop());
      } catch {
        if (!active) return;
        setStatus("error");
        setErrorMsg("Izin kamera ditolak atau kamera sedang dipakai aplikasi lain. Anda tetap bisa mengetik 6 karakter token secara manual.");
      }
    }

    void start();

    return () => {
      active = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [open, onDetected, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-[1.5px] border-[#1E1B18] bg-[#F1EBE0] text-[#1E1B18] shadow-[2px_2px_0px_#1E1B18]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display text-lg font-extrabold">
            <Camera className="h-5 w-5 text-[#22301F]" aria-hidden />
            Pindai QR Slip Token PPUR
          </DialogTitle>
          <DialogDescription className="text-xs text-[#554E45]">
            Arahkan kamera belakang ke kode QR pada slip token dari petugas PPUR.
          </DialogDescription>
        </DialogHeader>

        {status === "unsupported" || status === "error" ? (
          <div className="rounded-[10px] border-[1.5px] border-[#8C5A1B] bg-[#F6ECDD] p-4 text-sm text-[#6F440D]" role="alert">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              <p className="leading-relaxed">{errorMsg}</p>
            </div>
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-[12px] border-[1.5px] border-[#1E1B18] bg-[#1E1B18]">
            <video ref={videoRef} playsInline muted className="aspect-square w-full object-cover" />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-48 w-48 rounded-[16px] border-[1.5px] border-dashed border-[#B4C99E] shadow-[0_0_0_9999px_rgba(30,27,24,0.45)]" />
            </div>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#1E1B18]/85 px-3.5 py-1.5 text-xs font-bold text-white">
              {status === "starting" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> Menyalakan kamera…
                </>
              ) : (
                <>
                  <ScanLine className="h-3.5 w-3.5 text-[#B4C99E]" aria-hidden /> Memindai kode QR…
                </>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
