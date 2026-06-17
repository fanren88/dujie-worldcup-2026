import Link from "next/link";
import { Flag } from "@/components/flag";
import type { Match } from "@/lib/types";

function statusClass(status?: string) {
  if (status?.includes("进行")) return "badge live";
  if (status?.includes("结束")) return "badge done";
  return "badge";
}

export function MatchCard({
  match,
  variant = "card",
}: {
  match: Match;
  variant?: "card" | "row";
}) {
  return (
    <Link
      href={`/matches/${encodeURIComponent(match.matchId)}`}
      className={`card match-card ${variant === "row" ? "match-row" : "col-4"}`}
    >
      <div className="match-meta">
        <span className={statusClass(match.status)}>{match.status || "未开始"}</span>
        <span>{match.time || "待定"}</span>
        <span>{match.stage || (match.group ? `${match.group} 组` : "世界杯")}</span>
      </div>
      <div className="teams-line">
        <span><Flag team={match.homeTeam} />{match.homeTeam}</span>
        <span className="score">
          {match.homeScore !== "" && match.homeScore !== undefined
            ? `${match.homeScore}:${match.awayScore}`
            : "VS"}
        </span>
        <span><Flag team={match.awayTeam} />{match.awayTeam}</span>
      </div>
      <span className="match-date">{match.date}</span>
    </Link>
  );
}
