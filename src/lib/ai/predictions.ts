import { generateText } from "ai";
import { getAiConfiguration, getLanguageModel } from "@/lib/ai/provider";
import { cached } from "@/lib/cache";
import { safely } from "@/lib/ui";
import type { AnalysisData } from "@/lib/worldcup";
import type { Match } from "@/lib/types";

const NARRATIVE_TTL_MS = 60 * 60 * 1000;

type NarrativeInput = {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  stage?: string;
  date: string;
  time?: string;
};

type NarrativePayload = NarrativeInput & {
  prediction?: AnalysisData["prediction"];
  intelligence?: AnalysisData["intelligence"];
  guess?: AnalysisData["guess"];
};

function buildPrompt(payload: NarrativePayload): string {
  const lines: string[] = [];
  lines.push(
    `比赛：${payload.homeTeam} vs ${payload.awayTeam}（${payload.stage || "世界杯"}，${payload.date} ${payload.time || ""}）`,
  );

  const prediction = payload.prediction;
  if (prediction) {
    const odds = prediction.similarOddsHistory || {};
    lines.push(
      `相似赔率预测（样本 ${prediction.sampleSize || "未知"} 场）：主胜 ${prediction.homeWinRate || "—"} / 平 ${odds.draw || "—"} / 客胜 ${prediction.awayWinRate || "—"}`,
    );
  }

  const intel = payload.intelligence || [];
  for (const group of intel.slice(0, 2)) {
    const title = group.title || "情报";
    const home = (group.homeTeamPoints || []).slice(0, 1).join("；");
    const away = (group.awayTeamPoints || []).slice(0, 1).join("；");
    if (home) lines.push(`主队${title}：${home}`);
    if (away) lines.push(`客队${title}：${away}`);
  }

  const guessOptions = payload.guess?.options || [];
  if (guessOptions.length) {
    lines.push(
      `球迷投票：${guessOptions.map((o) => `${o.name} ${o.percentage}`).join(" / ")}`,
    );
  }

  return `${lines.join("\n")}

任务：基于以上数据，用 1-2 句话（共 50-90 个汉字）给新手球迷写一段"怎么看这场"的解读。

要求：
- 第一句点明强弱势和最值得关注的数据点（胜率/情报/投票任选）
- 第二句给出"看点"或"爆冷可能"的方向暗示
- 口语化，避免"基于数据""根据样本"这种元描述
- 不要罗列数字（数字已经显示在卡片上了），要做"翻译"和"判断"
- 直接输出解读文本，不要前缀标签、不要引号、不要 emoji、不要换行`;
}

export async function generateMatchNarrative(
  payload: NarrativePayload,
): Promise<string | null> {
  if (!getAiConfiguration().configured) return null;

  const key = `ai/narrative/v2/${payload.matchId}`;
  try {
    const result = await cached(key, NARRATIVE_TTL_MS, async () => {
      const { text } = await generateText({
        model: getLanguageModel(),
        prompt: buildPrompt(payload),
        temperature: 0.4,
        maxOutputTokens: 500,
        abortSignal: AbortSignal.timeout(20_000),
      });
      return (text || "").trim();
    });
    return result.data || null;
  } catch (error) {
    console.error(JSON.stringify({
      level: "error",
      event: "ai_narrative_failure",
      matchId: payload.matchId,
      message: error instanceof Error ? error.message : String(error),
    }));
    return null;
  }
}

export async function getMatchNarrative(
  match: Match,
  analysis: AnalysisData | null,
): Promise<string | null> {
  const payload: NarrativePayload = {
    matchId: match.matchId,
    homeTeam: match.homeTeam,
    awayTeam: match.awayTeam,
    stage: match.stage || (match.group ? `${match.group} 组` : undefined),
    date: match.date,
    time: match.time,
    prediction: analysis?.prediction,
    intelligence: analysis?.intelligence,
    guess: analysis?.guess,
  };
  return safely(generateMatchNarrative(payload), null);
}
