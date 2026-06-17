"use client";

import Link from "next/link";
import { Flag } from "@/components/flag";
import { useEffect, useState } from "react";
import { getFollowedTeam, onFollowChange } from "@/lib/follow";

type Identity = {
  teamName?: string;
  teamId?: string;
  group?: string;
  pot?: number;
  isHost?: boolean;
};

type NextMatch = {
  matchId?: string;
  homeTeam?: string;
  awayTeam?: string;
  homeScore?: string;
  awayScore?: string;
  status?: string;
  statusId?: string;
  date?: string;
  time?: string;
  stage?: string;
  group?: string;
};

type StandingRow = {
  teamName?: string;
  teamId?: string;
  points?: string | number;
  played?: string | number;
  winDrawLoss?: string;
  isQualified?: boolean;
};

type OverviewResponse = {
  identity?: Identity;
  nextMatch?: NextMatch | null;
  standings?: { groups?: Array<{ list?: StandingRow[] }> };
};

type State =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "ready"; data: OverviewResponse; currentTeamId: string }
  | { status: "error"; message: string };

export function MyTeamStrip() {
  const [state, setState] = useState<State>({ status: "empty" });

  useEffect(() => {
    let cancelled = false;

    async function load(teamId: string) {
      if (cancelled) return;
      setState({ status: "loading" });
      try {
        const response = await fetch(`/api/v1/teams/${encodeURIComponent(teamId)}/overview`, {
          cache: "no-store",
        });
        if (!response.ok) throw new Error("请求失败");
        const payload = (await response.json()) as { data?: OverviewResponse };
        if (cancelled) return;
        if (!payload.data) {
          setState({ status: "error", message: "球队数据暂不可用" });
          return;
        }
        setState({ status: "ready", data: payload.data, currentTeamId: teamId });
      } catch {
        if (!cancelled) {
          setState({ status: "error", message: "加载失败，请稍后再试" });
        }
      }
    }

    function refresh() {
      const teamId = getFollowedTeam();
      if (!teamId) {
        if (!cancelled) setState({ status: "empty" });
        return;
      }
      void load(teamId);
    }

    refresh();
    const unsubscribe = onFollowChange(refresh);
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  if (state.status === "empty" || state.status === "loading") return null;

  if (state.status === "error") {
    return (
      <section className="my-team-strip error">
        <span className="my-team-label">我的球队</span>
        <span className="my-team-empty">{state.message}</span>
      </section>
    );
  }

  const { data, currentTeamId } = state;
  const identity = data.identity;
  if (!identity?.teamName) return null;

  const groupIndex = identity.group ? identity.group.charCodeAt(0) - 65 : -1;
  const standings = data.standings?.groups?.[groupIndex]?.list || [];
  const currentRow = standings.find(
    (row) => row.teamId === currentTeamId || row.teamName === identity.teamName,
  );
  const rank = standings.findIndex(
    (row) => row.teamId === currentTeamId || row.teamName === identity.teamName,
  ) + 1;
  const next = data.nextMatch;
  const isLive = next?.statusId === "1";
  const hasScore =
    next?.homeScore !== undefined && next?.homeScore !== "" &&
    next?.awayScore !== undefined && next?.awayScore !== "";

  return (
    <section className="my-team-strip">
      <div className="my-team-head">
        <Flag team={identity.teamName} size={32} />
        <div>
          <p className="section-kicker">My team</p>
          <Link href={`/teams/${encodeURIComponent(currentTeamId)}`} className="my-team-name">
            {identity.teamName}
          </Link>
        </div>
        <div className="my-team-standing">
          {rank > 0 && (
            <>
              <strong>{rank}</strong>
              <span>{identity.group} 组</span>
            </>
          )}
          {currentRow?.points !== undefined && (
            <em>{currentRow.points} 分</em>
          )}
        </div>
      </div>

      {next ? (
        <Link
          href={`/matches/${encodeURIComponent(next.matchId || "")}`}
          className="my-team-next"
        >
          <div className="my-team-next-meta">
            <span className={`badge ${isLive ? "live" : ""}`}>
              {next.status || (isLive ? "直播中" : "即将开赛")}
            </span>
            <span>{next.stage || (next.group ? `${next.group} 组` : "世界杯")} · {next.date} · {next.time || "待定"}</span>
          </div>
          <div className="my-team-next-score">
            <span><Flag team={next.homeTeam || ""} size={24} />{next.homeTeam}</span>
            <strong>{hasScore ? `${next.homeScore} : ${next.awayScore}` : "VS"}</strong>
            <span>{next.awayTeam}<Flag team={next.awayTeam || ""} size={24} /></span>
          </div>
        </Link>
      ) : (
        <div className="my-team-empty">暂无 upcoming 比赛，前往球队页查看完整赛程。</div>
      )}
    </section>
  );
}
