import { BotanicalSprig } from "@/components/botanical/BotanicalSprig";
import { APP_CONSTANTS } from "@/lib/constants/election";

export const metadata = {
  title: "Sedang luring — Smart Pemira Poltek CWE",
};

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F1EBE0] px-4 py-10 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-[12px] border border-[#D7CEC0] bg-[#FBF7F0]">
        <BotanicalSprig size={48} />
      </div>
      <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#1E1B18]">
        Koneksi sedang terputus
      </h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-[#554E45]">
        Halaman ini belum bisa dimuat karena jaringan tidak tersedia. Periksa Wi-Fi atau data
        selulermu, lalu coba muat ulang.
      </p>
      <div className="mt-5 w-full max-w-md rounded-[12px] border border-dashed border-[#554E45] bg-[#FBF7F0] px-4 py-3.5 text-left">
        <p className="text-[0.9rem] font-semibold leading-relaxed text-[#1E1B18]">
          Sedang di tengah memilih? Drafmu aman.
        </p>
        <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[0.875rem] leading-relaxed text-[#554E45]">
          <li>Pilihan yang sudah dibuat tersimpan sebagai draf di perangkatmu.</li>
          <li>Saat sinyal kembali dan kamu masuk dengan token yang sama, draf dipulihkan otomatis.</li>
          <li>Bila token bermasalah, kunjungi pos bantuan PPUR.</li>
        </ul>
      </div>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <a
          href="/pemilih"
          className="inline-flex min-h-12 items-center rounded-[6px] border border-[#22301F] bg-[#22301F] px-6 text-[0.95rem] font-semibold text-[#F6F1E6] transition-colors hover:bg-[#1E1B18]"
        >
          Muat ulang bilik suara
        </a>
        <a
          href={APP_CONSTANTS.chroniclesUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-12 items-center rounded-[6px] border border-[#1E1B18] bg-transparent px-5 text-[0.95rem] font-semibold text-[#1E1B18] transition-colors hover:bg-[#1E1B18] hover:text-[#F1EBE0]"
        >
          Parlemen Chronicles
        </a>
      </div>
      <p className="mt-5 text-[0.85rem] text-[#554E45]">
        Smart Pemira · Poltek CWE · Parlemen Chronicles
      </p>
    </main>
  );
}
