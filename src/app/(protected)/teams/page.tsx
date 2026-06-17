import Link from "next/link";
import { Flag } from "@/components/flag";
import { getRankings, getTeams } from "@/lib/worldcup";
import { safely } from "@/lib/ui";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ status?: string }>;
};

type StandingEntry = {
  teamId: string;
  status?: string;
  isQualified?: boolean;
  isRelegated?: boolean;
  teamRank?: string;
};

type StandingsData = {
  groups?: Array<{ list?: StandingEntry[] }>;
};

const FILTERS: ReadonlyArray<readonly [string, string]> = [
  ["all", "全部"],
  ["qualified", "晋级中"],
  ["relegated", "已淘汰"],
];

export default async function TeamsPage({ searchParams }: Props) {
  const params = await searchParams;
  const activeFilter = params.status || "all";

  const allTeams = getTeams();
  const standingsResult = await safely(getRankings("standings"), null);
  const standingsData = (standingsResult?.data ?? null) as StandingsData | null;

  const standingByTeamId = new Map<string, StandingEntry>();
  for (const group of standingsData?.groups ?? []) {
    for (const entry of group.list ?? []) {
      if (entry.teamId) standingByTeamId.set(entry.teamId, entry);
    }
  }
  const hasStatus = Array.from(standingByTeamId.values()).some((entry) => entry.status);

  const groupsRendered = "ABCDEFGHIJKL".split("").map((group) => {
    const items = allTeams
      .filter((team) => team.group === group)
      .map((team) => ({ team, standing: standingByTeamId.get(team.teamId) }))
      .filter(({ standing }) => {
        if (activeFilter === "qualified") return standing?.isQualified === true;
        if (activeFilter === "relegated") return standing?.isRelegated === true;
        return true;
      })
      .sort((a, b) => {
        const ra = parseInt(a.standing?.teamRank ?? "", 10);
        const rb = parseInt(b.standing?.teamRank ?? "", 10);
        if (Number.isFinite(ra) && Number.isFinite(rb) && ra !== rb) return ra - rb;
        return a.team.position - b.team.position;
      });
    if (!items.length) return null;
    return { group, items };
  }).filter(Boolean) as Array<{ group: string; items: Array<{ team: ReturnType<typeof getTeams>[number]; standing?: StandingEntry }> }>;

  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">12 groups / 48 teams</p>
          <h1>球队</h1>
        </div>
      </header>

      {hasStatus && (
        <nav className="tabs" aria-label="状态筛选">
          {FILTERS.map(([key, label]) => (
            <Link
              key={key}
              href={key === "all" ? "/teams" : `/teams?status=${key}`}
              aria-current={activeFilter === key ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}

      <div className="grid">
        {groupsRendered.map(({ group, items }) => (
          <section className="card col-4" key={group}>
            <div className="section-title">
              <span className="group-letter">{group}</span>
              <span className="eyebrow">GROUP {group}</span>
            </div>
            {items.map(({ team, standing }) => {
              const eliminated = standing?.isRelegated === true;
              const qualified = standing?.isQualified === true;
              const rowClass = ["team-row", eliminated ? "team-row-eliminated" : ""]
                .filter(Boolean)
                .join(" ");
              return (
                <Link className={rowClass} href={`/teams/${team.teamId}`} key={team.teamId}>
                  <span className="team-row-rank">{standing?.teamRank ?? team.position}</span>
                  <strong className="team-row-name">
                    <Flag team={team.teamName} />{team.teamName}
                  </strong>
                  {team.isHost && <span className="badge">东道主</span>}
                  {standing?.status && (
                    <span
                      className={[
                        "team-status",
                        eliminated ? "team-status-out" : qualified ? "team-status-in" : "",
                      ].filter(Boolean).join(" ")}
                    >
                      {standing.status}
                    </span>
                  )}
                  <span className="team-row-chevron" aria-hidden>›</span>
                </Link>
              );
            })}
          </section>
        ))}
        {!groupsRendered.length && (
          <div className="empty col-12">当前筛选条件下没有球队。</div>
        )}
      </div>
    </>
  );
}
