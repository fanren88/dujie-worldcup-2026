import Link from "next/link";
import { MatchCard } from "@/components/match-card";
import {
  getDailyBriefing,
  getRankings,
} from "@/lib/worldcup";
import {
  formatDateChinese,
  isValidDate,
  safely,
  shiftDate,
  shanghaiDate,
} from "@/lib/ui";
import type { Match } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ date?: string }>;
};

type Scorer = {
  rank?: unknown;
  playerId?: unknown;
  playerName?: unknown;
  team?: unknown;
  score?: unknown;
};

function matchStatusGroup(match: Match): "live" | "done" | "upcoming" {
  if (match.statusId === "1") return "live";
  if (match.statusId === "2" || match.statusId === "3") return "done";
  return "upcoming";
}

export default async function DailyPage({ searchParams }: Props) {
  const { date: dateParam } = await searchParams;
  const today = shanghaiDate();
  const date = isValidDate(dateParam) ? dateParam : today;
  const isToday = date === today;
  const yesterday = shiftDate(date, -1);
  const tomorrow = shiftDate(date, 1);

  const [briefing, scorersResult] = await Promise.all([
    safely(getDailyBriefing(date), null),
    safely(getRankings("players", { category: "进球", limit: 5 }), null),
  ]);

  const matches: Match[] = briefing?.matches || [];
  const focus: Match[] = briefing?.focus || [];
  const live = matches.filter((m) => matchStatusGroup(m) === "live");
  const done = matches.filter((m) => matchStatusGroup(m) === "done");
  const upcoming = matches.filter((m) => matchStatusGroup(m) === "upcoming");
  const scorersRaw =
    (scorersResult?.data as { players?: Scorer[] } | null)?.players || [];
  const scorers = scorersRaw.slice(0, 5);

  const summary = [
    live.length ? `${live.length} 场进行中` : null,
    done.length ? `${done.length} 场已结束` : null,
    upcoming.length ? `${upcoming.length} 场待开赛` : null,
  ]
    .filter(Boolean)
    .join(" · ") || "今日暂无比赛安排";

  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">Daily report / Shanghai time</p>
          <h1>{formatDateChinese(date)} 战报</h1>
          <p className="lede">{summary}。所有时间均为北京时间。</p>
        </div>
      </header>

      <nav className="daily-nav" aria-label="日期切换">
        <Link href={`/daily?date=${yesterday}`}>← 昨天 · {formatDateChinese(yesterday)}</Link>
        <span className="daily-nav-sep">/</span>
        {isToday ? (
          <span className="active">今天</span>
        ) : (
          <Link href="/daily">回到今天</Link>
        )}
        <span className="daily-nav-sep">/</span>
        <Link href={`/daily?date=${tomorrow}`}>明天 · {formatDateChinese(tomorrow)} →</Link>
      </nav>

      {focus.length > 0 && (
        <section className="section">
          <div className="section-title">
            <div>
              <p className="section-kicker">Spotlight</p>
              <h2>焦点比赛</h2>
            </div>
          </div>
          <div className="grid">
            {focus.map((match) => (
              <MatchCard match={match} key={match.matchId} />
            ))}
          </div>
        </section>
      )}

      {live.length > 0 && (
        <section className="section match-section">
          <div className="section-title">
            <div>
              <p className="section-kicker">Live</p>
              <h2>进行中</h2>
            </div>
          </div>
          <div className="match-list">
            {live.map((match) => (
              <MatchCard match={match} variant="row" key={match.matchId} />
            ))}
          </div>
        </section>
      )}

      {done.length > 0 && (
        <section className="section match-section">
          <div className="section-title">
            <div>
              <p className="section-kicker">Final</p>
              <h2>已结束</h2>
            </div>
          </div>
          <div className="match-list">
            {done.map((match) => (
              <MatchCard match={match} variant="row" key={match.matchId} />
            ))}
          </div>
        </section>
      )}

      {upcoming.length > 0 && (
        <section className="section match-section">
          <div className="section-title">
            <div>
              <p className="section-kicker">Upcoming</p>
              <h2>未开赛</h2>
            </div>
          </div>
          <div className="match-list">
            {upcoming.map((match) => (
              <MatchCard match={match} variant="row" key={match.matchId} />
            ))}
          </div>
        </section>
      )}

      {matches.length === 0 && (
        <div className="empty">这一天没有比赛安排,可以去明天看看,或返回 <Link className="text-link" href="/">首页</Link>。</div>
      )}

      <section className="section">
        <div className="section-title">
          <div>
            <p className="section-kicker">Top scorers</p>
            <h2>射手榜 · 前五</h2>
          </div>
          <Link className="text-link" href="/rankings?type=players">查看完整榜单</Link>
        </div>
        {scorers.length ? (
          <div className="data-section">
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>排名</th>
                    <th>球员</th>
                    <th>球队</th>
                    <th>进球</th>
                  </tr>
                </thead>
                <tbody>
                  {scorers.map((player, index) => (
                    <tr key={String(player.playerId || index)}>
                      <td>{String(player.rank || index + 1)}</td>
                      <td>{String(player.playerName || "-")}</td>
                      <td>{String(player.team || "-")}</td>
                      <td>{String(player.score ?? "-")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="empty">赛事进行后更新射手榜。</div>
        )}
      </section>
    </>
  );
}
