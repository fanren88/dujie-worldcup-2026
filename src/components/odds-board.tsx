import Link from "next/link";
import { Flag } from "@/components/flag";
import { formatDateChinese, shanghaiDate } from "@/lib/ui";
import { OddsHistoryDetails } from "@/components/odds-history-details";
import {
  POOL_CODES,
  CRS_AWAY_KEYS,
  CRS_DRAW_KEYS,
  CRS_HOME_KEYS,
  HAFU_KEYS,
  TTG_KEYS,
  type SportteryMatch,
  type SportteryPool,
} from "@/lib/sporttery";

const WEEKDAY_LABELS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

type PoolFilter = (typeof POOL_CODES)[number] | "summary" | "all";

const POOL_FILTERS: ReadonlyArray<{ key: PoolFilter; label: string }> = [
  { key: "summary", label: "新手看板" },
  { key: "had", label: "胜负倾向" },
  { key: "hhad", label: "让球后" },
  { key: "crs", label: "比分猜想" },
  { key: "ttg", label: "总进球" },
  { key: "hafu", label: "半全场" },
  { key: "hilo", label: "大小球" },
  { key: "all", label: "高级全部" },
];

function weekdayLabel(date: string): string {
  const parts = date.split("-").map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return "";
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return WEEKDAY_LABELS[d.getUTCDay()];
}

function relativeLabel(date: string, today: string): string {
  if (date === today) return "今天";
  const parts = date.split("-").map(Number);
  const todayParts = today.split("-").map(Number);
  if (parts.length !== 3 || todayParts.length !== 3) return "";
  const d = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  const t = Date.UTC(todayParts[0], todayParts[1] - 1, todayParts[2]);
  const diffDays = Math.round((d - t) / 86_400_000);
  if (diffDays === 1) return "明天";
  if (diffDays === -1) return "昨天";
  if (diffDays === 2) return "后天";
  return "";
}

function groupByDate(matches: SportteryMatch[]): Array<{ date: string; matches: SportteryMatch[] }> {
  const buckets = new Map<string, SportteryMatch[]>();
  for (const match of matches) {
    const list = buckets.get(match.date) || [];
    list.push(match);
    buckets.set(match.date, list);
  }
  return Array.from(buckets.entries())
    .map(([date, list]) => ({ date, matches: list }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function pickDefaultOpenDate(groups: Array<{ date: string }>, today: string): string | undefined {
  if (!groups.length) return undefined;
  const future = groups.find((group) => group.date >= today);
  return (future || groups[groups.length - 1]).date;
}

function buildHref(pool: PoolFilter): string {
  return `/odds?pool=${pool}`;
}

function TrendArrow({ value }: { value: string | undefined }) {
  if (value === "1") return <span className="odds-trend up">↑</span>;
  if (value === "-1") return <span className="odds-trend down">↓</span>;
  return <span className="odds-trend none">·</span>;
}

function Tag({ kind, children }: { kind: "single" | "closed"; children: React.ReactNode }) {
  return <span className={`odds-tag tag-${kind}`}>{children}</span>;
}

function toOdd(value: string | undefined): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : Number.POSITIVE_INFINITY;
}

function lowestOption(
  options: Array<{ label: string; value: string | undefined; tone?: "home" | "draw" | "away" }>,
): { label: string; value: string; tone?: "home" | "draw" | "away" } | null {
  const sorted = options
    .filter((option) => Number.isFinite(toOdd(option.value)))
    .sort((a, b) => toOdd(a.value) - toOdd(b.value));
  const first = sorted[0];
  return first && first.value ? { label: first.label, value: first.value, tone: first.tone } : null;
}

function findPool(match: SportteryMatch, code: string): SportteryPool | undefined {
  return match.pools.find((pool) => pool.poolCode === code);
}

function MarketSummary({ match }: { match: SportteryMatch }) {
  const had = findPool(match, "had");
  const hhad = findPool(match, "hhad");
  const hilo = findPool(match, "hilo");
  const winner = had
    ? lowestOption([
        { label: `${match.homeTeam}赢`, value: had.homeWin, tone: "home" },
        { label: "打平", value: had.draw, tone: "draw" },
        { label: `${match.awayTeam}赢`, value: had.awayWin, tone: "away" },
      ])
    : null;
  const handicap = hhad
    ? lowestOption([
        { label: `${match.homeTeam}赢`, value: hhad.homeWin, tone: "home" },
        { label: "打平", value: hhad.draw, tone: "draw" },
        { label: `${match.awayTeam}赢`, value: hhad.awayWin, tone: "away" },
      ])
    : null;
  const goals = hilo
    ? lowestOption([
        { label: "进球偏多", value: hilo.over },
        { label: "进球偏少", value: hilo.under },
      ])
    : null;

  if (!winner && !handicap && !goals) return null;

  return (
    <div className="odds-market-summary" aria-label="市场倾向摘要">
      <div className="odds-market-main">
        <span>市场更看好</span>
        <strong className={winner?.tone ? `tone-${winner.tone}` : undefined}>{winner?.label || "暂无判断"}</strong>
        {winner ? <em>{winner.value}</em> : null}
      </div>
      <div className="odds-market-sub">
        {handicap ? (
          <span>
            让球后：<b>{handicap.label}</b>
            {hhad?.goalLine ? <small>{hhad.goalLine}</small> : null}
          </span>
        ) : null}
        {goals ? (
          <span>
            进球倾向：<b>{goals.label}</b>
            {hilo?.goalLine ? <small>{hilo.goalLine}</small> : null}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function PoolHeader({ pool }: { pool: SportteryPool }) {
  return (
    <div className="odds-pool-title">
      <b>{pool.name}{pool.goalLine ? ` ${pool.goalLine}` : ""}</b>
      <span className="odds-pool-tags">
        {pool.single === "1" ? <Tag kind="single">单关</Tag> : null}
        {pool.cbt === "1" ? <Tag kind="closed">截止</Tag> : null}
      </span>
    </div>
  );
}

function HadRow({ pool }: { pool: SportteryPool }) {
  return (
    <section className="odds-pool-section">
      <PoolHeader pool={pool} />
      <div className="odds-had-row">
        <div className="odds-had-cell">
          <span className="odds-cell-label">主队赢</span>
          <strong>{pool.homeWin || "—"}</strong>
          <TrendArrow value={pool.homeTrend} />
        </div>
        <div className="odds-had-cell">
          <span className="odds-cell-label">打平</span>
          <strong>{pool.draw || "—"}</strong>
          <TrendArrow value={pool.drawTrend} />
        </div>
        <div className="odds-had-cell">
          <span className="odds-cell-label">客队赢</span>
          <strong>{pool.awayWin || "—"}</strong>
          <TrendArrow value={pool.awayTrend} />
        </div>
      </div>
    </section>
  );
}

function HiloRow({ pool }: { pool: SportteryPool }) {
  return (
    <section className="odds-pool-section">
      <PoolHeader pool={pool} />
      <div className="odds-hilo-row">
        <div className="odds-hilo-cell">
          <span className="odds-cell-label">进球偏多</span>
          <strong>{pool.over || "—"}</strong>
          <TrendArrow value={pool.overTrend} />
        </div>
        <div className="odds-hilo-cell">
          <span className="odds-cell-label">进球偏少</span>
          <strong>{pool.under || "—"}</strong>
          <TrendArrow value={pool.underTrend} />
        </div>
      </div>
    </section>
  );
}

function TtgStrip({ pool }: { pool: SportteryPool }) {
  const goals = pool.goals || {};
  return (
    <section className="odds-pool-section">
      <PoolHeader pool={pool} />
      <div className="odds-ttg-strip">
        {TTG_KEYS.map(([label]) => (
          <div className="odds-ttg-cell" key={label}>
            <span className="odds-cell-label">{label}</span>
            <strong>{goals[label] || "—"}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function HafuGrid({ pool }: { pool: SportteryPool }) {
  const options = pool.options || {};
  const trends = pool.optionsTrends || {};
  return (
    <section className="odds-pool-section">
      <PoolHeader pool={pool} />
      <div className="odds-hafu-grid">
        {HAFU_KEYS.map(([label]) => (
          <div className="odds-hafu-cell" key={label}>
            <span className="odds-cell-label">{label}</span>
            <strong>{options[label] || "—"}</strong>
            <TrendArrow value={trends[label]} />
          </div>
        ))}
      </div>
    </section>
  );
}

function CrsMatrix({ pool }: { pool: SportteryPool }) {
  const scores = pool.scores || {};
  const trends = pool.scoreTrends || {};
  const renderCol = (title: string, keys: typeof CRS_AWAY_KEYS) => (
    <div className="odds-crs-col">
      <div className="odds-crs-col-title">{title}</div>
      {keys.map(([label]) => (
        <div className="odds-crs-cell" key={label}>
          <span className="odds-crs-cell-label">{label}</span>
          <strong>{scores[label] || "—"}</strong>
          {scores[label] ? <TrendArrow value={trends[label]} /> : null}
        </div>
      ))}
    </div>
  );
  return (
    <section className="odds-pool-section">
      <PoolHeader pool={pool} />
      <div className="odds-crs-matrix">
        {renderCol("客胜", CRS_AWAY_KEYS)}
        {renderCol("平局", CRS_DRAW_KEYS)}
        {renderCol("主胜", CRS_HOME_KEYS)}
      </div>
    </section>
  );
}

function PoolSection({ pool }: { pool: SportteryPool }) {
  switch (pool.poolCode) {
    case "had":
    case "hhad":
      return <HadRow pool={pool} />;
    case "hilo":
      return <HiloRow pool={pool} />;
    case "ttg":
      return <TtgStrip pool={pool} />;
    case "hafu":
      return <HafuGrid pool={pool} />;
    case "crs":
      return <CrsMatrix pool={pool} />;
    default:
      return null;
  }
}

function poolsToShow(match: SportteryMatch, filter: PoolFilter): SportteryPool[] {
  if (filter === "all") return match.pools;
  if (filter === "summary") {
    return match.pools.filter((p) => p.poolCode === "had" || p.poolCode === "hhad" || p.poolCode === "hilo");
  }
  return match.pools.filter((p) => p.poolCode === filter);
}

function historyPool(filter: PoolFilter): string {
  if (filter === "all" || filter === "summary") return "had";
  return filter;
}

function MatchHeader({ match }: { match: SportteryMatch }) {
  return (
    <header className="odds-card-header">
      <div className="odds-card-header-top">
        <span className="odds-card-num">{match.matchNum}</span>
        <span className="odds-card-league">{match.league}</span>
      </div>
      <div className="odds-card-teams">
        <span className="odds-team">
          <Flag team={match.homeTeam} size={36} />
          <strong>{match.homeTeam}</strong>
        </span>
        <span className="odds-vs">VS</span>
        <span className="odds-team">
          <Flag team={match.awayTeam} size={36} />
          <strong>{match.awayTeam}</strong>
        </span>
      </div>
      <div className="odds-card-time" aria-label={`开赛时间 ${match.date} ${match.time}`}>
        <strong className="odds-card-time-clock">{match.time || "—"}</strong>
        <span className="odds-card-time-date">{match.date || ""}</span>
      </div>
    </header>
  );
}

function OddsCard({ match, filter }: { match: SportteryMatch; filter: PoolFilter }) {
  const pools = poolsToShow(match, filter);
  return (
    <article className="odds-card">
      <MatchHeader match={match} />
      <MarketSummary match={match} />
      {pools.length === 0 ? (
        <div className="odds-pool-empty">该场比赛无此玩法。</div>
      ) : (
        <div className="odds-pools-detail">
          {pools.map((pool) => (
            <PoolSection key={pool.poolCode} pool={pool} />
          ))}
        </div>
      )}
      <OddsHistoryDetails key={`${match.matchId}-${historyPool(filter)}`} matchId={match.matchId} pool={historyPool(filter)} />
    </article>
  );
}

function PoolChipRow({
  active,
  matches,
}: {
  active: PoolFilter;
  matches: SportteryMatch[];
}) {
  const countFor = (filter: PoolFilter): number => {
    if (filter === "all") return matches.length;
    const target = filter === "summary" ? null : filter;
    return matches.filter((m) =>
      target
        ? m.pools.some((p) => p.poolCode === target)
        : m.pools.some((p) => p.poolCode === "had" || p.poolCode === "hhad" || p.poolCode === "hilo"),
    ).length;
  };
  return (
    <nav className="odds-pool-chips" aria-label="玩法筛选">
      {POOL_FILTERS.map((def) => (
        <Link
          key={def.key}
          href={buildHref(def.key)}
          className={`chip-link ${active === def.key ? "active" : ""}`}
          aria-current={active === def.key ? "page" : undefined}
        >
          {def.label}
          <span className="chip-count">{countFor(def.key)}</span>
        </Link>
      ))}
    </nav>
  );
}

function OddsQuickGuide() {
  return (
    <div className="odds-quick-guide" aria-label="赔率阅读说明">
      <span><b>怎么看：</b>数字越低，市场越看好。</span>
      <span><b>箭头：</b>上升代表赔率变高，下降代表赔率变低。</span>
      <span><b>高级玩法：</b>比分、半全场适合已经熟悉规则后再看。</span>
    </div>
  );
}

export function OddsBoard({
  matches,
  pool,
}: {
  matches: SportteryMatch[];
  pool: string;
}) {
  if (!matches.length) {
    return <div className="notice">当前没有可显示的竞彩比赛。</div>;
  }
  const activeFilter: PoolFilter = (
    POOL_FILTERS.some((def) => def.key === pool) ? pool : "summary"
  ) as PoolFilter;
  const groups = groupByDate(matches);
  const today = shanghaiDate();
  const defaultOpen = pickDefaultOpenDate(groups, today);

  return (
    <div className="odds-board">
      <PoolChipRow active={activeFilter} matches={matches} />
      <OddsQuickGuide />
      {groups.map((group) => {
        const weekday = weekdayLabel(group.date);
        const relative = relativeLabel(group.date, today);
        const titleParts = [formatDateChinese(group.date), weekday, relative]
          .filter(Boolean)
          .join(" · ");
        const isOpen = group.date === defaultOpen;
        return (
          <details key={group.date} className="odds-group" open={isOpen}>
            <summary>
              <span className="odds-group-chevron" aria-hidden>▸</span>
              <span className="odds-group-title">{titleParts}</span>
              <span className="odds-group-count">{group.matches.length} 场</span>
            </summary>
            <div className="odds-group-body">
              {group.matches.map((match) => (
                <OddsCard key={match.matchId} match={match} filter={activeFilter} />
              ))}
            </div>
          </details>
        );
      })}
    </div>
  );
}
