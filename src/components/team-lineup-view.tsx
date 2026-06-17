import Link from "next/link";
import { PlayerAvatar } from "@/components/player-avatar";

type Coach = {
  name?: string;
  subTitle?: string;
  avatar?: string;
  url?: string;
};

type Player = {
  name?: string;
  number?: string | number;
  age?: string | number;
  playerId?: string;
  club?: string;
  avatar?: string;
  link?: string;
  goals?: string | number;
  assists?: string | number;
  value?: string;
  saves?: string | number;
  court?: string | number;
};

type PlayerGroup = {
  position?: string;
  players?: Player[];
};

type LineupData = {
  coaching?: Coach[];
  players?: PlayerGroup[];
};

function asString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function StatChip({ label, value }: { label: string; value: string | number | undefined }) {
  if (value === undefined || value === "" || value === null) return null;
  return <span className="badge muted chip">{label} {value}</span>;
}

function PlayerCard({ player }: { player: Player }) {
  const name = asString(player.name);
  const body = (
    <>
      <div className="lineup-player-head">
        <PlayerAvatar
          src={player.avatar}
          name={name}
          number={player.number}
          size={36}
        />
        <span className="lineup-num">{player.number ? `#${player.number}` : "—"}</span>
        <span className="lineup-name">{name}</span>
      </div>
      <div className="lineup-player-meta">
        <span>{player.club || "—"}</span>
        {player.age ? <span className="sep">·</span> : null}
        {player.age ? <span>{player.age} 岁</span> : null}
      </div>
      <div className="lineup-player-chips">
        <StatChip label="进球" value={player.goals} />
        <StatChip label="助攻" value={player.assists} />
        <StatChip label="出场" value={player.court} />
        <StatChip label="扑救" value={player.saves} />
      </div>
    </>
  );
  if (player.playerId) {
    return (
      <Link
        href={`/players/${encodeURIComponent(player.playerId)}`}
        className="lineup-card"
      >
        {body}
      </Link>
    );
  }
  return <div className="lineup-card">{body}</div>;
}

export function TeamLineupView({ data }: { data: Record<string, unknown> }) {
  const lineup = data as LineupData;
  const coaches = lineup.coaching || [];
  const groups = lineup.players || [];
  const totalPlayers = groups.reduce((sum, group) => sum + (group.players?.length || 0), 0);

  if (!coaches.length && !totalPlayers) {
    return (
      <div className="team-overview">
        <div className="empty">该球队的阵容数据暂未同步。</div>
      </div>
    );
  }

  return (
    <div className="team-overview">
      {coaches.length > 0 && (
        <section className="data-section">
          <h2>教练组</h2>
          <div className="lineup-grid">
            {coaches.map((coach, index) => (
              <div className="lineup-card" key={index}>
                <div className="lineup-player-head">
                  <PlayerAvatar
                    src={coach.avatar}
                    name={coach.name || ""}
                    size={36}
                  />
                  <span className="lineup-name">{asString(coach.name)}</span>
                </div>
                <div className="lineup-player-meta">
                  <span>{asString(coach.subTitle)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {groups.map((group, index) => {
        const players = group.players || [];
        if (!players.length) return null;
        return (
          <section className="data-section" key={group.position || index}>
            <div className="section-title">
              <div>
                <p className="section-kicker">Position group</p>
                <h2>{group.position || "球员"}</h2>
              </div>
              <span className="badge muted">{players.length} 人</span>
            </div>
            <div className="lineup-grid">
              {players.map((player, i) => (
                <PlayerCard player={player} key={player.playerId || i} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
