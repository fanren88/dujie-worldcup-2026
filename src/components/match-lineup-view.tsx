import Link from "next/link";
import {
  MatchScoreboard,
  type MatchInfo,
} from "@/components/match-parts";

type Player = {
  name?: string;
  number?: string | number;
  position?: string;
  nation?: string;
  playerId?: string;
  coordinate?: { x?: number; y?: number } | string;
};

type Side = {
  formation?: string;
  starter?: Player[];
  substitute?: Player[];
};

type MatchLineupData = MatchInfo & {
  confirmed?: boolean;
  court?: string;
  referee?: string;
  home?: Side;
  away?: Side;
};

function asString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function PlayerRow({ player }: { player: Player }) {
  const name = asString(player.name);
  const number = player.number ? `#${player.number}` : "";
  const position = asString(player.position);
  const content = (
    <>
      <span className="lineup-num">{number || "—"}</span>
      <span className="lineup-name">{name}</span>
      <span className="lineup-pos">{position !== "—" ? position : ""}</span>
    </>
  );
  if (player.playerId) {
    return (
      <Link href={`/players/${encodeURIComponent(player.playerId)}`} className="lineup-player">
        {content}
      </Link>
    );
  }
  return <div className="lineup-player">{content}</div>;
}

function TeamBlock({ side, label }: { side?: Side; label: string }) {
  const starters = side?.starter || [];
  const subs = side?.substitute || [];
  if (!starters.length && !subs.length) {
    return (
      <section className="data-section lineup-block">
        <h2>{label}</h2>
        <div className="empty">阵容数据暂未确认或尚未同步。</div>
      </section>
    );
  }
  return (
    <section className="data-section lineup-block">
      <div className="lineup-block-head">
        <h2>{label}</h2>
        {side?.formation && <span className="badge muted">{side.formation}</span>}
      </div>
      {starters.length > 0 && (
        <>
          <h3 className="lineup-group-title">首发 XI</h3>
          <div className="lineup-list">
            {starters.map((player, index) => (
              <PlayerRow key={player.playerId || index} player={player} />
            ))}
          </div>
        </>
      )}
      {subs.length > 0 && (
        <>
          <h3 className="lineup-group-title">替补</h3>
          <div className="lineup-list">
            {subs.map((player, index) => (
              <PlayerRow key={player.playerId || index} player={player} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export function MatchLineupView({ data }: { data: Record<string, unknown> }) {
  const view = data as MatchLineupData;
  const home = view.home;
  const away = view.away;
  const confirmed = view.confirmed;
  const lineupMeta = { confirmed, court: view.court, referee: view.referee };
  const homeLabel = home ? `${view.match?.homeTeam?.name || "主队"} 首发` : "主队";
  const awayLabel = away ? `${view.match?.awayTeam?.name || "客队"} 首发` : "客队";

  return (
    <div className="match-report">
      <MatchScoreboard info={view} lineup={lineupMeta} />

      {confirmed === false && (
        <div className="notice">
          阵容尚未官方确认，以下数据可能为预计首发，开赛前会变化。
        </div>
      )}

      <div className="lineup-grid">
        <TeamBlock side={home} label={homeLabel} />
        <TeamBlock side={away} label={awayLabel} />
      </div>
    </div>
  );
}
