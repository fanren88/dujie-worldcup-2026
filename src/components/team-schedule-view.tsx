import Link from "next/link";
import { Flag } from "@/components/flag";

type ScheduleMatch = {
  matchId?: string;
  oriKey?: string;
  date?: string;
  time?: string;
  weekday?: string;
  stage?: string;
  matchName?: string;
  homeTeam?: string;
  awayTeam?: string;
  homeScore?: string | number;
  awayScore?: string | number;
  scoreLine?: string;
  status?: string;
  statusId?: string;
  competition?: string;
};

type CompetitionGroup = {
  title?: string;
  index?: number;
  matches?: ScheduleMatch[];
};

type ScheduleData = {
  subTabs?: Array<{ id?: string; title?: string }>;
  competitions?: Record<string, CompetitionGroup>;
};

function asString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function scoreOf(match: ScheduleMatch): string {
  if (match.scoreLine) return String(match.scoreLine);
  if (match.homeScore !== undefined && match.homeScore !== "") {
    return `${match.homeScore} - ${match.awayScore}`;
  }
  return "VS";
}

function matchDateTimeKey(match: ScheduleMatch): string {
  return `${match.date || ""} ${match.time || ""}`;
}

function pickNextAndLast(groups: CompetitionGroup[]): { next?: ScheduleMatch; last?: ScheduleMatch } {
  const all = groups.flatMap((g) => g.matches || []).filter((m) => m.matchId);
  const sorted = [...all].sort((a, b) => matchDateTimeKey(a).localeCompare(matchDateTimeKey(b)));
  const next = sorted.find((m) => m.statusId !== "2");
  const finished = sorted.filter((m) => m.statusId === "2");
  const last = finished[finished.length - 1];
  return { next, last };
}

function MatchRow({ match }: { match: ScheduleMatch }) {
  const score = scoreOf(match);
  const dateLabel = [match.date, match.weekday].filter(Boolean).map(String).join(" ");
  const isLive = match.statusId === "1";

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
        {match.status && (
          <span className={`badge ${isLive ? "live" : "muted"}`}>{match.status}</span>
        )}
        {match.stage && <span>{match.stage}</span>}
      </div>
    </Link>
  );
}

function SummaryCard({
  kicker,
  headline,
  sub,
  accent,
}: {
  kicker: string;
  headline: string;
  sub?: string;
  accent?: "red" | "blue";
}) {
  return (
    <div className={`team-summary-card ${accent === "red" ? "team-summary-card-red" : ""}`}>
      <p className="team-summary-kicker">{kicker}</p>
      <strong className="team-summary-headline">{headline}</strong>
      {sub && <span className="team-summary-sub">{sub}</span>}
    </div>
  );
}

export function TeamScheduleView({ data }: { data: Record<string, unknown> }) {
  const schedule = data as ScheduleData;
  const groups = schedule.competitions ? Object.values(schedule.competitions) : [];
  const withMatches = groups
    .filter((group) => group.title !== "all" && (group.matches || []).length > 0)
    .sort((a, b) => (a.index || 0) - (b.index || 0));

  if (!withMatches.length) {
    return (
      <div className="team-overview">
        <div className="empty">该球队暂无近期赛程。</div>
      </div>
    );
  }

  const { next, last } = pickNextAndLast(withMatches);

  return (
    <div className="team-overview">
      {(next || last) && (
        <div className="team-summary-cards">
          {next && (
            <SummaryCard
              kicker="下场比赛"
              headline={`${asString(next.homeTeam)} vs ${asString(next.awayTeam)}`}
              sub={`${[next.date, next.time].filter(Boolean).map(String).join(" ")}${next.stage ? ` · ${next.stage}` : ""}`}
              accent="red"
            />
          )}
          {last && (
            <SummaryCard
              kicker="最近结果"
              headline={`${asString(last.homeTeam)} ${scoreOf(last)} ${asString(last.awayTeam)}`}
              sub={`${last.date || ""}${last.status ? ` · ${last.status}` : ""}`}
              accent="blue"
            />
          )}
        </div>
      )}

      {withMatches.map((group, index) => {
        const isPrimary = index === 0;
        return (
          <details key={group.title || index} className="odds-group team-fold" open={isPrimary}>
            <summary>
              <span className="odds-group-chevron" aria-hidden>▾</span>
              <span className="odds-group-title">{group.title || "赛程"}</span>
              <span className="odds-group-count">{group.matches?.length || 0} 场</span>
            </summary>
            <div className="odds-group-body">
              <div className="player-match-list">
                {group.matches?.map((match, i) => (
                  <MatchRow match={match} key={match.matchId || i} />
                ))}
              </div>
            </div>
          </details>
        );
      })}
    </div>
  );
}
