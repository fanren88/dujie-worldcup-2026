type SeasonRecord = {
  season?: string;
  description?: string;
  groupMatches?: string[];
  url?: string;
};

type HistoryData = {
  records?: SeasonRecord[];
};

export function TeamHistoryView({ data }: { data: Record<string, unknown> }) {
  const history = data as HistoryData;
  const records = history.records || [];

  if (!records.length) {
    return (
      <div className="team-overview">
        <div className="empty">该球队暂无历史成绩数据。</div>
      </div>
    );
  }

  const latest = records[0];

  return (
    <div className="team-overview">
      <div className="team-summary-cards">
        <div className="team-summary-card team-summary-card-red">
          <p className="team-summary-kicker">参赛总览</p>
          <strong className="team-summary-headline">{records.length} 届世界杯</strong>
          {latest && (
            <span className="team-summary-sub">
              {latest.season}
              {latest.description ? `：${latest.description}` : ""}
            </span>
          )}
        </div>
      </div>

      <section className="data-section">
        <div className="section-title">
          <div>
            <p className="section-kicker">Tournament archive</p>
            <h2>历届成绩</h2>
          </div>
          <span className="badge muted">{records.length} 届</span>
        </div>
        <ul className="history-list">
          {records.map((record, index) => {
            const groupMatches = record.groupMatches || [];
            const isOpen = index === 0;
            return (
              <li className="history-fold-item" key={`${record.season}-${index}`}>
                <details className="odds-group team-fold" open={isOpen}>
                  <summary>
                    <span className="odds-group-chevron" aria-hidden>▾</span>
                    <span className="odds-group-title">{record.season || "—"}</span>
                    {record.description && (
                      <span className="odds-group-count">{record.description.split("，")[0]}</span>
                    )}
                  </summary>
                  <div className="odds-group-body">
                    {record.description && <p className="history-detail">{record.description}</p>}
                    {record.url && (
                      <a
                        href={record.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-link"
                      >
                        查看百科详情 ↗
                      </a>
                    )}
                    {groupMatches.length > 0 && (
                      <ul className="history-matches">
                        {groupMatches.slice(0, 8).map((match, i) => (
                          <li key={i}><span>{match}</span></li>
                        ))}
                      </ul>
                    )}
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
