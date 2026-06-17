"use client";

import { useMemo, useState } from "react";

export type NarrativeEntry = {
  text?: string;
  time?: string;
  teamName?: string;
  iconType?: string;
  position?: string | number;
};

type FilterDef = {
  key: string;
  label: string;
  match: string[];
};

const TYPE_FILTERS: FilterDef[] = [
  { key: "all", label: "全部", match: [] },
  { key: "goal", label: "进球", match: ["进球", "点球"] },
  { key: "card", label: "红黄牌", match: ["黄牌", "红牌", "两黄变红"] },
  { key: "sub", label: "换人", match: ["换人"] },
  { key: "corner", label: "角球", match: ["角球"] },
  { key: "shot", label: "射门", match: ["射正", "射偏"] },
];

const ICON_BY_TYPE: Record<string, string> = {
  进球: "⚽",
  点球: "⚽",
  黄牌: "🟨",
  红牌: "🟥",
  两黄变红: "🟨🟥",
  换人: "🔄",
  角球: "🚩",
  射正: "🎯",
  射偏: "➖",
  越位: "🚫",
  伤停补时: "⏱️",
  中场: "⏸️",
  比赛开始: "▶",
  结束: "🔚",
};

function entryText(entry: NarrativeEntry): string {
  return [
    entry.iconType,
    entry.text,
    entry.teamName,
  ].filter(Boolean).join(" ");
}

function matchesFilter(entry: NarrativeEntry, def: FilterDef): boolean {
  if (!def.match.length) return true;
  const haystack = entryText(entry);
  return def.match.some((keyword) => haystack.includes(keyword));
}

function timeKey(time: string | undefined): number {
  if (!time) return -1;
  const match = String(time).match(/(\d+)(?:\+(\d+))?/);
  if (!match) return -1;
  return Number(match[1]) * 100 + Number(match[2] || 0);
}

function formatTime(time: string | undefined): string {
  if (!time) return "—";
  const match = String(time).match(/(\d+)(?:\+(\d+))?/);
  if (!match) return time;
  const base = Number(match[1]);
  const extra = Number(match[2] || 0);
  return `${base + extra}'`;
}

function stripTimePrefix(text: string, time: string | undefined): string {
  if (!text) return "";
  if (!time) return text;
  for (const prefix of [`${time}' - `, `${time} - `, `${time}' `]) {
    if (text.startsWith(prefix)) return text.slice(prefix.length);
  }
  return text;
}

function normalizeFilter(value: string | undefined): string {
  return TYPE_FILTERS.some((def) => def.key === value) ? String(value) : "all";
}

function filterHref(key: string): string {
  return `?view=report&event=${encodeURIComponent(key)}#match-live`;
}

export function MatchNarrativeFeed({
  entries,
  initialFilter,
}: {
  entries: NarrativeEntry[];
  initialFilter?: string;
}) {
  const [filter, setFilter] = useState(() => normalizeFilter(initialFilter));

  const sorted = useMemo(
    () =>
      [...entries]
        .map((entry) => ({ entry, sortKey: timeKey(entry.time) }))
        .sort((a, b) => b.sortKey - a.sortKey)
        .map((item) => item.entry),
    [entries],
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: sorted.length };
    for (const def of TYPE_FILTERS) {
      if (def.key === "all") continue;
      map[def.key] = sorted.filter((entry) => matchesFilter(entry, def)).length;
    }
    return map;
  }, [sorted]);

  const active = TYPE_FILTERS.find((def) => def.key === filter) || TYPE_FILTERS[0];
  const visible = sorted.filter((entry) => matchesFilter(entry, active));

  if (!sorted.length) {
    return <div className="empty">这场比赛暂无实况文字。</div>;
  }

  return (
    <div className="narrative-feed">
      <div className="narrative-filters">
        {TYPE_FILTERS.map((def) => {
          const count = counts[def.key] || 0;
          if (def.key !== "all" && count === 0) return null;
          return (
            <a
              key={def.key}
              href={filterHref(def.key)}
              className={`chip-link ${filter === def.key ? "active" : ""}`}
              aria-pressed={filter === def.key}
              role="button"
              onClick={(event) => {
                event.preventDefault();
                window.history.replaceState(null, "", filterHref(def.key));
                setFilter(def.key);
              }}
            >
              {def.label}
              <span className="chip-count">{count}</span>
            </a>
          );
        })}
      </div>
      <ul className="narrative-feed-list">
        {visible.map((entry, index) => {
          const icon = ICON_BY_TYPE[entry.iconType || ""] || "•";
          const side = String(entry.position || "");
          const isHome = side === "1";
          const isAway = side === "2";
          const text = stripTimePrefix(entry.text || "", entry.time);
          const prevTime = index > 0 ? visible[index - 1].time : undefined;
          const showTime = entry.time !== prevTime;
          return (
            <li
              key={index}
              className={`feed-row ${isHome ? "home" : isAway ? "away" : "neutral"} ${showTime ? "" : "muted-time"}`}
            >
              <span className="feed-time">{showTime ? formatTime(entry.time) : ""}</span>
              <span className="feed-icon">{icon}</span>
              <span className="feed-text">{text || "实况"}</span>
              {entry.teamName ? (
                <span className="feed-team">{entry.teamName}</span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
