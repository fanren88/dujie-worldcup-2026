import { cached } from "@/lib/cache";
import { getRandomMobileUserAgent } from "@/lib/user-agents";

const API_BASE = "https://webapi.sporttery.cn/gateway/uniform";

type UnknownRecord = Record<string, unknown>;

export const POOL_CODES = ["had", "hhad", "crs", "ttg", "hafu", "hilo"] as const;
export type PoolCode = (typeof POOL_CODES)[number];

export const POOL_NAMES: Record<PoolCode, string> = {
  had: "胜平负",
  hhad: "让球胜平负",
  crs: "比分",
  ttg: "总进球",
  hafu: "半全场",
  hilo: "大小球",
};

export const CRS_AWAY_KEYS: ReadonlyArray<readonly [string, string]> = [
  ["0:1", "s00s01"],
  ["0:2", "s00s02"],
  ["1:2", "s01s02"],
  ["0:3", "s00s03"],
  ["1:3", "s01s03"],
  ["2:3", "s02s03"],
  ["0:4", "s00s04"],
  ["1:4", "s01s04"],
  ["2:4", "s02s04"],
  ["0:5", "s00s05"],
  ["1:5", "s01s05"],
  ["2:5", "s02s05"],
  ["客胜其他", "s1sa"],
];

export const CRS_DRAW_KEYS: ReadonlyArray<readonly [string, string]> = [
  ["0:0", "s00s00"],
  ["1:1", "s01s01"],
  ["2:2", "s02s02"],
  ["3:3", "s03s03"],
  ["平其他", "s1sd"],
];

export const CRS_HOME_KEYS: ReadonlyArray<readonly [string, string]> = [
  ["1:0", "s01s00"],
  ["2:0", "s02s00"],
  ["2:1", "s02s01"],
  ["3:0", "s03s00"],
  ["3:1", "s03s01"],
  ["3:2", "s03s02"],
  ["4:0", "s04s00"],
  ["4:1", "s04s01"],
  ["4:2", "s04s02"],
  ["5:0", "s05s00"],
  ["5:1", "s05s01"],
  ["5:2", "s05s02"],
  ["主胜其他", "s1sh"],
];

export const HAFU_KEYS: ReadonlyArray<readonly [string, string, string]> = [
  ["胜胜", "hh", "hhf"],
  ["胜平", "hd", "hdf"],
  ["胜负", "ha", "haf"],
  ["平胜", "dh", "dhf"],
  ["平平", "dd", "ddf"],
  ["平负", "da", "daf"],
  ["负胜", "ah", "ahf"],
  ["负平", "ad", "adf"],
  ["负负", "aa", "aaf"],
];

export const TTG_KEYS: ReadonlyArray<readonly [string, string]> = [
  ["0", "s0"],
  ["1", "s1"],
  ["2", "s2"],
  ["3", "s3"],
  ["4", "s4"],
  ["5", "s5"],
  ["6", "s6"],
  ["7+", "s7"],
];

export type SportteryPool = {
  poolCode: string;
  name: string;
  goalLine?: string;
  homeWin?: string;
  draw?: string;
  awayWin?: string;
  homeTrend?: string;
  drawTrend?: string;
  awayTrend?: string;
  scores?: Record<string, string>;
  scoreTrends?: Record<string, string>;
  goals?: Record<string, string>;
  options?: Record<string, string>;
  optionsTrends?: Record<string, string>;
  over?: string;
  under?: string;
  overTrend?: string;
  underTrend?: string;
  single?: string | number;
  cbt?: string | number;
};

export type SportteryMatch = {
  matchId: string;
  matchNum: string;
  league: string;
  homeTeam: string;
  awayTeam: string;
  homeRank: string;
  awayRank: string;
  date: string;
  time: string;
  status: string;
  pools: SportteryPool[];
};

export type SportteryHistoryEntry = {
  h: string;
  d: string;
  a: string;
  hTrend: string;
  dTrend: string;
  aTrend: string;
  updateDate: string;
  updateTime: string;
};

async function fetchValue(path: string): Promise<UnknownRecord> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "User-Agent": getRandomMobileUserAgent(),
      Referer: "https://m.sporttery.cn/",
      Accept: "application/json",
      "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    },
    signal: AbortSignal.timeout(12_000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Sporttery upstream returned ${response.status}`);
  const payload = (await response.json()) as {
    success: boolean;
    value?: UnknownRecord;
    errorMessage?: string;
  };
  if (!payload.success || !payload.value) {
    throw new Error(payload.errorMessage || "Sporttery upstream failed");
  }
  return payload.value;
}

function str(value: unknown): string {
  return value === undefined || value === null ? "" : String(value);
}

function pickOddsMap(
  odds: UnknownRecord,
  keys: ReadonlyArray<readonly [string, string]>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [label, key] of keys) {
    const v = odds[key];
    if (v !== undefined && v !== null && v !== "") out[label] = String(v);
  }
  return out;
}

function parsePool(
  code: string,
  poolData: UnknownRecord,
  odds: UnknownRecord | undefined,
): SportteryPool | null {
  if (!odds) return null;
  const pool: SportteryPool = {
    poolCode: code,
    name: POOL_NAMES[code as PoolCode] || code,
    single: str(poolData.single),
    cbt: str(poolData.cbtValue),
  };

  if (code === "had" || code === "hhad") {
    return {
      ...pool,
      goalLine: str(odds.goalLine) || (code === "hhad" ? "让球" : ""),
      homeWin: str(odds.h),
      draw: str(odds.d),
      awayWin: str(odds.a),
      homeTrend: str(odds.hf),
      drawTrend: str(odds.df),
      awayTrend: str(odds.af),
    };
  }

  if (code === "crs") {
    const scores: Record<string, string> = {};
    const scoreTrends: Record<string, string> = {};
    for (const keys of [CRS_AWAY_KEYS, CRS_DRAW_KEYS, CRS_HOME_KEYS]) {
      for (const [label, key] of keys) {
        const v = odds[key];
        if (v !== undefined && v !== null && v !== "") {
          scores[label] = String(v);
          const tf = odds[`${key}f`];
          scoreTrends[label] = tf === undefined ? "" : String(tf);
        }
      }
    }
    return { ...pool, scores, scoreTrends };
  }

  if (code === "ttg") {
    return { ...pool, goals: pickOddsMap(odds, TTG_KEYS) };
  }

  if (code === "hafu") {
    const options: Record<string, string> = {};
    const optionsTrends: Record<string, string> = {};
    for (const [label, oddsKey, trendKey] of HAFU_KEYS) {
      options[label] = str(odds[oddsKey]);
      optionsTrends[label] = str(odds[trendKey]);
    }
    return { ...pool, options, optionsTrends };
  }

  if (code === "hilo") {
    return {
      ...pool,
      goalLine: str(odds.goalLine),
      over: str(odds.h),
      under: str(odds.l),
      overTrend: str(odds.hf),
      underTrend: str(odds.lf),
    };
  }

  return null;
}

function findMatchList(value: UnknownRecord): UnknownRecord[] {
  const grouped = value.matchInfoList;
  if (Array.isArray(grouped)) {
    return grouped.flatMap((league) =>
      Array.isArray((league as UnknownRecord).subMatchList)
        ? ((league as UnknownRecord).subMatchList as UnknownRecord[])
        : [],
    );
  }
  return Array.isArray(value.matchList) ? (value.matchList as UnknownRecord[]) : [];
}

export function normalizeSporttery(value: UnknownRecord): SportteryMatch[] {
  return findMatchList(value).map((match) => {
    const poolList = Array.isArray(match.poolList)
      ? (match.poolList as UnknownRecord[])
      : [];
    const pools = poolList
      .map((item) => {
        const code = String(item.poolCode || "").toLowerCase();
        const odds = match[code] as UnknownRecord | undefined;
        return parsePool(code, item, odds);
      })
      .filter((pool): pool is SportteryPool => Boolean(pool));
    return {
      matchId: String(match.matchId || ""),
      matchNum: String(match.matchNumStr || ""),
      league: String(match.leagueAllName || match.leagueAbbName || ""),
      homeTeam: String(match.homeTeamAllName || ""),
      awayTeam: String(match.awayTeamAllName || ""),
      homeRank: String(match.homeRank || ""),
      awayRank: String(match.awayRank || ""),
      date: String(match.matchDate || ""),
      time: String(match.matchTime || ""),
      status: String(match.matchStatus || ""),
      pools,
    };
  });
}

export function normalizeSportteryHistory(
  value: UnknownRecord,
  poolCode: string,
): SportteryHistoryEntry[] {
  const list = (value[`${poolCode}List`] as UnknownRecord[] | undefined) || [];
  return list.map((item) => ({
    h: str(item.h),
    d: str(item.d),
    a: str(item.a),
    hTrend: str(item.hf),
    dTrend: str(item.df),
    aTrend: str(item.af),
    updateDate: str(item.updateDate),
    updateTime: str(item.updateTime),
  }));
}

export async function getSportteryOdds(filters: {
  team?: string;
  date?: string;
  worldCupOnly?: boolean;
} = {}) {
  const result = await cached("sporttery/current", 60_000, async () =>
    fetchValue("/football/getMatchCalculatorV1.qry?channel=mchannel"),
  );
  const matches = normalizeSporttery(result.data)
    .filter((match) => !filters.worldCupOnly || match.league.includes("世界杯"))
    .filter(
      (match) =>
        !filters.team ||
        match.homeTeam.includes(filters.team) ||
        match.awayTeam.includes(filters.team),
    )
    .filter((match) => !filters.date || match.date === filters.date);
  return { ...result, data: matches };
}

export async function getSportteryHistory(matchId: string, poolCode: string) {
  return cached(`sporttery/history/${matchId}/${poolCode}`, 300_000, () =>
    fetchValue(
      `/football/getOddsHistoryV1.qry?matchId=${encodeURIComponent(matchId)}&poolCode=${encodeURIComponent(poolCode)}`,
    ),
  );
}

export type ScoreOddsPick = {
  label: string;
  odds: number;
  trend: string;
};

export type MatchScoreOdds = {
  homeTeam: string;
  awayTeam: string;
  picks: ScoreOddsPick[];
  updatedAt: string;
};

function normalizeTeamName(name: string): string {
  return name
    .replace(/国家男子足球队|国家足球队|国家队|男子足球队|足球队/g, "")
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/民主共和国|共和国/g, "")
    .trim();
}

export async function getMatchScoreOdds(
  homeTeam: string,
  awayTeam: string,
  limit = 3,
): Promise<MatchScoreOdds | null> {
  const result = await getSportteryOdds({ worldCupOnly: true });
  const home = normalizeTeamName(homeTeam);
  const away = normalizeTeamName(awayTeam);
  if (!home || !away) return null;
  const match = result.data.find((item) => {
    const h = normalizeTeamName(item.homeTeam);
    const a = normalizeTeamName(item.awayTeam);
    if (!h || !a) return false;
    const homeHit = h.includes(home) || home.includes(h);
    const awayHit = a.includes(away) || away.includes(a);
    return homeHit && awayHit;
  });
  if (!match) return null;
  const crs = match.pools.find((pool) => pool.poolCode === "crs");
  if (!crs?.scores) return null;
  const picks = Object.entries(crs.scores)
    .map(([label, value]) => {
      const odds = Number(value);
      return {
        label,
        odds,
        trend: crs.scoreTrends?.[label] || "",
      };
    })
    .filter((entry) => Number.isFinite(entry.odds) && entry.odds > 0)
    .sort((a, b) => a.odds - b.odds)
    .slice(0, limit);
  if (!picks.length) return null;
  return {
    homeTeam: match.homeTeam,
    awayTeam: match.awayTeam,
    picks,
    updatedAt: new Date().toISOString(),
  };
}
