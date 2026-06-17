import Link from "next/link";
import { Flag } from "@/components/flag";
import { FollowButton } from "@/components/follow-button";
import { TeamHistoryView } from "@/components/team-history-view";
import { TeamInfoView } from "@/components/team-info-view";
import { TeamLineupView } from "@/components/team-lineup-view";
import { TeamOverviewView } from "@/components/team-overview-view";
import { TeamScheduleView } from "@/components/team-schedule-view";
import { getTeam, getTeamOverview, resolveTeam } from "@/lib/worldcup";
import { safely } from "@/lib/ui";
import type { Team } from "@/lib/types";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ view?: string }>;
};

const TABS: Array<[string, string]> = [
  ["overview", "总览"],
  ["info", "资料"],
  ["lineup", "阵容"],
  ["schedule", "赛程"],
  ["history", "历史"],
];

export default async function TeamPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { view = "overview" } = await searchParams;
  const team = resolveTeam(id);

  if (view === "overview") {
    const overview = await safely<Record<string, unknown>>(
      getTeamOverview(id),
      { message: "球队数据暂不可用" },
    );
    return (
      <>
        <TeamHeader teamId={id} team={team} />
        <Tabs view="overview" />
        <TeamOverviewView data={overview} />
      </>
    );
  }

  const allowed = ["info", "lineup", "schedule", "history"] as const;
  const selected = allowed.find((item) => item === view) || "info";
  const fallback: Record<string, unknown> = { message: "球队数据暂不可用" };
  const result = await safely(getTeam(id, selected), null);
  const data: Record<string, unknown> = result?.data || fallback;

  return (
    <>
      <TeamHeader teamId={id} team={team} />
      <Tabs view={view} />
      {selected === "info" && <TeamInfoView data={data} />}
      {selected === "lineup" && <TeamLineupView data={data} />}
      {selected === "schedule" && <TeamScheduleView data={data} />}
      {selected === "history" && <TeamHistoryView data={data} />}
    </>
  );
}

function TeamHeader({ teamId, team }: { teamId: string; team: Team | null }) {
  return (
    <header className="page-head">
      <div>
        <p className="eyebrow">GROUP {team?.group || "?"} / TEAM FILE</p>
        <h1>
          {team?.teamName ? (
            <>
              <Flag team={team.teamName} size={36} />
              {team.teamName}
            </>
          ) : (
            "球队详情"
          )}
        </h1>
        <p className="lede">
          档位 {team?.pot || "—"} · 小组位置 {team?.position || "—"}
        </p>
      </div>
      {teamId && <FollowButton teamId={teamId} />}
    </header>
  );
}

function Tabs({ view }: { view: string }) {
  return (
    <nav className="tabs">
      {TABS.map(([key, label]) => (
        <Link
          href={`?view=${key}`}
          key={key}
          aria-current={key === view ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
