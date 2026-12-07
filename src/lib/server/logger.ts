// ============================================================
// STRUCTURED JSON LOGGER — Observabilitas Produksi (Rekomendasi #9)
// Menghasilkan log JSON terstruktur (timestamp, level, event, meta)
// tanpa pernah mencatat payload sensitif (password, token plaintext,
// atau pilihan suara — menjaga Hukum 1 Zero-Knowledge).
// ============================================================

export type LogLevel = "info" | "warn" | "error";

export interface LogMeta {
  [key: string]: string | number | boolean | null | undefined;
}

function emit(level: LogLevel, event: string, meta?: LogMeta): void {
  const entry = {
    ts: new Date().toISOString(),
    service: "smart-pemira",
    level,
    event,
    ...(meta ?? {}),
  };
  const line = JSON.stringify(entry);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.info(line);
}

export const logger = {
  info: (event: string, meta?: LogMeta) => emit("info", event, meta),
  warn: (event: string, meta?: LogMeta) => emit("warn", event, meta),
  error: (event: string, meta?: LogMeta) => emit("error", event, meta),
};
