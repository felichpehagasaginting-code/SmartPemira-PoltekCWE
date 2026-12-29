// loading.tsx khusus /pemilih — bilik sedang menyiapkan surat suara
export default function PemilihLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F1EBE0]">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#D7CEC0] border-t-[#22301F]" aria-hidden />
      <p className="font-display text-lg font-extrabold text-[#1E1B18]">Menyiapkan Bilik Suara…</p>
      <p className="max-w-xs text-center text-sm font-medium text-[#554E45]">
        Memuat surat suara DPM, BEM, dan HIMA untukmu.
      </p>
    </div>
  );
}
