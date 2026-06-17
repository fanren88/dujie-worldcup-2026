import Link from "next/link";
import { Flag } from "@/components/flag";
import type { Match, Team } from "@/lib/types";

type BaseInfoItem = { name?: string; content?: string; link?: string };
type InfoData = {
  baseInfo?: { title?: string; items?: BaseInfoItem[] };
  honor?: { title?: string; awards?: Array<{ title?: string; years?: (string | number)[] }> };
};

type StandingRow = {
  teamId?: string;
  teamName?: string;
  played?: string | number;
  winDrawLoss?: string;
  goals?: string;
  points?: string | number;
  isQualified?: boolean;
  isRelegated?: boolean;
};

type StandingsGroup = { list?: StandingRow[] };

type OverviewData = {
  identity: Team;
  info?: InfoData;
  nextMatch?: Match | null;
  standings?: { groups?: StandingsGroup[] };
};

function asString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

export function TeamOverviewView({ data }: { data: Record<string, unknown> }) {
  const overview = data as OverviewData;
  const identity = overview.identity;
  const info = overview.info;
  const items = info?.baseInfo?.items || [];
  const nextMatch = overview.nextMatch;
  const groupIndex = identity?.group ? identity.group.charCodeAt(0) - 65 : -1;
  const groupStandings = overview.standings?.groups?.[groupIndex]?.list || [];

  return (
    <div className="team-overview">
      <section className="card team-overview-hero">
        <Flag team={identity?.teamName || ""} size={56} />
        <div className="team-overview-meta">
          <p className="content-kicker">{identity?.group ? `${identity.group} 组 · 档位 ${identity.pot || "—"}` : "球队档案"}</p>
          <h2>{identity?.teamName || "未命名球队"}</h2>
          <div className="team-overview-badges">
            {identity?.isHost && <span className="badge">东道主</span>}
            <span className="badge muted">小组位置 {identity?.position || "—"}</span>
          </div>
        </div>
      </section>

      {nextMatch && (
        <section className="data-section">
          <div className="section-title">
            <div>
              <p className="section-kicker">Next fixture</p>
              <h2>下一场比赛</h2>
            </div>
            <Link className="text-link" href={`/matches/${encodeURIComponent(nextMatch.matchId)}`}>
              查看比赛中心
            </Link>
          </div>
          <Link
            href={`/matches/${encodeURIComponent(nextMatch.matchId)}`}
            className="card team-overview-next"
          >
            <div className="next-meta">
              <span className={`badge ${nextMatch.statusId === "1" ? "live" : ""}`}>
                {nextMatch.status || (nextMatch.statusId === "1" ? "直播中" : "即将开赛")}
              </span>
              <span>{nextMatch.stage || (nextMatch.group ? `${nextMatch.group} 组` : "世界杯")} · {nextMatch.date} · {nextMatch.time || "待定"}</span>
            </div>
            <div className="next-score">
              <span><Flag team={nextMatch.homeTeam} size={32} />{nextMatch.homeTeam}</span>
              <strong>
                {nextMatch.homeScore !== "" && nextMatch.homeScore !== undefined
                  ? `${nextMatch.homeScore} : ${nextMatch.awayScore}`
                  : "VS"}
              </strong>
              <span>{nextMatch.awayTeam}<Flag team={nextMatch.awayTeam} size={32} /></span>
            </div>
          </Link>
        </section>
      )}

      {items.length > 0 && (
        <section className="data-section">
          <h2>{info?.baseInfo?.title || "基本资料"}</h2>
          <dl className="data-grid">
            {items.map((item) => (
              <div key={item.name}>
                <dt>{item.name}</dt>
                <dd>{asString(item.content)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {groupStandings.length > 0 && (
        <section className="data-section">
          <div className="section-title">
            <div>
              <p className="section-kicker">Group {identity?.group || "?"}</p>
              <h2>小组积分</h2>
            </div>
            <Link className="text-link" href="/rankings?type=standings">完整积分榜</Link>
          </div>
          <div className="standings-head">
            <span>球队</span><span>赛</span><span>胜/平/负</span><span>积分</span>
          </div>
          {groupStandings.map((row, index) => {
            const isCurrent =
              row.teamId === identity?.teamId || row.teamName === identity?.teamName;
            return (
              <div
                key={row.teamId || row.teamName || index}
                className={`standing-row ${isCurrent ? "current" : ""} ${row.isQualified ? "qualified" : ""}`}
              >
                <span><b>{index + 1}</b><Flag team={row.teamName || ""} />{row.teamName || "待定"}</span>
                <span>{row.played ?? "0"}</span>
                <span>{row.winDrawLoss || "0/0/0"}</span>
                <strong>{row.points ?? "0"}</strong>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
