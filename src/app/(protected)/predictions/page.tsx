import { PredictionCard, getPredictionInsight } from "@/components/prediction-card";
import { getUpcomingPredictions } from "@/lib/worldcup";
import { getAiConfiguration } from "@/lib/ai/provider";
import { safely } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function PredictionsPage() {
  const predictions = await safely(getUpcomingPredictions(8), []);
  const aiConfig = getAiConfiguration();
  const hasAnyAnalysis = predictions.some((item) => item.analysis);
  const hasAnyNarrative = predictions.some((item) => item.narrative);
  const insights = predictions.map((item) =>
    getPredictionInsight(item.analysis, item.match),
  );
  const highConfidenceCount = insights.filter(
    (insight) => insight.confidenceTone === "high",
  ).length;
  const strongest = insights
    .map((insight, index) => ({ insight, item: predictions[index] }))
    .filter(({ insight }) => insight.top)
    .sort((a, b) => (b.insight.top?.value || 0) - (a.insight.top?.value || 0))[0];
  const splitCount = insights.filter(
    (insight) => insight.fanSignal === "AI 与球迷有分歧",
  ).length;

  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">AI Match Predictions</p>
          <h1>AI 预测</h1>
          <p className="lede">
            聚合未来比赛的 AI 胜率预测、球迷投票与赛前情报，并由 AI 模型为每场比赛生成一句话解读。
          </p>
        </div>
      </header>

      <section className="prediction-section">
        <div className="section-title">
          <div>
            <p className="section-kicker">Upcoming fixtures</p>
            <h2>未来 {predictions.length} 场 · 胜负预测</h2>
          </div>
        </div>

        {predictions.length === 0 ? (
          <div className="empty">暂无即将开打的比赛，比赛临近时本页会同步赛前预测。</div>
        ) : (
          <>
            <div className="prediction-overview" aria-label="预测总览">
              <div>
                <span>待预测</span>
                <strong>{predictions.length}</strong>
                <em>场比赛</em>
              </div>
              <div>
                <span>高信心</span>
                <strong>{highConfidenceCount}</strong>
                <em>场</em>
              </div>
              <div>
                <span>最大热门</span>
                <strong>
                  {strongest?.insight.top
                    ? strongest.insight.top.side === "draw"
                      ? "平局"
                      : strongest.insight.top.team
                    : "待生成"}
                </strong>
                <em>
                  {strongest?.insight.top
                    ? `${strongest.insight.top.value}% · ${strongest.item.match.homeTeam} vs ${strongest.item.match.awayTeam}`
                    : "赛前样本不足"}
                </em>
              </div>
              <div>
                <span>分歧场次</span>
                <strong>{splitCount}</strong>
                <em>AI 与球迷不同向</em>
              </div>
            </div>

            <div className="prediction-card-grid">
              {predictions.map((item) => (
                <PredictionCard
                  key={item.match.matchId}
                  match={item.match}
                  analysis={item.analysis}
                  narrative={item.narrative}
                  scoreOdds={item.scoreOdds}
                />
              ))}
            </div>
          </>
        )}

        {predictions.length > 0 && !hasAnyAnalysis && (
          <div className="empty">
            本届比赛的赛前预测数据尚未生成（通常赛前 1-2 天会陆续上线），可先点进单场比赛查看赛况与阵容。
          </div>
        )}
      </section>

      <section className="data-section">
        <p className="content-kicker">Notes</p>
        <h2>关于 AI 预测</h2>
        <p className="lede">
          胜率数字来自百度体育相似赔率历史样本（通常 50+ 场）统计，并非未来结果的保证；
          {aiConfig.configured && hasAnyNarrative
            ? `"AI 解读"由 ${aiConfig.provider}/${aiConfig.model} 实时生成，仅供参考。`
            : "AI 解读需要配置大模型 API 才会显示。"}
          球迷投票反映社区情绪，不构成投注建议。
        </p>
      </section>
    </>
  );
}
