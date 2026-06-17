type NewsItem = {
  title?: string;
  link?: string;
  linkType?: number | string;
  endTime?: string;
  factorTime?: string;
  source?: string;
  nid?: string;
  img?: string;
  single?: number | string;
};

type NewsData = {
  total?: number;
  newsList?: NewsItem[];
};

function asString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

export function PlayerNewsView({ data }: { data: Record<string, unknown> }) {
  const news = data as NewsData;
  const items = news.newsList || [];

  if (!items.length) {
    return (
      <div className="player-view">
        <div className="empty">暂无相关新闻动态。</div>
      </div>
    );
  }

  return (
    <div className="player-view">
      <section className="data-section">
        <div className="section-title">
          <div>
            <p className="section-kicker">Player wire</p>
            <h2>球员动态</h2>
          </div>
          {news.total ? <span className="badge muted">{news.total} 条</span> : null}
        </div>
        <ul className="news-list">
          {items.map((item, index) => {
            const title = asString(item.title);
            const meta = [
              item.source,
              item.factorTime || item.endTime,
            ].filter(Boolean).map(String);
            const body = (
              <>
                {item.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.img} alt="" className="news-thumb" loading="lazy" />
                ) : null}
                <div className="news-body">
                  <h3>{title}</h3>
                  {meta.length > 0 && (
                    <p className="news-meta">{meta.join(" · ")}</p>
                  )}
                </div>
              </>
            );
            return (
              <li className="news-card" key={item.nid || index}>
                {item.link ? (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {body}
                  </a>
                ) : (
                  body
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
