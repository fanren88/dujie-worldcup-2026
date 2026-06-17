import Link from "next/link";
import { Flag } from "@/components/flag";

type ScheduleMatch = {
  matchId?: string;
  oriKey?: string;
  date?: string;
  time?: string;
  weekday?: string;
  stage?: string;
  homeTeam?: string;
  awayTeam?: string;
  homeScore?: number | string;
  awayScore?: number | string;
  scoreLine?: string;
  status?: string;
  competition?: string;
};

type TeamGroup = {
  title?: string;
  teamId?: string;
  matches?: ScheduleMatch[];
};

type ScheduleData = {
  subTabs?: Array<{ id?: string; title?: string }>;
  teams?: Record<string, TeamGroup>;
};

function asString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function MatchRow({ match }: { match: ScheduleMatch }) {
  const hasScore = match.scoreLine || (match.homeScore !== "" && match.homeScore !== undefined);
  const score = match.scoreLine
    || (hasScore ? `${match.homeScore} - ${match.awayScore}` : "VS");
  const dateLabel = [match.date, match.weekday].filter(Boolean).map(String).join(" ");

  return (
    <Link
      href={`/matches/${encodeURIComponent(String(match.matchId || ""))}`}
      className="player-match-row"
    >
      <div className="player-match-when">
        <strong>{dateLabel || "待定"}</strong>
        <span>{asString(match.time)}</span>
      </div>
      <div className="player-match-teams">
        <span><Flag team={match.homeTeam || ""} size={20} />{asString(match.homeTeam)}</span>
        <em>{score}</em>
        <span><Flag team={match.awayTeam || ""} size={20} />{asString(match.awayTeam)}</span>
      </div>
      <div className="player-match-meta">
        {match.status && <span className="badge muted">{match.status}</span>}
        {match.stage && <span>{match.stage}</span>}
      </div>
    </Link>
  );
}

export function PlayerScheduleView({ data }: { data: Record<string, unknown> }) {
  const schedule = data as ScheduleData;
  const groups = schedule.teams ? Object.values(schedule.teams) : [];
  const withMatches = groups.filter((group) => (group.matches || []).length > 0);

  if (!withMatches.length) {
    return (
      <div className="player-view">
        <div className="empty">该球员暂无近期赛程。</div>
      </div>
    );
  }

  return (
    <div className="player-view">
      {withMatches.map((group, index) => (
        <section className="data-section" key={group.teamId || index}>
          <div className="section-title">
            <div>
              <p className="section-kicker">Competition block</p>
              <h2>{group.title || "赛程"}</h2>
            </div>
            <span className="badge muted">{group.matches?.length || 0} 场</span>
          </div>
          <div className="player-match-list">
            {group.matches?.map((match, i) => (
              <MatchRow match={match} key={match.matchId || i} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
