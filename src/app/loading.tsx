// loading.tsx root — skeleton ringan saat RSC memuat
export default function RootLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F1EBE0]">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#D7CEC0] border-t-[#22301F]" aria-hidden />
      <p className="text-sm font-bold text-[#554E45]">Memuat Smart Pemira…</p>
    </div>
  );
}
