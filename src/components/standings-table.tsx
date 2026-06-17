import Link from "next/link";
import { Flag } from "@/components/flag";

type Standing = {
  teamId?: string;
  teamName?: string;
  played?: string | number;
  winDrawLoss?: string;
  goals?: string;
  points?: string | number;
  status?: string;
  isQualified?: boolean;
  isRelegated?: boolean;
};

function splitGoals(goals?: string): { for: string; against: string; diff: number } {
  const [f = "0", a = "0"] = (goals ?? "0:0").split(":");
  const forNum = Number(f);
  const againstNum = Number(a);
  const diff = Number.isFinite(forNum) && Number.isFinite(againstNum) ? forNum - againstNum : 0;
  return { for: f, against: a, diff };
}

function DiffBadge({ diff }: { diff: number }) {
  if (diff > 0) return <span className="odds-trend up">+{diff}</span>;
  if (diff < 0) return <span className="odds-trend down">{diff}</span>;
  return <span className="odds-trend none">0</span>;
}

export function StandingsTable({ data }: { data: unknown }) {
  const groups =
    data && typeof data === "object" && Array.isArray((data as { groups?: unknown }).groups)
      ? (data as { groups: Array<{ list?: Standing[] }> }).groups
      : [];
  if (!groups.length) return <div className="notice">积分数据暂不可用。</div>;
  return (
    <div className="standings-grid">
      {groups.map((group, index) => (
        <section className="standing-card" key={index}>
          <h2>{String.fromCharCode(65 + index)} 组</h2>
          <div className="standings-head">
            <span>#</span>
            <span>球队</span>
            <span>赛</span>
            <span>胜/平/负</span>
            <span>进/失</span>
            <span>净</span>
            <span>积分</span>
          </div>
          {group.list?.map((team, rank) => {
            const g = splitGoals(team.goals?.toString());
            return (
              <Link
                href={team.teamId ? `/teams/${team.teamId}` : "/teams"}
                className={`standing-row ${team.isQualified ? "qualified" : ""} ${team.isRelegated ? "eliminated" : ""}`}
                key={team.teamId || team.teamName || rank}
              >
                <span className="standing-pos">{rank + 1}</span>
                <span className="standing-team">
                  <Flag team={team.teamName || ""} size={28} />
                  <strong>{team.teamName || "待定"}</strong>
                  {team.isQualified && <span className="tag tag-promoted">晋级</span>}
                  {team.isRelegated && <span className="tag tag-relegated">淘汰</span>}
                </span>
                <span className="standing-cell">{team.played ?? "0"}</span>
                <span className="standing-cell">{team.winDrawLoss || "0/0/0"}</span>
                <span className="standing-cell">{g.for}:{g.against}</span>
                <span className="standing-cell"><DiffBadge diff={g.diff} /></span>
                <strong className="standing-points">{team.points ?? "0"}</strong>
              </Link>
            );
          })}
        </section>
      ))}
    </div>
  );
}
