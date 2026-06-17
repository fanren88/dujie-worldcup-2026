import Link from "next/link";
import { Flag } from "@/components/flag";
import { PlayerAvatar } from "@/components/player-avatar";
import { PlayerInfoView } from "@/components/player-info-view";
import { PlayerNewsView } from "@/components/player-news-view";
import { PlayerRatingsView } from "@/components/player-ratings-view";
import { PlayerScheduleView } from "@/components/player-schedule-view";
import { PlayerStatsView } from "@/components/player-stats-view";
import { getPlayer, getPlayerBasics } from "@/lib/worldcup";
import { safely } from "@/lib/ui";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ view?: string }>;
};

type PlayerInfoShape = {
  wiki?: {
    nickName?: string;
    img?: string;
    num?: string | number;
    detail?: { national?: string; position?: string };
  };
};

export default async function PlayerPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { view = "info" } = await searchParams;
  const allowed = ["info", "news", "schedule", "ratings", "stats"] as const;
  const selected = allowed.find((item) => item === view) || "info";

  // Always fetch info (for the header) plus the requested tab.
  const [infoResult, tabResult] = await Promise.all([
    safely(getPlayer(id, "info"), null),
    selected === "info"
      ? Promise.resolve(null)
      : safely(getPlayer(id, selected), null),
  ]);

  const infoData = (infoResult?.data || {}) as PlayerInfoShape;
  const hasDetailData = Boolean(infoData.wiki?.nickName);
  // Fall back to lineup index when detail API has no data for this player.
  const basics = !hasDetailData
    ? await safely(getPlayerBasics(id), null)
    : null;

  const playerName = infoData.wiki?.nickName || basics?.playerName;
  const nationality = infoData.wiki?.detail?.national || basics?.teamName;
  const position = infoData.wiki?.detail?.position || basics?.position;
  const playerImg = infoData.wiki?.img || basics?.avatar;
  const playerNum = infoData.wiki?.num ?? basics?.number;

  const tabData = selected === "info"
    ? (infoResult?.data || { message: "球员数据暂不可用" })
    : (tabResult?.data || { message: "球员数据暂不可用" });

  return (
    <>
      <header className="page-head">
        <div className="player-hero">
          <PlayerAvatar
            src={playerImg}
            name={playerName}
            number={playerNum}
            size={64}
          />
          <div>
            <p className="eyebrow">PLAYER DOSSIER</p>
            <h1>
              {playerName ? (
                <>
                  {nationality && <Flag team={nationality} size={36} />}
                  {playerName}
                </>
              ) : (
                "球员详情"
              )}
            </h1>
            <p className="lede">
              {position ? `${position} · ` : ""}球员 ID：{id}
            </p>
          </div>
        </div>
      </header>
      <nav className="tabs">
        {[["info", "资料"], ["news", "动态"], ["schedule", "赛程"], ["ratings", "评分"], ["stats", "数据"]].map(
          ([key, label]) => (
            <Link
              href={`?view=${key}`}
              key={key}
              aria-current={key === selected ? "page" : undefined}
            >
              {label}
            </Link>
          ),
        )}
      </nav>
      {selected === "info" && <PlayerInfoView data={tabData as Record<string, unknown>} />}
      {selected === "news" && <PlayerNewsView data={tabData as Record<string, unknown>} />}
      {selected === "schedule" && <PlayerScheduleView data={tabData as Record<string, unknown>} />}
      {selected === "ratings" && <PlayerRatingsView data={tabData as Record<string, unknown>} />}
      {selected === "stats" && <PlayerStatsView data={tabData as Record<string, unknown>} />}
    </>
  );
}
