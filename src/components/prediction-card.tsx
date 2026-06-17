import Link from "next/link";
import { Flag } from "@/components/flag";
import type { AnalysisData, AnalysisIntelligenceGroup } from "@/lib/worldcup";
import type { MatchScoreOdds, ScoreOddsPick } from "@/lib/sporttery";
import type { Match } from "@/lib/types";

type Props = {
  match: Match;
  analysis: AnalysisData | null;
  narrative?: string | null;
  scoreOdds?: MatchScoreOdds | null;
};

function parsePercent(value: string | undefined): number {
  if (!value) return 0;
  const cleaned = String(value).replace("%", "").trim();
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

type PredictionSide = "home" | "draw" | "away";

type PredictionRate = {
  side: PredictionSide;
  label: string;
  team: string;
  value: number;
};

type PredictionInsight = {
  rates: PredictionRate[];
  top: PredictionRate | null;
  confidence: "高" | "中" | "低";
  confidenceTone: "high" | "medium" | "low";
  risk: string;
  fanSignal: string | null;
  sample: string;
};

function getRates(analysis: AnalysisData | null, match: Match): PredictionRate[] {
  const prediction = analysis?.prediction;
  const homePct = parsePercent(prediction?.homeWinRate);
  const drawPct = prediction?.similarOddsHistory?.draw
    ? parsePercent(prediction.similarOddsHistory.draw)
    : Math.max(0, 100 - homePct - parsePercent(prediction?.awayWinRate));
  const awayPct = parsePercent(prediction?.awayWinRate);

  return [
    { side: "home", label: "主胜", team: match.homeTeam, value: homePct },
    { side: "draw", label: "平局", team: "平局", value: drawPct },
    { side: "away", label: "客胜", team: match.awayTeam, value: awayPct },
  ];
}

function buildRiskText(analysis: AnalysisData | null, top: PredictionRate | null, match: Match) {
  const intel = analysis?.intelligence?.[0];
  const homePoint = intel?.homeTeamPoints?.[0];
  const awayPoint = intel?.awayTeamPoints?.[0];

  if (!top) return "赛前样本不足，建议临场关注阵容与盘口变化。";
  if (top.side === "home" && awayPoint) return awayPoint;
  if (top.side === "away" && homePoint) return homePoint;
  if (top.side === "draw") return homePoint || awayPoint || "双方胜率接近，平局倾向需要结合临场首发判断。";

  const rival = top.side === "home" ? match.awayTeam : match.homeTeam;
  return `警惕${rival}的临场状态与反击效率。`;
}

export function getPredictionInsight(
  analysis: AnalysisData | null,
  match: Match,
): PredictionInsight {
  const rates = getRates(analysis, match);
  const hasPrediction = rates.some((rate) => rate.value > 0);
  const sorted = [...rates].sort((a, b) => b.value - a.value);
  const top = hasPrediction ? sorted[0] : null;
  const gap = top ? top.value - (sorted[1]?.value || 0) : 0;
  const confidenceTone =
    top && top.value >= 62 && gap >= 25 ? "high" : top && top.value >= 48 && gap >= 14 ? "medium" : "low";
  const confidence = confidenceTone === "high" ? "高" : confidenceTone === "medium" ? "中" : "低";
  const guessOptions = analysis?.guess?.options || [];
  const fanTopIndex = guessOptions
    .slice(0, 3)
    .map((option, index) => ({ index, value: parsePercent(option.percentage) }))
    .sort((a, b) => b.value - a.value)[0]?.index;
  const sideIndex: Record<PredictionSide, number> = { home: 0, draw: 1, away: 2 };
  const fanSignal =
    top && fanTopIndex !== undefined
      ? fanTopIndex === sideIndex[top.side]
        ? "AI 与球迷一致"
        : "AI 与球迷有分歧"
      : null;

  return {
    rates,
    top,
    confidence,
    confidenceTone,
    risk: buildRiskText(analysis, top, match),
    fanSignal,
    sample: analysis?.prediction?.sampleSize
      ? `样本 ${analysis.prediction.sampleSize} 场`
      : "相似赔率历史样本",
  };
}

function PredictionSummary({
  insight,
}: {
  insight: PredictionInsight;
}) {
  if (!insight.top) {
    return (
      <div className="prediction-summary prediction-summary--empty">
        <span>AI 倾向</span>
        <strong>等待赛前样本</strong>
      </div>
    );
  }

  const pickText =
    insight.top.side === "draw"
      ? "平局"
      : `${insight.top.team}${insight.top.side === "home" ? "胜" : "胜"}`;

  return (
    <div className="prediction-summary">
      <div>
        <span>AI 倾向</span>
        <strong>{pickText}</strong>
      </div>
      <div>
        <span>信心</span>
        <strong className={`confidence confidence--${insight.confidenceTone}`}>
          {insight.confidence}
        </strong>
      </div>
      {insight.fanSignal && <em>{insight.fanSignal}</em>}
    </div>
  );
}

function PredictionBar({ insight }: { insight: PredictionInsight }) {
  const [homeRate, drawRate, awayRate] = insight.rates;
  const hasPrediction = insight.rates.some((rate) => rate.value > 0);

  if (!hasPrediction) {
    return (
      <p className="prediction-empty">赛前预测数据暂未生成，比赛临近时会同步。</p>
    );
  }

  const total = insight.rates.reduce((sum, rate) => sum + rate.value, 0) || 1;
  const home = (homeRate.value / total) * 100;
  const draw = (drawRate.value / total) * 100;
  const away = (awayRate.value / total) * 100;

  return (
    <div className="prediction-bar">
      <div className="prediction-bar-track" role="img" aria-label={`主胜 ${homeRate.value}% · 平 ${drawRate.value}% · 客胜 ${awayRate.value}%`}>
        <span className="prediction-bar-fill prediction-bar-fill--home" style={{ width: `${home}%` }} />
        <span className="prediction-bar-fill prediction-bar-fill--draw" style={{ width: `${draw}%` }} />
        <span className="prediction-bar-fill prediction-bar-fill--away" style={{ width: `${away}%` }} />
      </div>
      <div className="prediction-bar-labels">
        {insight.rates.map((rate) => (
          <span
            key={rate.side}
            className={rate.side === insight.top?.side ? "is-leading" : undefined}
          >
            <em className={`dot dot-${rate.side}`} />
            {rate.label} <strong>{rate.value}%</strong>
          </span>
        ))}
        <span className="prediction-sample">{insight.sample}</span>
      </div>
    </div>
  );
}

function GuessBar({ analysis }: { analysis: AnalysisData | null }) {
  const options = analysis?.guess?.options || [];
  if (!options.length) return null;
  const total = options.reduce(
    (sum, option) => sum + parsePercent(option.percentage),
    0,
  ) || 1;
  const home = options[0];
  const draw = options[1];
  const away = options[2];
  return (
    <div className="prediction-guess">
      <p className="content-kicker">球迷投票 · {analysis?.guess?.total || 0} 人参与</p>
      <div className="prediction-bar-track prediction-bar-track--mini">
        {options.slice(0, 3).map((option, index) => {
          const pct = parsePercent(option.percentage);
          const width = (pct / total) * 100;
          const variant =
            index === 0 ? "home" : index === 1 ? "draw" : "away";
          return (
            <span
              key={index}
              className={`prediction-bar-fill prediction-bar-fill--${variant}`}
              style={{ width: `${width}%` }}
              title={`${option.name || ""} ${option.percentage || ""}`}
            />
          );
        })}
      </div>
      <div className="prediction-guess-labels">
        <span>{home?.name || "胜"} <strong>{home?.percentage || "—"}</strong></span>
        {draw && <span>{draw.name || "平"} <strong>{draw.percentage || "—"}</strong></span>}
        {away && <span>{away.name || "负"} <strong>{away.percentage || "—"}</strong></span>}
      </div>
    </div>
  );
}

function IntelStrip({ analysis }: { analysis: AnalysisData | null }) {
  const intel = analysis?.intelligence || [];
  if (!intel.length) return null;
  const group: AnalysisIntelligenceGroup = intel[0];
  const homePoint = group.homeTeamPoints?.[0];
  const awayPoint = group.awayTeamPoints?.[0];
  if (!homePoint && !awayPoint) return null;
  return (
    <div className="prediction-intel">
      {homePoint && (
        <p>
          <span className="intel-tag intel-tag--home">主队</span>
          {homePoint}
        </p>
      )}
      {awayPoint && (
        <p>
          <span className="intel-tag intel-tag--away">客队</span>
          {awayPoint}
        </p>
      )}
    </div>
  );
}

function ScoreOddsStrip({ scoreOdds }: { scoreOdds: MatchScoreOdds | null | undefined }) {
  const picks = scoreOdds?.picks || [];
  if (!picks.length) return null;
  const top = picks[0];
  const rest = picks.slice(1);
  return (
    <div className="prediction-score-odds">
      <p className="content-kicker">竞彩热门比分 · 市场共识</p>
      <div className="prediction-score-odds-main">
        <span className="score-odds-top">{top.label}</span>
        <span className="score-odds-top-value">@{top.odds.toFixed(2)}</span>
      </div>
      {rest.length > 0 && (
        <div className="prediction-score-odds-rest">
          {rest.map((pick: ScoreOddsPick) => (
            <span key={pick.label} className="score-odds-alt">
              <span className="score-odds-alt-label">{pick.label}</span>
              <span className="score-odds-alt-value">@{pick.odds.toFixed(2)}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function PredictionCard({ match, analysis, narrative, scoreOdds }: Props) {
  const href = `/matches/${encodeURIComponent(match.matchId)}?view=analysis`;
  const insight = getPredictionInsight(analysis, match);
  return (
    <article className="card prediction-card">
      <div className="prediction-card-head">
        <span className="badge">{match.status || "未开始"}</span>
        <span className="prediction-card-time">
          {match.date} · {match.time || "待定"}
        </span>
        <span className="prediction-card-stage">
          {match.stage || (match.group ? `${match.group} 组` : "世界杯")}
        </span>
      </div>
      <div className="prediction-card-teams">
        <span className="team-cell">
          <Flag team={match.homeTeam} size={28} />
          <strong>{match.homeTeam}</strong>
        </span>
        <span className="vs">VS</span>
        <span className="team-cell">
          <Flag team={match.awayTeam} size={28} />
          <strong>{match.awayTeam}</strong>
        </span>
      </div>
      <PredictionSummary insight={insight} />
      <PredictionBar insight={insight} />
      <div className="prediction-risk">
        <span>风险点</span>
        <p>{insight.risk}</p>
      </div>
      <details className="prediction-details">
        <summary>展开完整情报</summary>
        <div className="prediction-details-body">
          {narrative && (
            <div className="prediction-narrative">
              <p className="content-kicker">AI 解读</p>
              <p className="prediction-narrative-text">{narrative}</p>
            </div>
          )}
          <ScoreOddsStrip scoreOdds={scoreOdds} />
          <GuessBar analysis={analysis} />
          <IntelStrip analysis={analysis} />
        </div>
      </details>
      <Link href={href} className="prediction-card-cta">查看完整分析 →</Link>
    </article>
  );
}
