"use client";

import Link from "next/link";
import { Flag } from "@/components/flag";
import { useEffect, useRef, useState } from "react";
import type { Match } from "@/lib/types";

const POLL_INTERVAL = 30_000;

type LiveResponse = Match[];

function scoreKey(matches: Match[]): string {
  return matches
    .map((match) => `${match.matchId}:${match.homeScore || ""}-${match.awayScore || ""}`)
    .join("|");
}

function ScoreText({ match }: { match: Match }) {
  const hasScore =
    match.homeScore !== "" && match.homeScore !== undefined &&
    match.awayScore !== "" && match.awayScore !== undefined;
  return hasScore ? (
    <strong className="live-pill-score">{match.homeScore} - {match.awayScore}</strong>
  ) : (
    <strong className="live-pill-score">VS</strong>
  );
}

export function LiveStrip({ initial }: { initial: Match[] }) {
  const [matches, setMatches] = useState<Match[]>(initial);
  const [flashing, setFlashing] = useState<Record<string, boolean>>({});
  const lastKey = useRef<string>(scoreKey(initial));
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (matches.length === 0) return;

    async function refresh() {
      try {
        const response = await fetch("/api/v1/matches/live", { cache: "no-store" });
        if (!response.ok) return;
        const data = (await response.json()) as { data?: LiveResponse };
        const next = data.data || [];
        const nextKey = scoreKey(next);
        if (nextKey === lastKey.current) {
          setMatches(next);
          return;
        }
        const changed: Record<string, boolean> = {};
        for (const match of next) {
          const previous = matches.find((item) => item.matchId === match.matchId);
          if (
            previous &&
            `${previous.homeScore}-${previous.awayScore}` !==
              `${match.homeScore}-${match.awayScore}`
          ) {
            changed[match.matchId] = true;
          }
        }
        lastKey.current = nextKey;
        setMatches(next);
        setFlashing(changed);
        window.setTimeout(() => setFlashing({}), 1500);
      } catch {
        // ignore polling errors; we'll try again next interval
      }
    }

    timerRef.current = setInterval(refresh, POLL_INTERVAL);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [matches]);

  if (matches.length === 0) return null;

  return (
    <section className="live-strip" aria-label="直播中的比赛">
      <span className="live-strip-pulse" />
      <span className="live-strip-label">LIVE</span>
      <div className="live-strip-track">
        {matches.map((match) => (
          <Link
            key={match.matchId}
            href={`/matches/${encodeURIComponent(match.matchId)}`}
            className={`live-pill ${flashing[match.matchId] ? "flash" : ""}`}
          >
            <Flag team={match.homeTeam} size={18} />
            <span className="live-pill-team">{match.homeTeam}</span>
            <ScoreText match={match} />
            <span className="live-pill-team">{match.awayTeam}</span>
            <Flag team={match.awayTeam} size={18} />
          </Link>
        ))}
      </div>
    </section>
  );
}
