// ============================================================
// RBAC AUTH SERVICE — Smart Pemira (PRD Bab 3: Matriks Hak Akses)
// - Password: scrypt (N=16384) + salt acak, compare timing-safe
// - Sesi: cookie httpOnly berisi payload base64url + HMAC-SHA256
// - Secret sesi disimpan di ElectionSetting.sessionSecret (persisten)
// - Hukum 1 tetap terjaga: sesi operator TIDAK menyentuh domain suara
// ============================================================
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const SESSION_COOKIE = "pemira_session";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 jam shift petugas

export type Role = "KPUM" | "PPUR" | "PANWASLU" | "SAKSI" | "ITPO";

export interface OperatorSession {
  operatorId: string;
  username: string;
  role: Role;
  fullName: string;
  tpsId: string | null;
  mustChangePassword: boolean; // sandi sementara dari reset ITPO — wajib diganti
  pwTag?: string; // potongan akhir passwordHash untuk invalidasi sesi saat sandi berubah
  exp: number; // epoch ms
}

// ---------- Password hashing (scrypt) ----------
export function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(plain, salt, 64, { N: 16384, r: 8, p: 1 }).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(plain: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(plain, salt, 64, { N: 16384, r: 8, p: 1 });
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

// ---------- HMAC signing (dengan cache 60s agar tidak memboroskan round-trip DB) ----------
let cachedSecret = "";
let secretFetchedAt = 0;
const SECRET_TTL_MS = 60_000;

export function invalidateSessionSecretCache(): void {
  cachedSecret = "";
  secretFetchedAt = 0;
}

export async function getSecret(): Promise<string> {
  const now = Date.now();
  if (cachedSecret && now - secretFetchedAt < SECRET_TTL_MS) {
    return cachedSecret;
  }
  const setting = await db.electionSetting.findUnique({ where: { id: "main" }, select: { sessionSecret: true } });
  let secret = setting?.sessionSecret ?? "";
  if (!secret) {
    secret = randomBytes(32).toString("hex");
    await db.electionSetting.upsert({
      where: { id: "main" },
      update: { sessionSecret: secret },
      create: { id: "main", sessionSecret: secret },
    });
  }
  cachedSecret = secret;
  secretFetchedAt = now;
  return secret;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

interface OperatorStatusEntry {
  isActive: boolean;
  role: string;
  pwTag: string;
  fetchedAt: number;
}
const OPERATOR_CACHE_TTL_MS = 15_000;
const gOp = globalThis as unknown as { __pemiraOpStatusCache?: Map<string, OperatorStatusEntry> };
const operatorStatusCache = (gOp.__pemiraOpStatusCache ??= new Map());

export function invalidateOperatorSessionCache(operatorId?: string): void {
  if (operatorId) operatorStatusCache.delete(operatorId);
  else operatorStatusCache.clear();
}

async function isOperatorSessionValid(session: OperatorSession): Promise<boolean> {
  const now = Date.now();
  const cached = operatorStatusCache.get(session.operatorId);
  let entry: OperatorStatusEntry;
  if (cached && now - cached.fetchedAt < OPERATOR_CACHE_TTL_MS) {
    entry = cached;
  } else {
    const op = await db.operator.findUnique({
      where: { id: session.operatorId },
      select: { isActive: true, role: true, passwordHash: true },
    });
    if (!op) return false;
    entry = {
      isActive: op.isActive,
      role: op.role,
      pwTag: op.passwordHash.slice(-12),
      fetchedAt: now,
    };
    operatorStatusCache.set(session.operatorId, entry);
  }
  if (!entry.isActive || entry.role !== session.role) return false;
  if (session.pwTag && entry.pwTag !== session.pwTag) return false;
  return true;
}

// ---------- Session read (dari cookie) ----------
export async function getSession(): Promise<OperatorSession | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const dot = raw.lastIndexOf(".");
  if (dot <= 0) return null;
  const payload = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  const secret = await getSecret();
  if (!secret) return null;
  const expected = sign(payload, secret);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as OperatorSession;
    if (!session.exp || session.exp < Date.now()) return null;
    if (!(await isOperatorSessionValid(session))) return null;
    return session;
  } catch {
    return null;
  }
}

export async function createSessionCookiePayload(session: Omit<OperatorSession, "exp">): Promise<string> {
  const secret = await getSecret();
  if (!secret) throw new Error("SESSION_SECRET_MISSING");
  const full: OperatorSession = { ...session, exp: Date.now() + SESSION_TTL_MS };
  const payload = Buffer.from(JSON.stringify(full)).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true as const,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_TTL_MS / 1000,
};

// ---------- Guard untuk Route Handlers ----------
// Kembalikan NextResponse error bila akses ditolak, atau null bila lolos.
export async function requireRole(
  allowed: Role[]
): Promise<{ session: OperatorSession } | { error: NextResponse }> {
  const session = await getSession();
  if (!session) {
    return {
      error: NextResponse.json(
        { ok: false, code: "UNAUTHENTICATED", message: "Akses ditolak — sesi operator tidak ditemukan. Silakan login." },
        { status: 401 }
      ),
    };
  }
  if (!allowed.includes(session.role)) {
    return {
      error: NextResponse.json(
        {
          ok: false,
          code: "FORBIDDEN",
          message: `Peran ${session.role} tidak memiliki kewenangan di modul ini (matriks RBAC PRD Bab 3). Dibutuhkan: ${allowed.join(" / ")}.`,
        },
        { status: 403 }
      ),
    };
  }
  return { session };
}

// ---------- Matriks kewenangan (dokumentasi hidup) ----------
// Portal Publik : semua (tanpa sesi)
// Kiosk         : token pemilih (tanpa sesi operator — Hukum 1)
// PPUR          : PPUR, ITPO
// KPUM          : KPUM, ITPO (Pleno Unlock & Stage: KPUM saja — FR-06.3)
// Panwaslu      : PANWASLU, SAKSI, KPUM, ITPO (kelola insiden: PANWASLU/ITPO)
// Tally unlock  : KPUM
