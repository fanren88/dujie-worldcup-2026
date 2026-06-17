import { Flag } from "@/components/flag";

type PlayerData = {
  wiki?: {
    num?: number | string;
    nickName?: string;
    height?: string;
    weight?: string;
    detail?: {
      position?: string;
      heavyFoot?: string;
      age?: number | string;
      national?: string;
      socialStatus?: string;
      socialStatusUnit?: string;
    };
    list?: Array<{ name?: string; content?: string }>;
  };
  ability?: {
    overall?: string;
    overallColor?: string;
    radarDims?: Array<{ name?: string; value?: string; level?: number }>;
  };
  honor?: Array<{
    title?: string;
    years?: (string | number)[];
  }>;
};

function asString(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

export function PlayerInfoView({ data }: { data: Record<string, unknown> }) {
  const player = data as PlayerData;
  const wiki = player.wiki;
  const detail = wiki?.detail;
  const ability = player.ability;
  const nationality = asString(detail?.national);

  const facts: Array<{ label: string; value: string }> = [
    { label: "球衣号码", value: wiki?.num ? `#${wiki.num}` : "—" },
    { label: "英文名", value: asString(wiki?.nickName) },
    { label: "国籍", value: nationality },
    { label: "年龄", value: detail?.age ? `${detail.age} 岁` : "—" },
    { label: "身高", value: asString(wiki?.height) },
    { label: "体重", value: asString(wiki?.weight) },
    { label: "位置", value: asString(detail?.position) },
    { label: "惯用脚", value: asString(detail?.heavyFoot) },
    {
      label: "身价",
      value: detail?.socialStatus
        ? `${detail.socialStatus} ${asString(detail.socialStatusUnit).trim() || ""}`.trim()
        : "—",
    },
  ];

  const overall = ability?.overall;
  const radarDims = ability?.radarDims || [];
  const honors = player.honor || [];

  return (
    <div className="player-view">
      <section className="card player-hero">
        <Flag team={nationality} size={56} />
        <div className="player-hero-meta">
          <p className="content-kicker">{detail?.position || "球员档案"}</p>
          <h2>{wiki?.nickName || "未知名球员"}</h2>
          {overall && (
            <span className="player-overall" style={ability?.overallColor ? { color: ability.overallColor } : undefined}>
              {overall}
            </span>
          )}
        </div>
      </section>

      <section className="data-section">
        <h2>关键资料</h2>
        <dl className="data-grid">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {radarDims.length > 0 && (
        <section className="data-section">
          <h2>能力维度</h2>
          <div className="ability-bars">
            {radarDims.map((dim, index) => {
              const value = Number(dim?.value || 0);
              return (
                <div className="ability-bar" key={dim?.name || index}>
                  <div className="ability-bar-head">
                    <span>{dim?.name}</span>
                    <strong>{dim?.value}</strong>
                  </div>
                  <div className="ability-bar-track">
                    <span
                      className="ability-bar-fill"
                      style={{ width: `${Math.min(100, value)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {honors.length > 0 && (
        <section className="data-section">
          <h2>荣誉</h2>
          <ul className="honor-list">
            {honors.map((award, index) => (
              <li key={`${award.title}-${index}`}>
                <strong>{award.title}</strong>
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
