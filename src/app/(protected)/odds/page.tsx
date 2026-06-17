import { OddsBoard } from "@/components/odds-board";
import { getSportteryOdds } from "@/lib/sporttery";
import { safely } from "@/lib/ui";

type Props = { searchParams: Promise<{ pool?: string }> };

export default async function OddsPage({ searchParams }: Props) {
  const { pool = "summary" } = await searchParams;
  const result = await safely(getSportteryOdds({ worldCupOnly: true }), null);
  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">MARKET WATCH / READ ONLY</p>
          <h1>市场风向</h1>
        </div>
      </header>
      <div className="notice">
        这里不是投注入口，只用赔率观察市场更看好哪种结果。一般来说，数字越低代表越被看好；箭头表示赔率相比之前的变化。
      </div>
      <section className="section content-card">
        <div>
          <p className="content-kicker">新手看板</p>
          <h2>先看市场更偏向谁</h2>
          <p className="lede">默认只展示最容易理解的胜负、让球和进球倾向；比分、半全场等高级玩法可以通过上方筛选继续查看。</p>
        </div>
        <OddsBoard matches={result?.data || []} pool={pool} />
      </section>
      <p className="footnote">数据来源：中国体育彩票竞彩官方接口（mobile 端），仅供个人研究和数据观察，不构成购买、投注或收益建议。请遵守所在地法律并理性参与。</p>
    </>
  );
}
