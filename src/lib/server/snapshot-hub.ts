// ============================================================
// SNAPSHOT HUB — satu broadcaster SSE per proses (Rekomendasi #8)
// Dulu setiap klien monitor memanggil buildRealtimeSnapshot() tiap 4 detik
// (N klien × query DB). Sekarang satu tick 4 detik melayani semua klien:
// snapshot dibangun sekali, lalu di-fan-out hanya bila isinya berubah.
// ============================================================
import { buildRealtimeSnapshot } from "@/lib/db/monitor-service";

export type RealtimeSnapshot = Awaited<ReturnType<typeof buildRealtimeSnapshot>>;
type Listener = (snapshot: RealtimeSnapshot) => void;

interface HubState {
  listeners: Set<Listener>;
  timer: ReturnType<typeof setInterval> | null;
  last: RealtimeSnapshot | null;
  lastJson: string;
  refreshing: Promise<void> | null;
  pendingForce: boolean;
}

const g = globalThis as unknown as { __pemiraSnapshotHub?: HubState };
const hub: HubState =
  (g.__pemiraSnapshotHub ??= {
    listeners: new Set(),
    timer: null,
    last: null,
    lastJson: "",
    refreshing: null,
    pendingForce: false,
  });

const SNAPSHOT_INTERVAL_MS = 4000;

async function refresh(force: boolean): Promise<void> {
  if (hub.refreshing) {
    if (force) hub.pendingForce = true;
    return hub.refreshing;
  }
  hub.refreshing = (async () => {
    try {
      let mustForce = force;
      do {
        hub.pendingForce = false;
        try {
          const snap = await buildRealtimeSnapshot();
          const json = JSON.stringify(snap);
          if (mustForce || json !== hub.lastJson) {
            hub.last = snap;
            hub.lastJson = json;
            for (const listener of hub.listeners) listener(snap);
          }
        } catch {
          // DB sementara sibuk — coba lagi di tick berikutnya
        }
        mustForce = false;
      } while (hub.pendingForce);
    } finally {
      hub.refreshing = null;
    }
  })();
  return hub.refreshing;
}

/** Daftarkan klien SSE. Timer tunggal aktif hanya selama ada klien. */
export function subscribeSnapshot(listener: Listener): () => void {
  const wasEmpty = hub.listeners.size === 0;
  hub.listeners.add(listener);

  if (wasEmpty) {
    hub.timer = setInterval(() => void refresh(false), SNAPSHOT_INTERVAL_MS);
    // Klien pertama: segera isi cache bila belum ada (atau segarkan yang lama).
    void refresh(hub.last === null);
  }

  return () => {
    hub.listeners.delete(listener);
    if (hub.listeners.size === 0 && hub.timer) {
      clearInterval(hub.timer);
      hub.timer = null;
    }
  };
}

/** Snapshot terakhir yang sudah dibangun (dipakai klien baru saat connect). */
export function getLastSnapshot(): RealtimeSnapshot | null {
  return hub.last;
}

/** Paksa fan-out segera (mis. setelah event keamanan auth). */
export function refreshSnapshot(): Promise<void> {
  return refresh(true);
}
