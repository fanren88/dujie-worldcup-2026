import {
  MatchScoreboard,
  MatchStatsCompare,
  type LineupData,
  type MatchInfo,
  type StatsItem,
  type VenueData,
} from "@/components/match-parts";
import {
  MatchNarrativeFeed,
  type NarrativeEntry,
} from "@/components/match-narrative-feed";

type MatchReportData = {
  info?: MatchInfo;
  lineup?: LineupData;
  live?: {
    venue?: VenueData;
    narrative?: NarrativeEntry[];
    events?: Record<string, unknown>;
  };
  stats?: {
    items?: StatsItem[];
  };
};

export function MatchReportView({
  data,
  eventFilter,
}: {
  data: Record<string, unknown>;
  eventFilter?: string;
}) {
  const report = data as MatchReportData;
  const narrative = report.live?.narrative || [];
  const stats = report.stats?.items || [];

  return (
    <div className="match-report">
      <MatchScoreboard info={report.info} lineup={report.lineup} venue={report.live?.venue} />

      {narrative.length > 0 && (
        <section className="data-section" id="match-live">
          <h2>比赛实况</h2>
          <MatchNarrativeFeed entries={narrative} initialFilter={eventFilter} />
        </section>
      )}

      {stats.length > 0 && (
        <section className="data-section">
          <h2>技术统计</h2>
          <MatchStatsCompare items={stats} />
        </section>
      )}

      {!narrative.length && !stats.length && (
        <div className="empty">
          这场比赛的实况与统计数据尚未同步，稍后查看或前往其它 tab。
        </div>
      )}
    </div>
  );
}
