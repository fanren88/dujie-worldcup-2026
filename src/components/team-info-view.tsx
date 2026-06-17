type BaseInfoItem = { name?: string; content?: string; link?: string };
type InfoData = {
  baseInfo?: { title?: string; items?: BaseInfoItem[] };
  honor?: {
    title?: string;
    awards?: Array<{ title?: string; years?: (string | number)[] }>;
  };
};

function asString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

export function TeamInfoView({ data }: { data: Record<string, unknown> }) {
  const info = data as InfoData;
  const items = info.baseInfo?.items || [];
  const awards = info.honor?.awards || [];

  if (!items.length && !awards.length) {
    return (
      <div className="team-overview">
        <div className="empty">该球队的资料数据暂不可用。</div>
      </div>
    );
  }

  return (
    <div className="team-overview">
      {items.length > 0 && (
        <section className="data-section">
          <h2>{info.baseInfo?.title || "基本资料"}</h2>
          <dl className="data-grid">
            {items.map((item) => {
              const content = item.link ? (
                <a href={item.link} target="_blank" rel="noopener noreferrer">
                  {asString(item.content)}
                </a>
              ) : (
                asString(item.content)
              );
              return (
                <div key={item.name}>
                  <dt>{asString(item.name)}</dt>
                  <dd>{content}</dd>
                </div>
              );
            })}
          </dl>
        </section>
      )}

      {awards.length > 0 && (
        <section className="data-section">
          <h2>{info.honor?.title || "荣誉"}</h2>
          <ul className="honor-list">
            {awards.map((award, index) => (
              <li key={`${award.title}-${index}`}>
                <strong>{asString(award.title)}</strong>
                {award.years && award.years.length > 0 && (
                  <span>{award.years.join(" · ")}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
