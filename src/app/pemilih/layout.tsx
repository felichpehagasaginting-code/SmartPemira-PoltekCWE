import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bilik Suara — Smart Pemira Poltek CWE",
  description:
    "Bilik suara online Pemira Poltek CWE — bagian dari ekosistem Parlemen Chronicles. Masukkan token dari pos bantuan PPUR untuk memilih.",
};

export default function PemilihLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
