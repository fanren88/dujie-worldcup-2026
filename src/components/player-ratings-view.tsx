import { Flag } from "@/components/flag";

type Distribution = Record<string, number>;

type ScoreOverview = {
  score?: string | number;
  count?: number | string;
  sum?: number | string;
  detail?: Distribution;
};

type MatchInfo = {
  date?: string;
  time?: string;
  vs?: string;
  record?: string;
  category?: string;
  leftLogo?: { name?: string };
  rightLogo?: { name?: string };
  key?: string;
};

type RatingsData = {
  data?: {
    matchInfo?: MatchInfo;
    scoreInfo?: {
      overview?: ScoreOverview;
      userSetScore?: string | number;
    };
  };
};

function asString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function asNumber(value: unknown): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

const SCORE_LABELS: Record<string, string> = {
  "2": "2 分 · 很差",
  "4": "4 分 · 较差",
  "6": "6 分 · 一般",
  "8": "8 分 · 良好",
  "10": "10 分 · 优秀",
};

function distributionBuckets(detail: Distribution | undefined) {
  if (!detail) return [];
  return Object.entries(detail)
    .map(([key, count]) => {
      const score = Number(key.replace(/^score_/, ""));
      return { score, count: Number(count) || 0 };
    })
    .filter((bucket) => Number.isFinite(bucket.score))
    .sort((a, b) => a.score - b.score);
}

function MatchContext({ match }: { match: MatchInfo }) {
  const home = match.leftLogo?.name;
  const away = match.rightLogo?.name;
  const dateLabel = [match.date, match.time].filter(Boolean).map(String).join(" ");
  if (!home && !away && !dateLabel) return null;
  return (
    <section className="data-section">
      <div className="section-title">
        <div>
          <p className="section-kicker">Rated fixture</p>
          <h2>评分场次</h2>
        </div>
        {match.record && <span className="badge muted">{match.record}</span>}
      </div>
      <div className="rating-match">
        <div className="rating-match-when">
          <strong>{dateLabel || "—"}</strong>
        </div>
        <div className="rating-match-teams">
          <span><Flag team={home || ""} size={24} />{asString(home)}</span>
          <em>{match.vs || "VS"}</em>
          <span><Flag team={away || ""} size={24} />{asString(away)}</span>
        </div>
      </div>
    </section>
  );
}

function OverallScore({ overview }: { overview: ScoreOverview }) {
  const score = overview.score;
  const count = asNumber(overview.count);
  if (score === undefined || score === null || score === "") return null;
  return (
    <section className="data-section rating-hero">
      <div className="rating-hero-score">
        <strong>{asString(score)}</strong>
        <span>平均评分</span>
      </div>
      <dl className="rating-hero-meta">
        <div>
          <dt>投票人数</dt>
          <dd>{count > 0 ? count : "—"}</dd>
        </div>
        <div>
          <dt>总分</dt>
          <dd>{overview.sum !== undefined ? asString(overview.sum) : "—"}</dd>
        </div>
      </dl>
    </section>
  );
}

function DistributionChart({ detail }: { detail: Distribution | undefined }) {
  const buckets = distributionBuckets(detail);
  if (!buckets.length) return null;
  const total = buckets.reduce((sum, bucket) => sum + bucket.count, 0);
  const max = Math.max(...buckets.map((bucket) => bucket.count), 1);
  if (total === 0) {
    return (
      <section className="data-section">
        <h2>评分分布</h2>
        <div className="empty">暂无用户评分。</div>
      </section>
    );
  }
  return (
    <section className="data-section">
      <div className="section-title">
        <div>
          <p className="section-kicker">Fan vote spread</p>
          <h2>评分分布</h2>
        </div>
        <span className="badge muted">{total} 票</span>
      </div>
      <ul className="rating-distribution">
        {buckets.map((bucket) => {
          const widthPct = (bucket.count / max) * 100;
          const sharePct = total > 0 ? Math.round((bucket.count / total) * 100) : 0;
          const labelKey = String(bucket.score);
          return (
            <li key={bucket.score}>
              <div className="rating-dist-head">
                <span>{SCORE_LABELS[labelKey] || `${bucket.score} 分`}</span>
                <strong>{bucket.count} 票 · {sharePct}%</strong>
              </div>
              <div className="rating-dist-track">
                <span
                  className={`rating-dist-fill score-${bucket.score}`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function PlayerRatingsView({ data }: { data: Record<string, unknown> }) {
  const ratings = data as RatingsData;
  const scoreInfo = ratings.data?.scoreInfo;
  const overview = scoreInfo?.overview;
  const matchInfo = ratings.data?.matchInfo;
  const userSetScore = asNumber(scoreInfo?.userSetScore);

  const hasData = overview?.score !== undefined && overview.score !== ""
    || (overview?.detail && Object.keys(overview.detail).length > 0)
    || (matchInfo && (matchInfo.leftLogo?.name || matchInfo.rightLogo?.name));

  if (!hasData) {
    return (
      <div className="player-view">
        <div className="empty">该球员暂无评分数据。</div>
      </div>
    );
  }

  return (
    <div className="player-view">
      {userSetScore === 0 && overview?.score !== undefined && (
        <div className="notice rating-notice">
          这是该球员最近一场比赛的球迷评分。登录百度账号后可在源页面提交自己的打分。
        </div>
      )}

      <OverallScore overview={overview || {}} />
      <DistributionChart detail={overview?.detail} />
      <MatchContext match={matchInfo || {}} />
    </div>
  );
}
