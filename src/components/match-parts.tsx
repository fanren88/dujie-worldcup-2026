import { Flag } from "@/components/flag";

export type Side = {
  name?: string;
  score?: string | number;
  logo?: string;
  rank?: string | number;
  teamId?: string;
};

export type StatsItem = {
  name?: string;
  home?: string | number;
  away?: string | number;
};

export type LineupData = {
  confirmed?: boolean;
  court?: string;
  referee?: string;
};

export type VenueData = {
  name?: string;
  city?: string;
  capacity?: string | number;
};

export type MatchInfo = {
  match?: {
    homeTeam?: Side;
    awayTeam?: Side;
    matchDesc?: string;
    matchStage?: string;
    matchStatusText?: string;
    time?: string;
    dateFormat?: string;
    vs?: string;
  };
};

export function num(value: string | number | undefined | null): number {
  if (value === null || value === undefined) return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function pctString(value: string | number | undefined): string {
  return String(value ?? "—");
}

function statDisplayValue(stat: StatsItem, side: "home" | "away"): string {
  const value = pctString(side === "home" ? stat.home : stat.away);
  return stat.name === "控球率" && value !== "—" && !value.includes("%")
    ? `${value}%`
    : value;
}

function statKind(name: string | undefined): string {
  if (!name) return "其他";
  if (["进球", "点球"].includes(name)) return "赛果";
  if (["射正", "射偏", "角球"].includes(name)) return "进攻";
  if (["控球率", "进攻", "危险进攻"].includes(name)) return "控球与推进";
  if (["黄牌", "红牌"].includes(name)) return "纪律";
  return "其他";
}

export function MatchScoreboard({
  info,
  lineup,
  venue,
}: {
  info?: MatchInfo;
  lineup?: LineupData;
  venue?: VenueData;
}) {
  const match = info?.match;
  const home = match?.homeTeam;
  const away = match?.awayTeam;
  return (
    <section className="card match-scoreboard">
      <div className="match-scoreboard-row">
        <div className="match-side">
          <Flag team={home?.name || ""} size={48} />
          <strong>{home?.name || "主队"}</strong>
          {home?.rank ? <span className="rank-tag">FIFA #{home.rank}</span> : null}
        </div>
        <div className="match-score">
          <strong>{match?.vs || `${home?.score ?? 0} - ${away?.score ?? 0}`}</strong>
          <span className="match-score-status">
            {match?.matchStatusText || "未开始"}
          </span>
        </div>
        <div className="match-side">
          <Flag team={away?.name || ""} size={48} />
          <strong>{away?.name || "客队"}</strong>
          {away?.rank ? <span className="rank-tag">FIFA #{away.rank}</span> : null}
        </div>
      </div>
      <div className="match-scoreboard-meta">
        <span>{match?.matchDesc || match?.matchStage || "世界杯"}</span>
        {(lineup?.court || venue?.name) && (
          <span>场地：{lineup?.court || venue?.name}{venue?.city ? ` · ${venue.city}` : ""}</span>
        )}
        {lineup?.referee && <span>主裁：{lineup.referee}</span>}
        {(match?.dateFormat || match?.time) && (
          <span>开球：{match?.dateFormat || match?.time}</span>
        )}
      </div>
    </section>
  );
}

export function MatchStatsCompare({ items }: { items: StatsItem[] }) {
  if (!items.length) {
    return <div className="empty">这场比赛暂无统计数据。</div>;
  }
  const featuredNames = ["射正", "控球率", "角球", "危险进攻"];
  const featured = featuredNames
    .map((name) => items.find((item) => item.name === name))
    .filter((item): item is StatsItem => Boolean(item));
  const groups = ["赛果", "进攻", "控球与推进", "纪律", "其他"]
    .map((title) => ({
      title,
      items: items.filter((item) => statKind(item.name) === title),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="stat-compare">
      {featured.length > 0 && (
        <div className="stat-summary-grid">
          {featured.map((stat) => {
            const homeVal = num(stat.home);
            const awayVal = num(stat.away);
            const homeLead = homeVal > awayVal;
            const awayLead = awayVal > homeVal;
            return (
              <div className="stat-summary-card" key={stat.name}>
                <span>{stat.name}</span>
                <strong>
                  <b className={homeLead ? "is-home-leader" : ""}>
                    {statDisplayValue(stat, "home")}
                  </b>
                  <i>:</i>
                  <b className={awayLead ? "is-away-leader" : ""}>
                    {statDisplayValue(stat, "away")}
                  </b>
                </strong>
              </div>
            );
          })}
        </div>
      )}

      <div className="stat-table-head" aria-hidden>
        <span>主队</span>
        <span>指标</span>
        <span>客队</span>
      </div>

      <div className="stat-groups">
        {groups.map((group) => (
          <section className="stat-group" key={group.title}>
            <h3>{group.title}</h3>
            {group.items.map((stat, index) => {
              const homeVal = num(stat.home);
              const awayVal = num(stat.away);
              const total = homeVal + awayVal;
              const hasData = total > 0;
              const homePct = hasData ? (homeVal / total) * 100 : 50;
              const awayPct = hasData ? 100 - homePct : 50;
              const homeLead = hasData && homeVal > awayVal;
              const awayLead = hasData && awayVal > homeVal;
              return (
                <div className="stat-row" key={stat.name || index}>
                  <div className="stat-row-head">
                    <span
                      className={`stat-val stat-val-home${homeLead ? " is-leader" : ""}`}
                    >
                      {statDisplayValue(stat, "home")}
                    </span>
                    <span className="stat-name">{stat.name || "—"}</span>
                    <span
                      className={`stat-val stat-val-away${awayLead ? " is-leader" : ""}`}
                    >
                      {statDisplayValue(stat, "away")}
                    </span>
                  </div>
                  <div
                    className={`stat-bar${hasData ? "" : " is-empty"}`}
                    role="img"
                    aria-label={`${stat.name || ""}：主队 ${stat.home ?? "—"}，客队 ${stat.away ?? "—"}`}
                  >
                    <span
                      className={`stat-bar-home${homeLead ? " is-leader" : ""}`}
                      style={{ width: `${homePct}%` }}
                    />
                    <span
                      className={`stat-bar-away${awayLead ? " is-leader" : ""}`}
                      style={{ width: `${awayPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}
