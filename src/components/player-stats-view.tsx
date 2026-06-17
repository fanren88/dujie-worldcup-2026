type StatItem = {
  name?: string;
  value?: string | number;
  average?: string | number;
  rank?: number | string;
  ranking?: number | string;
  rankingText?: string;
};

type StatGroup = {
  group?: string;
  field?: string;
  items?: StatItem[];
};

type SeasonStat = {
  competition?: string;
  season?: string;
  rank?: string | null;
  statGroups?: StatGroup[];
};

type StatsData = {
  seasonStats?: SeasonStat[];
};

function asString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function StatGroupBlock({ group }: { group: StatGroup }) {
  const items = group.items || [];
  if (!items.length) return null;
  return (
    <div className="stat-group">
      <h4>{group.group || group.field || "数据组"}</h4>
      <table className="stat-table">
        <thead>
          <tr>
            <th>项目</th>
            <th>数值</th>
            <th>场均</th>
            <th>排名</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={item.name || index}>
              <td>{asString(item.name)}</td>
              <td className="num">{asString(item.value)}</td>
              <td className="num">{asString(item.average)}</td>
              <td className="num">{asString(item.rankingText || item.ranking || item.rank)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PlayerStatsView({ data }: { data: Record<string, unknown> }) {
  const stats = data as StatsData;
  const seasons = stats.seasonStats || [];

  if (!seasons.length) {
    return (
      <div className="player-view">
        <div className="empty">该球员暂无赛季数据统计。</div>
      </div>
    );
  }

  return (
    <div className="player-view">
      {seasons.map((season, index) => {
        const groups = season.statGroups || [];
        if (!groups.length) return null;
        return (
          <section className="data-section" key={`${season.competition}-${season.season}-${index}`}>
            <div className="section-title">
              <div>
                <p className="section-kicker">{asString(season.season)}</p>
                <h2>{season.competition || "赛事"}</h2>
              </div>
              {season.rank ? (
                <span className="badge muted">球队排名 #{season.rank}</span>
              ) : null}
            </div>
            <div className="stat-groups">
              {groups.map((group, i) => (
                <StatGroupBlock group={group} key={group.group || i} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
