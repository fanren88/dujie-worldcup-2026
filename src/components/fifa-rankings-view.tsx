import { Flag } from "@/components/flag";

type FifaTeam = {
  rank?: number | string;
  teamId?: string;
  teamName?: string;
  logo?: string;
  points?: number | string;
  positionChanged?: number | string;
  highlight?: boolean;
};

type FifaData = {
  highlightTeamId?: string;
  text?: string;
  rankings?: FifaTeam[];
};

function ChangeIndicator({ value }: { value: number | string | undefined }) {
  if (value === undefined || value === null || value === "") return <span className="rank-change none">—</span>;
  const num = Number(value);
  if (!Number.isFinite(num) || num === 0) {
    return <span className="rank-change none">持平</span>;
  }
  if (num > 0) {
    return <span className="rank-change up">↑ {num}</span>;
  }
  return <span className="rank-change down">↓ {Math.abs(num)}</span>;
}

export function FifaRankingsView({ data }: { data: Record<string, unknown> }) {
  const fifa = data as FifaData;
  const rankings = fifa.rankings || [];

  if (!rankings.length) {
    return (
      <div className="rankings-view">
        <div className="empty">FIFA 排名数据暂不可用。</div>
      </div>
    );
  }

  return (
    <div className="rankings-view">
      {fifa.text && <p className="lede">{fifa.text}</p>}
      <section className="data-section">
        <div className="section-title">
          <div>
            <p className="section-kicker">International stand</p>
            <h2>FIFA 国家队排名</h2>
          </div>
          <span className="badge muted">{rankings.length} 支球队</span>
        </div>
        <div className="rankings-head">
          <span>#</span>
          <span>球队</span>
          <span>积分</span>
          <span>变化</span>
        </div>
        <ul className="rankings-list">
          {rankings.map((team, index) => {
            const flag = String(team.highlight ?? "");
            const isHighlight = flag === "1" || flag === "true"
              || (Boolean(team.teamId) && team.teamId === fifa.highlightTeamId);
            const medal = index === 0 ? "gold" : index === 1 ? "silver" : index === 2 ? "bronze" : null;
            const posContent = team.rank || index + 1;
            return (
              <li
                key={team.teamId || team.teamName || index}
                className={`ranking-row ${isHighlight ? "highlight" : ""}`}
              >
                <span className={`ranking-pos ${medal ? `medal medal-${medal}` : ""}`}>{posContent}</span>
                <span className="ranking-team">
                  <Flag team={team.teamName || ""} size={28} />
                  <strong>{team.teamName || "待定"}</strong>
                </span>
                <span className="ranking-points">{team.points ?? "—"}</span>
                <span className="ranking-change-cell">
                  <ChangeIndicator value={team.positionChanged} />
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
