import Link from "next/link";
import { Flag } from "@/components/flag";

type Standing = {
  teamId?: string;
  teamName?: string;
  played?: string;
  winDrawLoss?: string;
  goals?: string;
  points?: string;
};

type Group = {
  groupName?: string;
  name?: string;
  group?: string;
  list?: Standing[];
};

function readGroups(data: unknown): Group[] {
  if (!data || typeof data !== "object") return [];
  const groups = (data as { groups?: unknown }).groups;
  return Array.isArray(groups) ? groups as Group[] : [];
}

export function StandingsPreview({ data }: { data: unknown }) {
  const groups = readGroups(data).slice(0, 2);

  return (
    <section className="standings-panel">
      <div className="section-title">
        <div>
          <p className="section-kicker">Group tables</p>
          <h2>积分榜</h2>
        </div>
        <Link className="text-link" href="/rankings">查看全部</Link>
      </div>
      {groups.length ? groups.map((group, groupIndex) => (
        <div className="standings-group" key={group.groupName || group.name || group.group || groupIndex}>
          <h3>{group.groupName || group.name || group.group || `${String.fromCharCode(65 + groupIndex)} 组`}</h3>
          <div className="standings-head">
            <span>球队</span><span>赛</span><span>胜/平/负</span><span>积分</span>
          </div>
          {group.list?.slice(0, 4).map((team, index) => (
            <Link
              className="standing-row"
              href={team.teamId ? `/teams/${team.teamId}` : "/teams"}
              key={team.teamId || team.teamName || index}
            >
              <span><b>{index + 1}</b><Flag team={team.teamName || ""} />{team.teamName || "待定"}</span>
              <span>{team.played || "0"}</span>
              <span>{team.winDrawLoss || "0/0/0"}</span>
              <strong>{team.points || "0"}</strong>
            </Link>
          ))}
        </div>
      )) : (
        <div className="standings-empty">
          <strong>积分数据正在同步</strong>
          <span>完整原始数据仍可在排名页查看。</span>
        </div>
      )}
    </section>
  );
}
