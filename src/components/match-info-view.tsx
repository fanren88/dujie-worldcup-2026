import { MatchScoreboard, type LineupData, type MatchInfo, type VenueData } from "@/components/match-parts";

type LiveSource = {
  name?: string;
  url?: string;
  logo?: string;
};

type MatchInfoData = MatchInfo & {
  lineup?: LineupData;
  venue?: VenueData;
  liveList?: LiveSource[];
  headLive?: LiveSource[];
};

function asString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

export function MatchInfoView({ data }: { data: Record<string, unknown> }) {
  const info = data as MatchInfoData;
  const match = info.match;
  const sources = info.liveList || info.headLive || [];
  const kickoff = match?.dateFormat || match?.time;

  const metaFacts: Array<{ label: string; value: string }> = [
    { label: "赛事", value: asString(match?.matchDesc || match?.matchStage) },
    { label: "状态", value: asString(match?.matchStatusText) },
    { label: "比分", value: asString(match?.vs) },
    { label: "开球", value: asString(kickoff) },
    { label: "场地", value: asString(info.lineup?.court || info.venue?.name) },
    { label: "城市", value: asString(info.venue?.city) },
    { label: "主裁判", value: asString(info.lineup?.referee) },
  ];

  return (
    <div className="match-report">
      <MatchScoreboard info={info} lineup={info.lineup} venue={info.venue} />

      <section className="data-section">
        <h2>比赛信息</h2>
        <dl className="data-grid">
          {metaFacts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {sources.length > 0 && (
        <section className="data-section">
          <h2>直播源</h2>
          <ul className="live-source-list">
            {sources.map((source, index) => (
              <li key={index}>
                <span>{asString(source.name)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
