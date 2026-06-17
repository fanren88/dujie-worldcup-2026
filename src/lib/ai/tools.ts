import { tool } from "ai";
import { z } from "zod";
import {
  getDailyBriefing,
  getFilteredSchedule,
  getMatch,
  getMatchReport,
  getPlayer,
  getQualificationAnalysis,
  getRankings,
  getTeamOverview,
  searchWorldCup,
} from "@/lib/worldcup";

function envelope<T>(
  data: T,
  meta?: {
    source?: string;
    updatedAt?: string;
    cached?: boolean;
    dataStale?: boolean;
  },
) {
  return {
    data,
    source: meta?.source || "haizei-worldcup-2026",
    updatedAt: meta?.updatedAt || new Date().toISOString(),
    cached: meta?.cached || false,
    dataStale: meta?.dataStale || false,
  };
}

export const worldCupTools = {
  searchWorldCup: tool({
    description: "按中文关键词搜索球队、比赛和球员，返回规范化 ID。",
    inputSchema: z.object({ query: z.string().min(1).max(80) }),
    execute: async ({ query }) => envelope(await searchWorldCup(query)),
  }),
  schedule: tool({
    description: "查询或筛选世界杯赛程，可按日期、球队、小组、阶段和状态筛选。",
    inputSchema: z.object({
      date: z.string().optional(),
      team: z.string().optional(),
      group: z.string().optional(),
      stage: z.string().optional(),
      status: z.string().optional(),
      limit: z.number().int().min(1).max(30).default(20),
    }),
    execute: async (filters) => {
      const result = await getFilteredSchedule(filters);
      return envelope(result.data, result);
    },
  }),
  dailyBriefing: tool({
    description: "获取指定日期的赛程、直播、焦点比赛和积分榜摘要。",
    inputSchema: z.object({ date: z.string() }),
    execute: async ({ date }) => envelope(await getDailyBriefing(date)),
  }),
  matchReport: tool({
    description: "获取单场比赛信息、阵容、事件、技术统计和指数的组合报告。",
    inputSchema: z.object({ matchId: z.string().min(1).max(100) }),
    execute: async ({ matchId }) => envelope(await getMatchReport(matchId)),
  }),
  matchAnalysis: tool({
    description: "获取百度体育提供的赛前分析、情报、交锋和预测字段。",
    inputSchema: z.object({ matchId: z.string().min(1).max(100) }),
    execute: async ({ matchId }) => {
      const result = await getMatch(matchId, "analysis");
      return envelope(result.data, result);
    },
  }),
  teamOverview: tool({
    description: "获取球队资料、阵容、排名和下一场比赛。",
    inputSchema: z.object({ team: z.string().min(1).max(80) }),
    execute: async ({ team }) => envelope(await getTeamOverview(team)),
  }),
  player: tool({
    description: "按球员 ID 获取资料、新闻、赛程、评分或统计。",
    inputSchema: z.object({
      playerId: z.string().min(1).max(100),
      view: z
        .enum(["info", "news", "schedule", "ratings", "stats"])
        .default("info"),
    }),
    execute: async ({ playerId, view }) => {
      const result = await getPlayer(playerId, view);
      return envelope(result.data, result);
    },
  }),
  rankings: tool({
    description: "获取小组积分、球员榜、FIFA 排名或淘汰赛路径。",
    inputSchema: z.object({
      type: z.enum(["standings", "players", "fifa", "knockout"]),
      category: z.string().optional(),
      limit: z.number().int().min(1).max(30).default(20),
    }),
    execute: async ({ type, category, limit }) => {
      const result = await getRankings(type, { category, limit });
      return envelope(result.data, result);
    },
  }),
  qualificationAnalysis: tool({
    description: "分析某支球队当前小组排名、剩余比赛和数学出线空间。",
    inputSchema: z.object({ team: z.string().min(1).max(80) }),
    execute: async ({ team }) => envelope(await getQualificationAnalysis(team)),
  }),
};
