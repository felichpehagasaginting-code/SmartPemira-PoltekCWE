// GET /api/realtime/monitor — Stream SSE realtime untuk Panwaslu (Rekomendasi #8)
// - Snapshot (monitor + tally + login log) dibangun SATU kali per 4 dtk oleh
//   snapshot hub, lalu di-fan-out ke semua klien (hanya bila berubah)
// - Event otentikasi (login gagal/lockout) di-push SEKETIKA via event bus
// - Keep-alive comment tiap 20 dtk; bersih-bersih saat klien putus
import { NextRequest } from "next/server";
import { requireRole } from "@/lib/server/auth";
import { subscribeAuth } from "@/lib/server/bus";
import {
  getLastSnapshot,
  refreshSnapshot,
  subscribeSnapshot,
  type RealtimeSnapshot,
} from "@/lib/server/snapshot-hub";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireRole(["PANWASLU", "SAKSI", "KPUM", "ITPO"]);
  if ("error" in gate) return gate.error;

  const encoder = new TextEncoder();
  let closed = false;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const safeEnqueue = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          closed = true;
        }
      };
      const send = (event: string, data: unknown) => safeEnqueue(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

      let lastJson = "";
      const sendSnapshot = (snap: RealtimeSnapshot) => {
        if (closed) return;
        const json = JSON.stringify(snap);
        if (json === lastJson) return;
        lastJson = json;
        send("snapshot", snap);
      };

      const cached = getLastSnapshot();
      if (cached) sendSnapshot(cached);

      const unsubscribeSnapshot = subscribeSnapshot(sendSnapshot);
      const unsubscribeAuth = subscribeAuth((payload) => {
        send("auth", payload);
        void refreshSnapshot(); // refresh data segera setelah event keamanan
      });

      const keepaliveTimer = setInterval(() => safeEnqueue(": ping\n\n"), 20_000);

      const cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(keepaliveTimer);
        unsubscribeSnapshot();
        unsubscribeAuth();
        try {
          controller.close();
        } catch {
          // sudah tertutup
        }
      };
      req.signal.addEventListener("abort", cleanup);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
