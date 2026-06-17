import type { NextRequest } from "next/server";
import { POOL_CODES, getSportteryHistory, normalizeSportteryHistory } from "@/lib/sporttery";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const matchId = request.nextUrl.searchParams.get("matchId");
  const pool = (request.nextUrl.searchParams.get("pool") || "").toLowerCase();
  if (!matchId) {
    return Response.json({ success: false, error: { code: "BAD_PARAMS", message: "matchId is required" } }, { status: 400 });
  }
  if (!POOL_CODES.includes(pool as (typeof POOL_CODES)[number])) {
    return Response.json({ success: false, error: { code: "BAD_POOL", message: `pool must be one of ${POOL_CODES.join(",")}` } }, { status: 404 });
  }
  try {
    const result = await getSportteryHistory(matchId, pool);
    const list = normalizeSportteryHistory(result.data, pool);
    return Response.json({
      success: true,
      data: { matchId, pool, list, updatedAt: new Date().toISOString(), cached: result.cached },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ success: false, error: { code: "UPSTREAM_ERROR", message } }, { status: 502 });
  }
}
