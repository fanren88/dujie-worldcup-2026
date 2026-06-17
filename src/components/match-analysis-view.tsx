import {
  MatchScoreboard,
  type LineupData,
  type MatchInfo,
  type VenueData,
} from "@/components/match-parts";

type IntelligenceGroup = {
  title?: string;
  homeTeamPoints?: string[];
  awayTeamPoints?: string[];
};

type ProbabilityItem = { name?: string; value?: string };
type HistoryRecordMatch = Record<string, unknown>;
type HistoryRecord = {
  title?: string;
  probability?: ProbabilityItem[];
  matches?: HistoryRecordMatch[];
};

type GuessOption = { name?: string; percent?: string; count?: string | number };

type Prediction = {
  sampleSize?: string;
  homeWinRate?: string;
  awayWinRate?: string;
  drawRate?: string;
  similarOddsHistory?: Record<string, unknown>;
};

type MatchAnalysisData = MatchInfo & {
  lineup?: LineupData;
  venue?: VenueData;
  intelligence?: IntelligenceGroup[];
  records?: HistoryRecord[];
  prediction?: Prediction;
  guess?: { options?: GuessOption[] };
};

function asString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function IntelligenceSection({ intel }: { intel: IntelligenceGroup[] }) {
  if (!intel.length) return null;
  return (
    <section className="data-section">
      <h2>赛前情报</h2>
      <div className="intel-grid">
        {intel.map((group, index) => (
          <div className="intel-card" key={index}>
            <h3>{group.title || "情报"}</h3>
            {group.homeTeamPoints && group.homeTeamPoints.length > 0 && (
              <div className="intel-side">
                <p className="content-kicker">{group.title?.includes("不利") ? "主队隐忧" : "主队利好"}</p>
                <ul>
                  {group.homeTeamPoints.map((point, i) => (
                    <li key={i}>{point}</li>
                  ))}
                </ul>
              </div>
            )}
            {group.awayTeamPoints && group.awayTeamPoints.length > 0 && (
              <div className="intel-side">
                <p className="content-kicker">{group.title?.includes("不利") ? "客队隐忧" : "客队利好"}</p>
                <ul>
                  {group.awayTeamPoints.map((point, i) => (
                    <li key={i}>{point}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function RecordsSection({ records }: { records: HistoryRecord[] }) {
  if (!records.length) return null;
  return (
    <section className="data-section">
      <h2>历史战绩</h2>
      <div className="records-grid">
        {records.map((record, index) => {
          const matches = record.matches || [];
          const probability = record.probability || [];
          return (
            <div className="record-card" key={index}>
              <h3>{record.title || "战绩"}</h3>
              {probability.length > 0 && (
                <div className="record-prob">
                  {probability.map((prob, i) => (
                    <span key={i}>
                      <em>{asString(prob.name)}</em>
                      <strong>{asString(prob.value)}</strong>
                    </span>
                  ))}
                </div>
              )}
              {matches.length > 0 && (
                <ul className="record-matches">
                  {matches.slice(0, 6).map((match, i) => {
                    const text = asString(
                      match.text || match.score || match.result,
                    );
                    return <li key={i}>{text}</li>;
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function PredictionSection({ prediction }: { prediction?: Prediction }) {
  if (!prediction) return null;
  const rates: Array<{ label: string; value?: string }> = [
    { label: "主胜", value: prediction.homeWinRate },
    { label: "平局", value: prediction.drawRate },
    { label: "客胜", value: prediction.awayWinRate },
  ];
  const hasRates = rates.some((rate) => rate.value);
  if (!hasRates && !prediction.sampleSize) return null;
  return (
    <section className="data-section">
      <h2>相似赔率预测</h2>
      {prediction.sampleSize && (
        <p className="lede">基于 {prediction.sampleSize} 场相似赔率的历史样本。</p>
      )}
      {hasRates && (
        <div className="prediction-grid">
          {rates.map((rate) => {
            const value = num(rate.value);
            return (
              <div className="prediction-cell" key={rate.label}>
                <strong style={{ fontSize: clampSize(value) }}>{rate.value || "—"}</strong>
                <span>{rate.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function num(value: string | undefined): number {
  if (!value) return 0;
  const cleaned = value.replace("%", "").trim();
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function clampSize(value: number): string {
  if (value >= 60) return "32px";
  if (value >= 40) return "26px";
  return "20px";
}

function GuessSection({ guess }: { guess?: { options?: GuessOption[] } }) {
  const options = guess?.options || [];
  if (!options.length) return null;
  const sorted = [...options].sort((a, b) => num(b.percent) - num(a.percent));
  const max = Math.max(...sorted.map((option) => num(option.percent)), 1);
  return (
    <section className="data-section">
      <h2>球迷投票</h2>
      <div className="guess-list">
        {sorted.map((option, index) => {
          const percent = num(option.percent);
          const width = (percent / max) * 100;
          return (
            <div className="guess-row" key={index}>
              <span>{asString(option.name)}</span>
              <div className="guess-bar-track">
                <span className="guess-bar-fill" style={{ width: `${width}%` }} />
              </div>
              <strong>{option.percent || "—"}</strong>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function MatchAnalysisView({ data }: { data: Record<string, unknown> }) {
  const analysis = data as MatchAnalysisData;
  const intelligence = analysis.intelligence || [];
  const records = analysis.records || [];
  const prediction = analysis.prediction;
  const guess = analysis.guess;

  return (
    <div className="match-report">
      <MatchScoreboard info={analysis} lineup={analysis.lineup} venue={analysis.venue} />

      <IntelligenceSection intel={intelligence} />
      <RecordsSection records={records} />
      <PredictionSection prediction={prediction} />
      <GuessSection guess={guess} />

      {!intelligence.length && !records.length && !prediction && !guess?.options?.length && (
        <div className="empty">
          这场比赛的赛前分析数据暂不可用，比赛临近时会同步。
        </div>
      )}
    </div>
  );
}
