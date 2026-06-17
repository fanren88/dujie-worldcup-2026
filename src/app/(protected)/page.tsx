import Link from "next/link";
import { Flag } from "@/components/flag";
import { LiveStrip } from "@/components/live-strip";
import { MatchCard } from "@/components/match-card";
import { MyTeamStrip } from "@/components/my-team-strip";
import { StandingsPreview } from "@/components/standings-preview";
import { getFilteredSchedule, getRankings, getTournament } from "@/lib/worldcup";
import { safely, shanghaiDate } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const tournament = getTournament();
  const today = shanghaiDate();
  const tomorrow = shanghaiDate(1);
  const [todayResult, tomorrowResult, standings, liveResult] = await Promise.all([
    safely(getFilteredSchedule({ date: today, limit: 12 }), null),
    safely(getFilteredSchedule({ date: tomorrow, limit: 12 }), null),
    safely(getRankings("standings"), null),
    safely(getFilteredSchedule({ status: "1", limit: 30 }), null),
  ]);
  const todayMatches = todayResult?.data || [];
  const tomorrowMatches = tomorrowResult?.data || [];
  const live = todayMatches.filter((match) => match.statusId === "1");
  const liveEverywhere = liveResult?.data || [];
  const featured = live[0] || todayMatches[0] || tomorrowMatches[0];

  return (
    <>
      <LiveStrip initial={liveEverywhere} />
      <MyTeamStrip />
      <section className="hero editorial-hero">
        <div className="hero-copy">
          <p className="eyebrow">Matchday / Shanghai time</p>
          <h1>比赛日</h1>
          <p className="hero-deck">
            <strong>{tournament.totalTeams} 支球队</strong>
            <span>{tournament.totalGroups} 个小组</span>
            <span>104 场比赛</span>
          </p>
        </div>
        <div className="hero-dateline">
          <span>{today}</span>
          <span>{live.length ? `${live.length} 场直播中` : "赛事数据持续更新"}</span>
        </div>
      </section>

      <div className="home-layout">
        <div className="home-feed">
          {featured && (
            <section className="featured-match">
              <div className="featured-meta">
                <div>
                  <span className={`badge ${featured.statusId === "1" ? "live" : ""}`}>
                    {featured.status || (featured.statusId === "1" ? "直播中" : "焦点赛事")}
                  </span>
                  <p>{featured.stage || (featured.group ? `${featured.group} 组` : "世界杯")} · {featured.date}</p>
                </div>
                <strong>{featured.time || "待定"}</strong>
              </div>
              <div className="featured-score">
                <span><Flag team={featured.homeTeam} size={28} />{featured.homeTeam}</span>
                <strong>
                  {featured.homeScore !== "" && featured.homeScore !== undefined
                    ? `${featured.homeScore} - ${featured.awayScore}`
                    : "VS"}
                </strong>
                <span><Flag team={featured.awayTeam} size={28} />{featured.awayTeam}</span>
              </div>
              <Link className="button" href={`/matches/${encodeURIComponent(featured.matchId)}`}>
                进入比赛中心
              </Link>
            </section>
          )}

          <section className="match-section">
            <div className="section-title">
              <div>
                <p className="section-kicker">Today&apos;s fixtures</p>
                <h2>今日赛程</h2>
              </div>
            </div>
            <div className="match-list">
              {todayMatches.length ? todayMatches.slice(0, 6).map((match) => (
                <MatchCard match={match} variant="row" key={match.matchId} />
              )) : <div className="empty">今天没有读取到比赛，请稍后再试。</div>}
            </div>
          </section>

          <section className="match-section tomorrow-section">
            <div className="section-title">
              <div>
                <p className="section-kicker">Tomorrow</p>
                <h2>明日预告</h2>
              </div>
            </div>
            <div className="match-list">
              {tomorrowMatches.slice(0, 4).map((match) => (
                <MatchCard match={match} variant="row" key={match.matchId} />
              ))}
              {!tomorrowMatches.length && <div className="empty">明日赛程尚未同步。</div>}
            </div>
          </section>
        </div>

        <aside className="home-sidebar">
          <StandingsPreview data={standings?.data} />
          <section className="cctv-live">
            <p className="section-kicker">Official broadcast</p>
            <h2>央视直播</h2>
            <p>通过央视体育观看 2026 美加墨世界杯全部 104 场比赛直播与回放。</p>
            <a
              className="button"
              href="https://worldcup.cctv.com/2026/"
              target="_blank"
              rel="noopener noreferrer"
            >
              前往央视直播 ↗
            </a>
          </section>
        </aside>
      </div>
    </>
  );
}
