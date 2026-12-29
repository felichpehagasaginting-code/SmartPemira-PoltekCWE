"use client";

// error.tsx root — boundary error render tak terduga (Rekomendasi #3).
// Pesan generik: tidak pernah menampilkan detail token/suara/stack ke pengguna.
import { useEffect } from "react";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log ke console browser untuk diagnosa; tanpa data sensitif dari alur vote
    console.error("[Smart Pemira] Terjadi kesalahan tak terduga:", error.digest ?? error.message);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-[12px] border border-[#1E1B18] bg-[#F6E4E0]">
        <svg viewBox="0 0 24 24" className="h-9 w-9 text-[#7C2420]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
          <path d="M10.3 3.6 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z" />
        </svg>
      </div>
      <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#1E1B18]">
        Terjadi kesalahan tak terduga
      </h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-[#554E45]">
        Sistem mengalami gangguan sebentar. Coba muat ulang halaman ini. Bila kamu sedang memilih,
        pilihan yang sudah dibuat tersimpan aman sebagai draf di perangkatmu.
      </p>
      {error.digest && (
        <p className="mt-2 font-mono text-[11px] font-bold text-[#554E45]">Kode gangguan: {error.digest}</p>
      )}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-12 items-center rounded-[6px] border border-[#22301F] bg-[#22301F] px-6 text-[0.95rem] font-semibold text-[#F6F1E6] transition-colors hover:bg-[#1E1B18]"
        >
          Coba lagi
        </button>
        <a
          href="/"
          className="inline-flex min-h-12 items-center rounded-[6px] border border-[#1E1B18] bg-[#FBF7F0] px-6 text-[0.95rem] font-semibold text-[#1E1B18] transition-colors hover:bg-[#1E1B18] hover:text-[#F1EBE0]"
        >
          Ke halaman depan
        </a>
      </div>
    </main>
  );
}
