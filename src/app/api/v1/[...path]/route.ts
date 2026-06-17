import type { NextRequest } from "next/server";
import { verifyApiKey } from "@/lib/auth";
import { failure, success } from "@/lib/api-response";
import { checkRateLimit } from "@/lib/rate-limit";
import { buildOpenApi } from "@/lib/openapi";
import {
  getDailyBriefing,
  getFilteredSchedule,
  getMatch,
  getMatchReport,
  getPlayer,
  getPlayerIndex,
  getQualificationAnalysis,
  getRankings,
  getScheduleSummary,
  getTeam,
  getTeamOverview,
  getTeams,
  getTournament,
  NotFoundError,
  searchWorldCup,
} from "@/lib/worldcup";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ path: string[] }> };

function clientId(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function dateInShanghai(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export async function GET(request: NextRequest, context: Context) {
  const id = crypto.randomUUID();
  if (!verifyApiKey(request.headers.get("authorization"))) {
    return failure(401, "UNAUTHORIZED", "A valid Bearer API key is required.", id);
  }

  const rate = checkRateLimit(`api:${clientId(request)}`, 120, 60_000);
  if (!rate.allowed) {
    return failure(
      429,
      "RATE_LIMITED",
      "Too many requests.",
      id,
      { "Retry-After": String(rate.retryAfter) },
    );
  }

  const { path } = await context.params;
  const [resource, identifier, view] = path;
  const query = request.nextUrl.searchParams;

  try {
    if (resource === "openapi.json" && !identifier) {
      const baseUrl =
        process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
      return success(buildOpenApi(baseUrl), {}, id);
    }
    if (resource === "tournament" && !identifier) {
      return success(getTournament(), {}, id);
    }
    if (resource === "search" && !identifier) {
      const q = query.get("q") || "";
      if (!q.trim()) return failure(400, "INVALID_QUERY", "Query q is required.", id);
      return success(await searchWorldCup(q), {}, id);
    }
    if (resource === "teams" && !identifier) {
      const group = query.get("group")?.toUpperCase();
      const pot = Number(query.get("pot") || 0);
      const hosts = query.get("hosts");
      const data = getTeams()
        .filter((team) => !group || team.group === group)
        .filter((team) => !pot || team.pot === pot)
        .filter((team) => hosts !== "true" || team.isHost);
      return success(data, {}, id);
    }
    if (resource === "teams" && identifier) {
      if (view === "qualification") {
        return success(await getQualificationAnalysis(identifier), {}, id);
      }
      if (view === "overview") return success(await getTeamOverview(identifier), {}, id);
      const allowed = ["lineup", "schedule", "history", "stats"] as const;
      const teamView = allowed.find((item) => item === view) || "info";
      const result = await getTeam(identifier, teamView);
      return success(result.data, result, id);
    }
    if (resource === "schedule" && !identifier) {
      const limit = Math.min(Number(query.get("limit") || 104), 104);
      const result = await getFilteredSchedule({
        date: query.get("date"),
        group: query.get("group"),
        team: query.get("team"),
        stage: query.get("stage"),
        status: query.get("status"),
        limit: Number.isFinite(limit) ? limit : 104,
      });
      return success(result.data, result, id);
    }
    if (resource === "schedule" && identifier === "summary") {
      return success(await getScheduleSummary(), {}, id);
    }
    if (resource === "matches" && identifier === "live" && !view) {
      const result = await getFilteredSchedule({ status: "1", limit: 30 });
      return success(result.data, result, id);
    }
    if (resource === "matches" && identifier) {
      if (view === "report") return success(await getMatchReport(identifier), {}, id);
      const allowed = ["analysis", "lineup", "live", "stats", "odds"] as const;
      const matchView = allowed.find((item) => item === view) || "info";
      const result = await getMatch(identifier, matchView);
      return success(result.data, result, id);
    }
    if (resource === "players" && !identifier) {
      const result = await getPlayerIndex();
      const q = (query.get("q") || "").toLowerCase();
      const limit = Math.min(Number(query.get("limit") || 50), 100);
      const data = result.data
        .filter((player) => !q || player.playerName.toLowerCase().includes(q))
        .slice(0, Number.isFinite(limit) ? limit : 50);
      return success(data, result, id);
    }
    if (resource === "players" && identifier) {
      const allowed = ["news", "schedule", "ratings", "stats"] as const;
      const playerView = allowed.find((item) => item === view) || "info";
      const result = await getPlayer(identifier, playerView);
      return success(result.data, result, id);
    }
    if (resource === "rankings" && identifier) {
      const allowed = ["standings", "players", "fifa", "knockout"] as const;
      const type = allowed.find((item) => item === identifier);
      if (!type) return failure(404, "NOT_FOUND", "Ranking type not found.", id);
      const result = await getRankings(type, {
        category: query.get("category") || undefined,
        limit: Math.min(Number(query.get("limit") || 20), 50),
      });
      return success(result.data, result, id);
    }
    if (resource === "briefings" && identifier === "daily") {
      const date = query.get("date") || dateInShanghai();
      return success(await getDailyBriefing(date), {}, id);
    }
    return failure(404, "NOT_FOUND", "API endpoint not found.", id);
  } catch (error) {
    if (error instanceof NotFoundError) {
      return failure(404, "NOT_FOUND", error.message, id);
    }
    console.error(
      JSON.stringify({
        level: "error",
        event: "api_failure",
        requestId: id,
        path: path.join("/"),
        message: error instanceof Error ? error.message : String(error),
      }),
    );
    return failure(
      502,
      "UPSTREAM_UNAVAILABLE",
      "The data source is temporarily unavailable.",
      id,
    );
  }
}
