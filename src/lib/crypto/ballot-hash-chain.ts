// ============================================================
// BALLOT HASH CHAIN — SHA-256 rantai integritas per TPS
// PRD.md 4.1: deteksi manipulasi suara pada level database.
// Hukum 2: ballot_hash = SHA256(prevHash + id + category + candidateId + ts + salt)
// ============================================================
import { createHash } from "crypto";

/**
 * Menghitung hash berantai untuk satu surat suara baru.
 * prevChainHash = "" berarti suara pertama di TPS tersebut (genesis).
 */
export function computeBallotHash(params: {
  prevChainHash: string;
  ballotId: string;
  category: string;
  candidateId: string | null;
  isEmptyBox: boolean;
  timestamp: Date;
  tpsSalt: string;
}): string {
  const payload = [
    params.prevChainHash,
    params.ballotId,
    params.category,
    params.candidateId ?? "NULL",
    params.isEmptyBox ? "EMPTY_BOX" : "CANDIDATE",
    params.timestamp.toISOString(),
    params.tpsSalt,
  ].join("||");

  return createHash("sha256").update(payload).digest("hex");
}

/**
 * Verifikasi integritas seluruh rantai suara pada satu TPS.
 * Dipanggil oleh HashChainVerifier di Monitor Panwaslu.
 */
export function verifyChain(
  ballots: Array<{
    id: string;
    category: string;
    candidateId: string | null;
    isEmptyBox: boolean;
    createdAt: Date;
    ballotHash: string;
  }>,
  tpsSalt: string,
  expectedFinalHash: string
): { valid: boolean; checkedCount: number; brokenAtIndex: number | null } {
  let prev = "";
  for (let i = 0; i < ballots.length; i++) {
    const b = ballots[i];
    const expected = computeBallotHash({
      prevChainHash: prev,
      ballotId: b.id,
      category: b.category,
      candidateId: b.candidateId,
      isEmptyBox: b.isEmptyBox,
      timestamp: b.createdAt,
      tpsSalt,
    });
    if (expected !== b.ballotHash) {
      return { valid: false, checkedCount: i, brokenAtIndex: i };
    }
    prev = expected;
  }
  const headValid = ballots.length === 0 ? expectedFinalHash === "" : prev === expectedFinalHash;
  return { valid: headValid, checkedCount: ballots.length, brokenAtIndex: null };
}

interface ChainCheckpoint {
  tpsSalt: string;
  count: number;
  headHash: string;
  prevHeadHash: string;
  lastBallotId: string | null;
  lastCreatedAtMs: number;
}

const gChain = globalThis as unknown as { __pemiraChainCheckpoints?: Map<string, ChainCheckpoint> };
const chainCheckpoints = (gChain.__pemiraChainCheckpoints ??= new Map());

export function invalidateChainCache(tpsId?: string): void {
  if (tpsId) chainCheckpoints.delete(tpsId);
  else chainCheckpoints.clear();
}

/**
 * Verifikasi rantai hash secara inkremental dengan checkpoint per TPS.
 * Memverifikasi ulang blok checkpoint terakhir serta seluruh blok baru setelahnya,
 * sehingga polling/SSE tidak melakukan re-hashing O(N) berulang.
 */
export function verifyChainIncremental(
  tpsId: string,
  ballots: Array<{
    id: string;
    category: string;
    candidateId: string | null;
    isEmptyBox: boolean;
    createdAt: Date;
    ballotHash: string;
  }>,
  tpsSalt: string,
  expectedFinalHash: string
): { valid: boolean; checkedCount: number; brokenAtIndex: number | null } {
  const cp = chainCheckpoints.get(tpsId);
  const canResume =
    cp &&
    cp.tpsSalt === tpsSalt &&
    ballots.length >= cp.count &&
    (cp.count === 0 ||
      (ballots[cp.count - 1]?.id === cp.lastBallotId &&
        ballots[cp.count - 1]?.ballotHash === cp.headHash &&
        ballots[cp.count - 1]?.createdAt.getTime() === cp.lastCreatedAtMs));

  if (canResume) {
    const startIdx = cp.count > 0 ? cp.count - 1 : 0;
    let prev = cp.count > 0 ? cp.prevHeadHash : "";
    let prevBeforeLast = prev;
    for (let i = startIdx; i < ballots.length; i++) {
      const b = ballots[i];
      const expected = computeBallotHash({
        prevChainHash: prev,
        ballotId: b.id,
        category: b.category,
        candidateId: b.candidateId,
        isEmptyBox: b.isEmptyBox,
        timestamp: b.createdAt,
        tpsSalt,
      });
      if (expected !== b.ballotHash) {
        chainCheckpoints.delete(tpsId);
        return { valid: false, checkedCount: i, brokenAtIndex: i };
      }
      prevBeforeLast = prev;
      prev = expected;
    }
    const headValid = ballots.length === 0 ? expectedFinalHash === "" : prev === expectedFinalHash;
    if (headValid && ballots.length > cp.count) {
      const last = ballots[ballots.length - 1];
      chainCheckpoints.set(tpsId, {
        tpsSalt,
        count: ballots.length,
        headHash: prev,
        prevHeadHash: prevBeforeLast,
        lastBallotId: last.id,
        lastCreatedAtMs: last.createdAt.getTime(),
      });
    }
    return { valid: headValid, checkedCount: ballots.length, brokenAtIndex: null };
  }

  const res = verifyChain(ballots, tpsSalt, expectedFinalHash);
  if (res.valid) {
    const last = ballots[ballots.length - 1];
    const prevLast = ballots.length >= 2 ? ballots[ballots.length - 2] : null;
    chainCheckpoints.set(tpsId, {
      tpsSalt,
      count: ballots.length,
      headHash: last ? last.ballotHash : "",
      prevHeadHash: prevLast ? prevLast.ballotHash : "",
      lastBallotId: last ? last.id : null,
      lastCreatedAtMs: last ? last.createdAt.getTime() : 0,
    });
  } else {
    chainCheckpoints.delete(tpsId);
  }
  return res;
}
