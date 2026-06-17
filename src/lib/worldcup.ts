import teamsData from "../../skills/haizei-worldcup-2026-skill/data/teams.json";
import scheduleModule from "../../skills/haizei-worldcup-2026-skill/scripts/worldcup-schedule.js";
import matchModule from "../../skills/haizei-worldcup-2026-skill/scripts/worldcup-match.js";
import teamModule from "../../skills/haizei-worldcup-2026-skill/scripts/worldcup-team.js";
import playerModule from "../../skills/haizei-worldcup-2026-skill/scripts/worldcup-player.js";
import rankingsModule from "../../skills/haizei-worldcup-2026-skill/scripts/worldcup-rankings.js";
import { cached } from "@/lib/cache";
import { getMatchNarrative } from "@/lib/ai/predictions";
import { getMatchScoreOdds, type MatchScoreOdds } from "@/lib/sporttery";
import { safely } from "@/lib/ui";
import type { Match, ServiceResult, Team } from "@/lib/types";

const schedule = scheduleModule as {
  fetchAllSchedule(): Promise<Match[]>;
};
const matches = matchModule as {
  fetchMatchDetail(id: string, tab: string): Promise<Record<string, unknown>>;
};
const teams = teamModule as {
  fetchTeamData(
    id: string,
    tab: string,
    options?: Record<string, string>,
  ): Promise<Record<string, unknown> & { tabData: unknown }>;
};
const players = playerModule as {
  fetchPlayerData(id: string, tab: string): Promise<Record<string, unknown>>;
};
const rankings = rankingsModule as {
  fetchGroupStandings(): Promise<Record<string, unknown>>;
  fetchFifaRankings(): Promise<Record<string, unknown>>;
  fetchPlayerRankings(name: string, limit: number): Promise<Record<string, unknown>>;
  fetchKnockoutBracket(): Promise<Record<string, unknown>>;
};

const allTeams: Team[] = Object.entries(teamsData.groups).flatMap(
  ([group, entries]) =>
    entries.map((team) => ({
      group,
      ...team,
      isHost: "isHost" in team ? Boolean(team.isHost) : false,
    })),
) as Team[];

function now(): string {
  return new Date().toISOString();
}

function slugPart(value: string): string {
  return encodeURIComponent(value).replaceAll("%", "_");
}

async function resilient<T>(
  key: string,
  source: string,
  ttlMs: number,
  loader: () => Promise<T>,
): Promise<ServiceResult<T>> {
  const result = await cached(key, ttlMs, loader);
  return {
    data: result.data,
    source,
    updatedAt: now(),
    cached: result.cached,
    dataStale: false,
  };
}

export function getTournament() {
  const {
    tournament,
    tournamentEn,
    season,
    hostCountries,
    totalTeams,
    totalGroups,
    teamsPerGroup,
  } = teamsData;
  return {
    tournament,
    tournamentEn,
    season,
    hostCountries,
    totalTeams,
    totalGroups,
    teamsPerGroup,
  };
}

export function getTeams(): Team[] {
  return allTeams;
}

export function resolveTeam(input: string): Team | null {
  const decoded = decodeURIComponent(input);
  return (
    allTeams.find((team) => team.teamId === decoded) ||
    allTeams.find((team) => team.teamName === decoded) ||
    allTeams.find((team) => team.teamName.includes(decoded)) ||
    null
  );
}

export async function getSchedule(): Promise<ServiceResult<Match[]>> {
  return resilient("schedule/all", "baidu-sports", 45_000, async () => {
    const fresh = await schedule.fetchAllSchedule();
    return fresh.sort((a, b) =>
      `${a.date} ${a.time || ""}`.localeCompare(`${b.date} ${b.time || ""}`),
    );
  });
}

export async function getFilteredSchedule(filters: {
  date?: string | null;
  group?: string | null;
  team?: string | null;
  stage?: string | null;
  status?: string | null;
  limit?: number;
}): Promise<ServiceResult<Match[]>> {
  const result = await getSchedule();
  const data = result.data
    .filter((match) => !filters.date || match.date === filters.date)
    .filter((match) => !filters.group || match.group === filters.group.toUpperCase())
    .filter(
      (match) =>
        !filters.team ||
        match.homeTeam.includes(filters.team) ||
        match.awayTeam.includes(filters.team),
    )
    .filter((match) => !filters.stage || match.stage?.includes(filters.stage))
    .filter(
      (match) =>
        !filters.status ||
        match.statusId === filters.status ||
        match.status?.includes(filters.status),
    )
    .slice(0, filters.limit || 104);
  return { ...result, data };
}

const matchTabMap = {
  info: "分析",
  analysis: "分析",
  lineup: "阵容",
  live: "赛况",
  stats: "统计",
  odds: "指数",
} as const;

export async function getMatch(
  id: string,
  view: keyof typeof matchTabMap = "info",
): Promise<ServiceResult<Record<string, unknown>>> {
  const tab = matchTabMap[view];
  const result = await resilient(
    `matches/${slugPart(id)}/${view}`,
    "baidu-sports",
    view === "live" ? 30_000 : 180_000,
    () => matches.fetchMatchDetail(id, tab),
  );
  if (view !== "info") {
    const wrapped = result.data as { tabData?: Record<string, unknown> };
    return { ...result, data: wrapped.tabData || result.data };
  }
  return result;
}

const teamTabMap = {
  info: "资料",
  lineup: "阵容",
  schedule: "赛程",
  history: "历史成绩",
  stats: "数据",
} as const;

export async function getTeam(
  input: string,
  view: keyof typeof teamTabMap = "info",
): Promise<ServiceResult<Record<string, unknown>>> {
  const team = resolveTeam(input);
  if (!team) throw new NotFoundError("Team not found");
  const result = await resilient(
    `teams/${team.teamId}/${view}`,
    "baidu-sports",
    view === "schedule" ? 180_000 : 21_600_000,
    () =>
      teams.fetchTeamData(
        team.teamId,
        teamTabMap[view],
        view === "stats" ? { season: "2026", scope: "小组赛" } : undefined,
      ),
  );
  const wrapped = result.data as { tabData?: Record<string, unknown> };
  return {
    ...result,
    data: {
      identity: team,
      ...(wrapped.tabData || result.data),
    },
  };
}

const playerTabMap = {
  info: "资料",
  news: "动态",
  schedule: "赛程",
  ratings: "评分",
  stats: "数据",
} as const;

export async function getPlayer(
  id: string,
  view: keyof typeof playerTabMap = "info",
): Promise<ServiceResult<Record<string, unknown>>> {
  const result = await resilient(
    `players/${slugPart(id)}/${view}`,
    "baidu-sports",
    view === "news" ? 600_000 : 21_600_000,
    () => players.fetchPlayerData(id, playerTabMap[view]),
  );
  const wrapped = result.data as { tabData?: Record<string, unknown> };
  return { ...result, data: wrapped.tabData || result.data };
}

type IndexedPlayer = {
  playerId: string;
  playerName: string;
  teamId?: string;
  teamName?: string;
  position?: string;
  number?: string;
  avatar?: string;
};

function extractPlayers(value: unknown, identity: Team, found: Map<string, IndexedPlayer>) {
  if (Array.isArray(value)) {
    for (const item of value) extractPlayers(item, identity, found);
    return;
  }
  if (!value || typeof value !== "object") return;
  const record = value as Record<string, unknown>;
  const playerId = String(record.playerId || record.id || "");
  const playerName = String(record.playerName || record.name || "");
  if (
    playerId &&
    playerName &&
    /^[a-f0-9]{16,}$/i.test(playerId) &&
    !found.has(playerId)
  ) {
    found.set(playerId, {
      playerId,
      playerName,
      teamId: identity.teamId,
      teamName: identity.teamName,
      position: String(record.position || record.role || ""),
      number: String(record.number || record.num || ""),
      avatar: String(record.avatar || record.logo || "") || undefined,
    });
  }
  for (const child of Object.values(record)) {
    extractPlayers(child, identity, found);
  }
}

export async function getPlayerBasics(
  playerId: string,
): Promise<IndexedPlayer | null> {
  const result = await getPlayerIndex();
  const players = (result.data || []) as IndexedPlayer[];
  return players.find((player) => player.playerId === playerId) || null;
}

export async function getPlayerIndex(): Promise<ServiceResult<IndexedPlayer[]>> {
  return resilient("players/index", "baidu-sports", 86_400_000, async () => {
    const found = new Map<string, IndexedPlayer>();
    for (let index = 0; index < allTeams.length; index += 6) {
      const batch = allTeams.slice(index, index + 6);
      const results = await Promise.allSettled(
        batch.map((team) => getTeam(team.teamId, "lineup")),
      );
      results.forEach((result, resultIndex) => {
        if (result.status === "fulfilled") {
          extractPlayers(result.value.data, batch[resultIndex], found);
        }
      });
    }
    return Array.from(found.values()).sort((a, b) =>
      `${a.teamName || ""}${a.playerName}`.localeCompare(
        `${b.teamName || ""}${b.playerName}`,
        "zh-CN",
      ),
    );
  });
}

export async function getRankings(
  type: "standings" | "players" | "fifa" | "knockout",
  options: { category?: string; limit?: number } = {},
): Promise<ServiceResult<Record<string, unknown>>> {
  const loaders = {
    standings: () => rankings.fetchGroupStandings(),
    players: () =>
      rankings.fetchPlayerRankings(options.category || "进球", options.limit || 20),
    fifa: () => rankings.fetchFifaRankings(),
    knockout: () => rankings.fetchKnockoutBracket(),
  };
  return resilient(
    `rankings/${type}/${slugPart(options.category || "default")}`,
    "baidu-sports",
    180_000,
    loaders[type],
  );
}

export async function getDailyBriefing(date: string) {
  const [scheduleResult, standings] = await Promise.all([
    getFilteredSchedule({ date, limit: 24 }),
    getRankings("standings"),
  ]);
  const live = scheduleResult.data.filter((match) => match.statusId === "1");
  const focus = scheduleResult.data
    .slice()
    .sort((a, b) => Number(b.hot || 0) - Number(a.hot || 0))
    .slice(0, 3);
  return {
    date,
    matches: scheduleResult.data,
    live,
    focus,
    standings: standings.data,
  };
}

export async function getMatchReport(id: string) {
  const [info, lineup, live, stats, odds] = await Promise.allSettled([
    getMatch(id, "info"),
    getMatch(id, "lineup"),
    getMatch(id, "live"),
    getMatch(id, "stats"),
    getMatch(id, "odds"),
  ]);
  const value = (result: PromiseSettledResult<ServiceResult<Record<string, unknown>>>) =>
    result.status === "fulfilled" ? result.value.data : null;
  return {
    matchId: id,
    info: value(info),
    lineup: value(lineup),
    live: value(live),
    stats: value(stats),
    odds: value(odds),
  };
}

export async function getTeamOverview(input: string) {
  const team = resolveTeam(input);
  if (!team) throw new NotFoundError("Team not found");
  const [info, lineup, scheduleResult, standings] = await Promise.all([
    getTeam(team.teamId, "info"),
    getTeam(team.teamId, "lineup"),
    getFilteredSchedule({ team: team.teamName }),
    getRankings("standings"),
  ]);
  const nextMatch =
    scheduleResult.data.find((match) => match.statusId === "0") || null;
  return {
    identity: team,
    info: info.data,
    lineup: lineup.data,
    nextMatch,
    standings: standings.data,
  };
}

export async function searchWorldCup(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return { teams: [], matches: [], players: [] };
  const [scheduleResult, playerRankings] = await Promise.all([
    getSchedule(),
    getRankings("players", { limit: 50 }).catch(() => null),
  ]);
  const playerData = playerRankings?.data as
    | { players?: Array<Record<string, unknown>> }
    | undefined;
  return {
    teams: allTeams.filter((team) =>
      team.teamName.toLowerCase().includes(normalized),
    ),
    matches: scheduleResult.data
      .filter(
        (match) =>
          match.homeTeam.toLowerCase().includes(normalized) ||
          match.awayTeam.toLowerCase().includes(normalized),
      )
      .slice(0, 20),
    players: (playerData?.players || [])
      .filter((player) =>
        String(player.playerName || "").toLowerCase().includes(normalized),
      )
      .slice(0, 20),
  };
}

export async function getScheduleSummary() {
  const result = await getSchedule();
  const dates = Array.from(new Set(result.data.map((match) => match.date))).sort();
  const byStatus = result.data.reduce<Record<string, number>>((summary, match) => {
    const key = match.status || match.statusId || "unknown";
    summary[key] = (summary[key] || 0) + 1;
    return summary;
  }, {});
  const byStage = result.data.reduce<Record<string, number>>((summary, match) => {
    const key = match.stage || "未标注";
    summary[key] = (summary[key] || 0) + 1;
    return summary;
  }, {});
  return {
    dates,
    total: result.data.length,
    live: result.data.filter((match) => match.statusId === "1"),
    completed: result.data.filter((match) => match.statusId === "2").length,
    upcoming: result.data.filter((match) => match.statusId === "0").length,
    byStatus,
    byStage,
    meta: {
      source: result.source,
      updatedAt: result.updatedAt,
      cached: result.cached,
      dataStale: result.dataStale,
    },
  };
}

type StandingRow = {
  teamId?: string;
  teamName?: string;
  played?: string | number;
  winDrawLoss?: string;
  goals?: string;
  points?: string | number;
  status?: string;
  isQualified?: boolean;
  isRelegated?: boolean;
};

export async function getQualificationAnalysis(input: string) {
  const team = resolveTeam(input);
  if (!team) throw new NotFoundError("Team not found");
  const [standings, scheduleResult] = await Promise.all([
    getRankings("standings"),
    getFilteredSchedule({ team: team.teamName, limit: 10 }),
  ]);
  const groups = ((standings.data as { groups?: Array<{ list?: StandingRow[] }> }).groups || []);
  const group = groups[team.group.charCodeAt(0) - 65] || groups.find((candidate) =>
    candidate.list?.some((row) => row.teamId === team.teamId || row.teamName === team.teamName),
  );
  const rows = group?.list || [];
  const row = rows.find(
    (candidate) =>
      candidate.teamId === team.teamId || candidate.teamName === team.teamName,
  );
  const points = Number(row?.points || 0);
  const played = Number(row?.played || 0);
  const remainingMatches = scheduleResult.data.filter(
    (match) => match.statusId === "0",
  );
  const maxPoints = points + remainingMatches.length * 3;
  const sorted = rows
    .slice()
    .sort((a, b) => Number(b.points || 0) - Number(a.points || 0));
  const rank = sorted.findIndex(
    (candidate) =>
      candidate.teamId === team.teamId || candidate.teamName === team.teamName,
  ) + 1;

  return {
    team,
    group: team.group,
    current: {
      rank: rank || null,
      points,
      played,
      status: row?.status || "待定",
      isQualified: Boolean(row?.isQualified),
      isEliminated: Boolean(row?.isRelegated),
    },
    remainingMatches,
    mathematicalRange: {
      minimumPoints: points,
      maximumPoints: maxPoints,
    },
    groupTable: sorted,
    rule:
      "每组前两名和成绩最好的 8 支小组第三名晋级 32 强；同分排序仍需结合官方细则。",
    caveat:
      "这是基于当前积分和剩余场次的数学空间，不是穷举所有比分与跨组第三名比较后的官方结论。",
    source: standings.source,
    updatedAt: standings.updatedAt,
    dataStale: standings.dataStale || scheduleResult.dataStale,
  };
}

export async function refreshCoreSnapshots() {
  const core = await Promise.allSettled([
    getSchedule(),
    getRankings("standings"),
    getRankings("knockout"),
    getPlayerIndex(),
  ]);
  const scheduleResult = core[0];
  const completed =
    scheduleResult.status === "fulfilled"
      ? scheduleResult.value.data.filter((match) => match.statusId === "2").slice(-8)
      : [];
  const reports = await Promise.allSettled(
    completed.map((match) => getMatchReport(match.matchId)),
  );

  return [
    ...core.map((result, index) => ({
      name: ["schedule", "standings", "knockout", "player-index"][index],
      ok: result.status === "fulfilled",
      error: result.status === "rejected" ? String(result.reason) : undefined,
    })),
    {
      name: "completed-match-reports",
      ok: reports.every((result) => result.status === "fulfilled"),
      archived: reports.filter((result) => result.status === "fulfilled").length,
      attempted: reports.length,
    },
  ];
}

export type AnalysisPrediction = {
  sampleSize?: string;
  homeWinRate?: string;
  awayWinRate?: string;
  similarOddsHistory?: {
    homeWin?: string;
    draw?: string;
    awayWin?: string;
  };
};

export type AnalysisGuessOption = {
  name?: string;
  count?: string | number;
  percentage?: string;
};

export type AnalysisIntelligenceGroup = {
  title?: string;
  homeTeamPoints?: string[];
  awayTeamPoints?: string[];
};

export type AnalysisData = {
  prediction?: AnalysisPrediction;
  guess?: { title?: string; total?: number; options?: AnalysisGuessOption[] };
  intelligence?: AnalysisIntelligenceGroup[];
};

export type UpcomingPrediction = {
  match: Match;
  analysis: AnalysisData | null;
  narrative: string | null;
  scoreOdds: MatchScoreOdds | null;
};

export async function getUpcomingPredictions(limit = 8): Promise<UpcomingPrediction[]> {
  const schedule = await getFilteredSchedule({ status: "0", limit: 48 });
  const sorted = [...schedule.data].sort((a, b) =>
    `${a.date} ${a.time || ""}`.localeCompare(`${b.date} ${b.time || ""}`),
  );
  const upcoming = sorted.slice(0, limit);
  const analyses = await Promise.all(
    upcoming.map((match) =>
      safely(getMatch(match.matchId, "analysis"), null).then((result) =>
        result?.data ? (result.data as AnalysisData) : null,
      ),
    ),
  );
  const [narratives, scoreOdds] = await Promise.all([
    Promise.all(
      upcoming.map((match, index) =>
        getMatchNarrative(match, analyses[index]),
      ),
    ),
    Promise.all(
      upcoming.map((match) =>
        safely(
          getMatchScoreOdds(match.homeTeam, match.awayTeam),
          null,
        ),
      ),
    ),
  ]);
  return upcoming.map((match, index) => ({
    match,
    analysis: analyses[index],
    narrative: narratives[index],
    scoreOdds: scoreOdds[index],
  }));
}

export class NotFoundError extends Error {}
