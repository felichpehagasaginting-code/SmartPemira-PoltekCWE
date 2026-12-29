import Link from "next/link";
import { BotanicalSprig } from "@/components/botanical/BotanicalSprig";
import { APP_CONSTANTS } from "@/lib/constants/election";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F1EBE0] px-4 py-10 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-[12px] border border-[#D7CEC0] bg-[#FBF7F0]">
        <BotanicalSprig size={48} />
      </div>
      <p className="text-[0.875rem] font-medium text-[#554E45]">Halaman 404</p>
      <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-[#1E1B18]">
        Halaman ini tidak ditemukan
      </h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-[#554E45]">
        Alamat yang kamu buka mungkin berubah atau salah ketik. Pilih pintu tujuan di bawah ini:
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/pemilih"
          className="inline-flex min-h-12 items-center rounded-[6px] border border-[#22301F] bg-[#22301F] px-6 text-[0.95rem] font-semibold text-[#F6F1E6] transition-colors hover:bg-[#1E1B18]"
        >
          Bilik suara
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-12 items-center rounded-[6px] border border-[#1E1B18] bg-[#FBF7F0] px-6 text-[0.95rem] font-semibold text-[#1E1B18] transition-colors hover:bg-[#1E1B18] hover:text-[#F1EBE0]"
        >
          Gerbang petugas
        </Link>
        <a
          href={APP_CONSTANTS.chroniclesUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-12 items-center border-b border-[#1E1B18] px-2 text-[0.95rem] font-semibold text-[#1E1B18]"
        >
          Parlemen Chronicles
        </a>
      </div>
    </main>
  );
}
