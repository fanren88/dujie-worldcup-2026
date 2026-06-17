import Link from "next/link";
import { Flag } from "@/components/flag";

type BracketTeam = {
  name?: string;
  fullName?: string;
  isWinner?: string | boolean;
  rank?: string | number;
  bigScore?: string | number;
  bigPenaltyScore?: string | number;
  id?: string;
};

type BracketMatch = {
  matchTime?: string;
  leftScore?: string | number;
  leftPenaltyScore?: string | number;
  rightScore?: string | number;
  rightPenaltyScore?: string | number;
  key?: string;
  url?: string;
  status?: string;
  Main?: string;
};

type BracketPairing = {
  state?: string;
  showState?: boolean;
  leftTeam?: BracketTeam;
  rightTeam?: BracketTeam;
  matches?: BracketMatch[];
  item?: string;
};

type KnockoutStage = {
  type?: string;
  title?: string;
  tabs?: string[];
  tabSelected?: string | number;
  data?: BracketPairing[][];
};

type TabEntry = {
  type?: string;
  title?: string;
  updateTime?: string;
};

type KnockoutData = {
  currentTab?: string;
  refreshTime?: string | number;
  tabList?: TabEntry[];
  raw?: {
    tabList?: Array<Record<string, unknown>>;
  };
};

function asString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function findStage(data: KnockoutData): KnockoutStage | null {
  const rawTabs = data.raw?.tabList || [];
  for (const tab of rawTabs) {
    if (tab && typeof tab === "object" && tab.type === "knockoutStage") {
      return tab as KnockoutStage;
    }
  }
  return null;
}

function PairingRow({ pairing, roundLabel }: { pairing: BracketPairing; roundLabel: string }) {
  const left = pairing.leftTeam || {};
  const right = pairing.rightTeam || {};
  const match = pairing.matches?.[0];
  const hasScore = (match && (match.leftScore !== "" && match.leftScore !== undefined))
    || (left.bigScore !== "" && left.bigScore !== undefined);
  const leftName = asString(left.name);
  const rightName = asString(right.name);
  const isPlaceholder = leftName === "待定" && rightName === "待定";
  const leftWinner = String(left.isWinner) === "1" || left.isWinner === true;
  const rightWinner = String(right.isWinner) === "1" || right.isWinner === true;

  const scoreCell = hasScore ? (
    <strong className="bracket-score">
      {match?.leftScore ?? left.bigScore}
      {(match?.leftPenaltyScore || left.bigPenaltyScore) && (
        <em> ({match?.leftPenaltyScore ?? left.bigPenaltyScore})</em>
      )}
      <span className="bracket-sep">:</span>
      {match?.rightScore ?? right.bigScore}
      {(match?.rightPenaltyScore || right.bigPenaltyScore) && (
        <em> ({match?.rightPenaltyScore ?? right.bigPenaltyScore})</em>
      )}
    </strong>
  ) : (
    <strong className="bracket-score bracket-vs">VS</strong>
  );

  return (
    <div className={`bracket-pairing ${isPlaceholder ? "placeholder" : ""}`}>
      <div className="bracket-pairing-meta">
        <span className="badge muted">{roundLabel}</span>
        {pairing.state && pairing.state !== "未开赛" && (
          <span className="badge live">{pairing.state}</span>
        )}
        {match?.matchTime && <span className="bracket-time">{match.matchTime}</span>}
      </div>
      <div className="bracket-teams">
        <span className={`bracket-team ${leftWinner ? "winner" : ""}`}>
          <Flag team={leftName} size={28} />
          <strong>{leftName}</strong>
        </span>
        {scoreCell}
        <span className={`bracket-team ${rightWinner ? "winner" : ""}`}>
          <Flag team={rightName} size={28} />
          <strong>{rightName}</strong>
        </span>
      </div>
      {match?.key && (
        <Link
          className="text-link bracket-detail"
          href={`/matches/${encodeURIComponent(match.key)}`}
        >
          比赛详情 →
        </Link>
      )}
    </div>
  );
}

export function KnockoutBracketView({ data }: { data: Record<string, unknown> }) {
  const knockout = data as KnockoutData;
  const stage = findStage(knockout);
  const rounds = stage?.data || [];
  const roundLabels = stage?.tabs || [];
  const tabList = knockout.tabList || [];
  const knockoutMeta = tabList.find((entry) => entry.type === "knockoutStage");

  if (!stage || !rounds.length) {
    return (
      <div className="rankings-view">
        <div className="empty">淘汰赛对阵将在小组赛结束后产生。</div>
      </div>
    );
  }

  const hasAnyMatch = rounds.some((round) =>
    round.some((pairing) => {
      const l = asString(pairing.leftTeam?.name);
      const r = asString(pairing.rightTeam?.name);
      return l !== "待定" || r !== "待定";
    }),
  );

  return (
    <div className="rankings-view">
      <section className="data-section">
        <div className="section-title">
          <div>
            <p className="section-kicker">Knockout path</p>
            <h2>淘汰赛路径</h2>
          </div>
          {knockoutMeta?.updateTime ? (
            <span className="badge muted">更新于 {knockoutMeta.updateTime}</span>
          ) : (
            <span className="badge muted">尚未开始</span>
          )}
        </div>

        {!hasAnyMatch && (
          <p className="notice">
            小组赛阶段进行中，淘汰赛对阵席位将在各组排定后填入。
          </p>
        )}

        <div className="bracket-rounds">
          {rounds.map((round, index) => {
            const label = roundLabels[index] || `第 ${index + 1} 轮`;
            if (!round.length) return null;
            const isOpen = round.some((pairing) => {
              const l = asString(pairing.leftTeam?.name);
              const r = asString(pairing.rightTeam?.name);
              return l !== "待定" || r !== "待定";
            });
            return (
              <details className="odds-group bracket-round" key={label} open={isOpen}>
                <summary>
                  <span className="odds-group-chevron" aria-hidden>▸</span>
                  <span className="odds-group-title">{label}</span>
                  <span className="odds-group-count">{round.length} 场</span>
                </summary>
                <div className="odds-group-body">
                  <div className="bracket-pairings">
                    {round.map((pairing, i) => (
                      <PairingRow
                        pairing={pairing}
                        roundLabel={label}
                        key={pairing.matches?.[0]?.key || i}
                      />
                    ))}
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      </section>
    </div>
  );
}
