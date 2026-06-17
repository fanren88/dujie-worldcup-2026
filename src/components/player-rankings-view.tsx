import Link from "next/link";

type PlayerEntry = {
  rank?: number | string;
  playerId?: string;
  playerName?: string;
  team?: string;
  position?: string;
  score?: string | number;
  penaltyValue?: string | number;
  logo?: string;
  link?: string;
};

type PlayerRankingsData = {
  tabName?: string;
  tabId?: number;
  statsName?: string;
  availableTabs?: string[];
  note?: string;
  players?: PlayerEntry[];
};

function asString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

export function PlayerRankingsView({
  data,
  currentCategory,
}: {
  data: Record<string, unknown>;
  currentCategory?: string;
}) {
  const rankings = data as PlayerRankingsData;
  const players = rankings.players || [];
  const tabs = rankings.availableTabs || [];
  const title = rankings.statsName || currentCategory || "球员榜";

  if (!players.length) {
    return (
      <div className="rankings-view">
        <div className="empty">该分类的球员榜数据暂不可用。</div>
      </div>
    );
  }

  return (
    <div className="rankings-view">
      <section className="data-section">
        <div className="section-title">
          <div>
            <p className="section-kicker">{rankings.tabName || "Player leaders"}</p>
            <h2>{title}</h2>
          </div>
          <span className="badge muted">{players.length} 人</span>
        </div>

        {tabs.length > 1 && (
          <div className="category-chips" aria-label="数据维度切换">
            {tabs.map((tabName) => {
              const active = tabName === (currentCategory || rankings.tabName);
              const href = `/rankings?type=players&category=${encodeURIComponent(tabName)}`;
              return (
                <Link
                  key={tabName}
                  href={href}
                  className={`chip-link ${active ? "active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  {tabName}
                </Link>
              );
            })}
          </div>
        )}

        {rankings.note && <p className="footnote">{rankings.note}</p>}

        <div className="rankings-head player-head">
          <span>#</span>
          <span>球员</span>
          <span>球队</span>
          <span>位置</span>
          <span>{title}</span>
        </div>
        <ul className="rankings-list">
          {players.map((player, index) => {
            const penalty = Number(player.penaltyValue);
            const showPenalty = Number.isFinite(penalty) && penalty > 0;
            const medal = index === 0 ? "gold" : index === 1 ? "silver" : index === 2 ? "bronze" : null;
            const posContent = player.rank || index + 1;
            const body = (
              <>
                <span className={`ranking-pos ${medal ? `medal medal-${medal}` : ""}`}>{posContent}</span>
                <span className="ranking-team">
                  <strong>{player.playerName || "未知名"}</strong>
                </span>
                <span className="ranking-sub">{asString(player.team)}</span>
                <span className="ranking-sub">{asString(player.position)}</span>
                <span className="ranking-points">
                  <span className="ranking-points-value">{player.score ?? "—"}</span>
                  {showPenalty && <span className="tag tag-note">点球 {penalty}</span>}
                </span>
              </>
            );
            if (player.playerId) {
              return (
                <li key={player.playerId || index}>
                  <Link
                    href={`/players/${encodeURIComponent(player.playerId)}`}
                    className="ranking-row-link"
                  >
                    {body}
                  </Link>
                </li>
              );
            }
            return (
              <li className="ranking-row" key={index}>
                {body}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
