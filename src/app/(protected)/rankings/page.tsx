import Link from "next/link";
import { FifaRankingsView } from "@/components/fifa-rankings-view";
import { KnockoutBracketView } from "@/components/knockout-bracket-view";
import { PlayerRankingsView } from "@/components/player-rankings-view";
import { StandingsTable } from "@/components/standings-table";
import { getRankings } from "@/lib/worldcup";
import { safely } from "@/lib/ui";

type Props = { searchParams: Promise<{ type?: string; category?: string }> };

const TABS = [
  { key: "standings", label: "小组积分" },
  { key: "players", label: "球员榜" },
  { key: "fifa", label: "FIFA" },
  { key: "knockout", label: "淘汰赛" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

function countFor(type: TabKey, data: unknown): number {
  if (!data || typeof data !== "object") return 0;
  if (type === "standings") {
    const groups = (data as { groups?: unknown }).groups;
    return Array.isArray(groups) ? groups.length : 0;
  }
  if (type === "players") {
    const players = (data as { players?: unknown }).players;
    return Array.isArray(players) ? players.length : 0;
  }
  if (type === "fifa") {
    const rankings = (data as { rankings?: unknown }).rankings;
    return Array.isArray(rankings) ? rankings.length : 0;
  }
  const tabs = (data as { raw?: { tabList?: Array<Record<string, unknown>> } }).raw?.tabList;
  if (!Array.isArray(tabs)) return 0;
  const stage = tabs.find((tab) => tab?.type === "knockoutStage") as { data?: unknown[] } | undefined;
  return Array.isArray(stage?.data) ? stage.data.length : 0;
}

export default async function RankingsPage({ searchParams }: Props) {
  const { type, category = "进球" } = await searchParams;
  const selected: TabKey = TABS.find((tab) => tab.key === type)?.key || "standings";
  const result = await safely(getRankings(selected, { category, limit: 50 }), null);
  const data = (result?.data || {}) as Record<string, unknown>;
  const updatedAt = result?.updatedAt || "—";
  const source = result?.source || "—";

  return (
    <>
      <section className="hero editorial-hero">
        <div className="hero-copy">
          <p className="eyebrow">Standings / World ranking</p>
          <h1>排名</h1>
          <p className="hero-deck">
            <strong>48 支球队</strong>
            <span>12 个小组</span>
            <span>104 场比赛</span>
          </p>
        </div>
        <div className="hero-dateline">
          <span>{updatedAt}</span>
          <span>{source}</span>
        </div>
      </section>

      <nav className="odds-pool-chips" aria-label="排名视图切换">
        {TABS.map((tab) => {
          const isActive = tab.key === selected;
          const href = tab.key === "players"
            ? `?type=players&category=${encodeURIComponent(category)}`
            : `?type=${tab.key}`;
          return (
            <Link
              key={tab.key}
              href={href}
              className={`chip-link ${isActive ? "active" : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              {tab.label}
              {isActive && <span className="chip-count">{countFor(tab.key, data)}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="rankings-stage">
        {selected === "standings" && <StandingsTable data={data} />}
        {selected === "players" && <PlayerRankingsView data={data} currentCategory={category} />}
        {selected === "fifa" && <FifaRankingsView data={data} />}
        {selected === "knockout" && <KnockoutBracketView data={data} />}
      </div>

      <p className="footnote">
        数据来自百度体育{selected === "fifa" ? "与 FIFA 公开排名" : ""}，仅供个人研究使用。
      </p>
    </>
  );
}
