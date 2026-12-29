"use client";

// global-error.tsx — jaring pengaman terakhir (layout pun gagal render).
// Harus punya <html>/<body> sendiri; styling minimal tanpa font Google.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#F1EBE0",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <h1 style={{ fontSize: 26, fontWeight: 800, color: "#1E1B18", margin: "0 0 12px" }}>
          Sistem Sedang Tidak Tersedia
        </h1>
        <p style={{ maxWidth: 420, lineHeight: 1.6, color: "#554E45", margin: "0 0 20px" }}>
          Gangguan internal terjadi. Silakan muat ulang halaman. Bila kamu sedang memilih, draf pilihanmu tersimpan di
          perangkatmu.
        </p>
        {error.digest && (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: "#554E45", margin: "0 0 20px" }}>
            Kode gangguan: {error.digest}
          </p>
        )}
        <button
          type="button"
          onClick={reset}
          style={{
            border: "1px solid #22301F",
            background: "#22301F",
            color: "#F6F1E6",
            padding: "12px 24px",
            borderRadius: 6,
            fontWeight: 600,
            fontSize: 15,
            cursor: "pointer",
          }}
        >
          Coba lagi
        </button>
      </body>
    </html>
  );
}
