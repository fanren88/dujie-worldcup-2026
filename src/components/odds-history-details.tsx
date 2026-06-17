"use client";

import { useCallback, useState } from "react";
import { POOL_CODES, POOL_NAMES, type SportteryHistoryEntry } from "@/lib/sporttery";

type HistoryResponse = {
  success: boolean;
  data?: { matchId: string; pool: string; list: SportteryHistoryEntry[]; updatedAt: string };
  error?: { code: string; message: string };
};

const cache = new Map<string, SportteryHistoryEntry[]>();

function TrendSymbol({ value }: { value: string }) {
  if (value === "1") return <span className="odds-trend up">↑</span>;
  if (value === "-1") return <span className="odds-trend down">↓</span>;
  return <span className="odds-trend none">—</span>;
}

type LoadState = {
  loading: boolean;
  error: string | null;
  list: SportteryHistoryEntry[];
};

const IDLE: LoadState = { loading: false, error: null, list: [] };

export function OddsHistoryDetails({
  matchId,
  pool: initialPool,
}: {
  matchId: string;
  pool: string;
}) {
  const [pool, setPool] = useState<string>(initialPool);
  const [state, setState] = useState<LoadState>(IDLE);

  const load = useCallback(
    async (targetPool: string) => {
      const key = `${matchId}:${targetPool}`;
      const cached = cache.get(key);
      if (cached) {
        setState({ loading: false, error: null, list: cached });
        return;
      }
      setState({ loading: true, error: null, list: [] });
      try {
        const url = `/api/internal/odds-history?matchId=${encodeURIComponent(matchId)}&pool=${encodeURIComponent(targetPool)}`;
        const res = await fetch(url, { headers: { Accept: "application/json" } });
        const json = (await res.json()) as HistoryResponse;
        if (!json.success || !json.data) {
          throw new Error(json.error?.message || `HTTP ${res.status}`);
        }
        cache.set(key, json.data.list);
        setState({ loading: false, error: null, list: json.data.list });
      } catch (err) {
        setState({
          loading: false,
          error: err instanceof Error ? err.message : "Failed to load",
          list: [],
        });
      }
    },
    [matchId],
  );

  const handleToggle = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) void load(pool);
    },
    [load, pool],
  );

  const handlePoolChange = useCallback(
    (nextPool: string) => {
      setPool(nextPool);
      void load(nextPool);
    },
    [load],
  );

  return (
    <details
      className="odds-history"
      onToggle={(e) => handleToggle((e.currentTarget as HTMLDetailsElement).open)}
    >
      <summary>
        <span className="odds-history-title">查看赔率变化历史</span>
        <span className="odds-history-chevron" aria-hidden>▾</span>
      </summary>
      <div className="odds-history-body">
        <div className="odds-history-switcher">
          {POOL_CODES.map((code) => (
            <button
              key={code}
              type="button"
              className={`chip-link ${pool === code ? "active" : ""}`}
              onClick={() => handlePoolChange(code)}
            >
              {POOL_NAMES[code]}
            </button>
          ))}
        </div>
        {state.loading ? (
          <p className="odds-history-empty">加载中…</p>
        ) : state.error ? (
          <p className="odds-history-empty">拉取失败：{state.error}</p>
        ) : state.list.length === 0 ? (
          <p className="odds-history-empty">暂无历史数据。</p>
        ) : (
          <table className="odds-history-table">
            <thead>
              <tr>
                <th>时间</th>
                <th>主</th>
                <th>平</th>
                <th>客</th>
              </tr>
            </thead>
            <tbody>
              {state.list.map((entry, i) => (
                <tr key={`${entry.updateDate}-${entry.updateTime}-${i}`}>
                  <td className="odds-history-time">
                    {entry.updateDate?.slice(5) || "--"}
                    {" "}
                    {entry.updateTime?.slice(0, 5) || "--:--"}
                  </td>
                  <td>
                    <span className="odds-history-value">{entry.h || "—"}</span>
                    <TrendSymbol value={entry.hTrend} />
                  </td>
                  <td>
                    <span className="odds-history-value">{entry.d || "—"}</span>
                    <TrendSymbol value={entry.dTrend} />
                  </td>
                  <td>
                    <span className="odds-history-value">{entry.a || "—"}</span>
                    <TrendSymbol value={entry.aTrend} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </details>
  );
}
