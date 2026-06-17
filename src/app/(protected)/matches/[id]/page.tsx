import Link from "next/link";
import { Flag } from "@/components/flag";
import { MatchAnalysisView } from "@/components/match-analysis-view";
import { MatchInfoView } from "@/components/match-info-view";
import { MatchLineupView } from "@/components/match-lineup-view";
import { MatchReportView } from "@/components/match-report-view";
import { getMatch, getMatchReport } from "@/lib/worldcup";
import type { ServiceResult } from "@/lib/types";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ view?: string; event?: string }>;
};

function emptyResult(message: string): ServiceResult<Record<string, unknown>> {
  return {
    data: { message },
    source: "fallback",
    updatedAt: new Date().toISOString(),
    cached: false,
    dataStale: true,
  };
}

export default async function MatchPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { view = "report", event = "all" } = await searchParams;
  const allowed = ["info", "analysis", "lineup"] as const;
  const selected = allowed.find((item) => item === view);

  // For non-report views we always need the info tab (for the scoreboard
  // header) plus the requested tab. The report view bundles everything.
  if (view === "report") {
    const report = await getMatchReport(id).catch(() => null);
    const data = (report || {}) as Record<string, unknown>;
    const reportMeta = (data.info as { match?: Record<string, unknown> } | undefined)?.match;
    const homeName = String(reportMeta?.homeTeam && typeof reportMeta.homeTeam === "object"
      ? (reportMeta.homeTeam as Record<string, unknown>).name || ""
      : "");
    const awayName = String(reportMeta?.awayTeam && typeof reportMeta.awayTeam === "object"
      ? (reportMeta.awayTeam as Record<string, unknown>).name || ""
      : "");
    return (
      <>
        <Header id={id} homeName={homeName} awayName={awayName} />
        <Tabs view="report" />
        <MatchReportView data={data} eventFilter={event} />
      </>
    );
  }

  const [infoResult, tabResult] = await Promise.all([
    getMatch(id, "info").catch(() => emptyResult("比赛信息暂不可用")),
    getMatch(id, selected || "info").catch(() => emptyResult("比赛数据暂不可用")),
  ]);

  const reportMeta = (infoResult.data as { match?: Record<string, unknown> }).match;
  const homeName = String(reportMeta?.homeTeam && typeof reportMeta.homeTeam === "object"
    ? (reportMeta.homeTeam as Record<string, unknown>).name || ""
    : "");
  const awayName = String(reportMeta?.awayTeam && typeof reportMeta.awayTeam === "object"
    ? (reportMeta.awayTeam as Record<string, unknown>).name || ""
    : "");

  const data: Record<string, unknown> = {
    ...(infoResult.data as Record<string, unknown>),
    ...(tabResult.data as Record<string, unknown>),
  };

  return (
    <>
      <Header id={id} homeName={homeName} awayName={awayName} />
      <Tabs view={view} />
      {view === "info" && <MatchInfoView data={data} />}
      {view === "analysis" && <MatchAnalysisView data={data} />}
      {view === "lineup" && <MatchLineupView data={data} />}
    </>
  );
}

function Header({ id, homeName, awayName }: { id: string; homeName: string; awayName: string }) {
  return (
    <header className="page-head">
      <div>
        <p className="eyebrow">MATCH CONTROL</p>
        <h1>
          {homeName || awayName
            ? <><Flag team={homeName} size={36} />{homeName} <i>vs</i> <Flag team={awayName} size={36} />{awayName}</>
            : "比赛数据中心"}
        </h1>
        <p className="lede">比赛 ID：{id}</p>
      </div>
    </header>
  );
}

function Tabs({ view }: { view: string }) {
  const tabs: Array<[string, string]> = [
    ["report", "完整战报"],
    ["info", "信息"],
    ["analysis", "分析"],
    ["lineup", "阵容"],
  ];
  return (
    <nav className="tabs">
      {tabs.map(([key, label]) => (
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
