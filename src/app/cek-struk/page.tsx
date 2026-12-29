import Link from "next/link";
import { ReceiptChecker } from "@/components/public-portal/public-verify-tools";
import { ChroniclesBrandMark } from "@/components/botanical/ChroniclesBrandMark";
import { APP_CONSTANTS } from "@/lib/constants/election";

export const metadata = {
  title: "Cek Struk Suara — Smart Pemira Poltek CWE",
  description: "Periksa bahwa struk suaramu tercatat di rantai hash — tanpa membuka isi pilihanmu.",
};

export default function CekStrukPage() {
  return (
    <main className="min-h-screen bg-[#F1EBE0]">
      <div className="mx-auto w-full max-w-2xl px-4 py-8 md:py-12">
        <header className="mb-6">
          <div className="mb-5 flex flex-wrap items-center gap-4 text-[0.875rem] font-medium text-[#554E45]">
            <Link
              href="/pemilih"
              className="inline-flex min-h-11 items-center border-b border-transparent underline decoration-dotted underline-offset-4 transition-colors hover:text-[#1E1B18]"
            >
              Kembali ke bilik suara
            </Link>
            <Link
              href="/verifikasi"
              className="inline-flex min-h-11 items-center border-b border-transparent underline decoration-dotted underline-offset-4 transition-colors hover:text-[#1E1B18]"
            >
              Portal verifikasi
            </Link>
            <a
              href={APP_CONSTANTS.chroniclesUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center border-b border-transparent underline decoration-dotted underline-offset-4 transition-colors hover:text-[#1E1B18]"
            >
              Parlemen Chronicles
            </a>
          </div>
          <ChroniclesBrandMark title="Cek struk suara" subtitle="Smart Pemira · Poltek CWE" />
          <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-[#554E45]">
            Pindai QR pada layar konfirmasi bilik suara, atau masukkan kode struk 12 karakter.
            Halaman ini hanya menunjukkan bahwa strukmu{" "}
            <strong className="text-[#1E1B18]">tercatat di rantai hash</strong> — isinya tetap
            rahasia (zero-knowledge).
          </p>
        </header>
        <ReceiptChecker />
        <p className="mt-6 text-center text-[0.85rem] leading-relaxed text-[#554E45]">
          Struk belum ditemukan? Datangi pos bantuan PPUR bersama kode strukmu agar petugas bisa
          membantu memeriksa.
        </p>
      </div>
    </main>
  );
}
