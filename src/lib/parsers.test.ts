import { describe, expect, it } from "vitest";
import scheduleModule from "../../skills/haizei-worldcup-2026-skill/scripts/worldcup-schedule.js";
import matchModule from "../../skills/haizei-worldcup-2026-skill/scripts/worldcup-match.js";

const schedule = scheduleModule as {
  extractScheduleJson(html: string): Array<{ list: unknown[] }>;
};
const match = matchModule as {
  extractDetailJson(html: string): {
    header: Record<string, unknown>;
    tabData: Record<string, unknown>;
  };
};

describe("legacy parser fixtures", () => {
  it("extracts stringified schedule blocks", () => {
    const blocks = [
      {
        time: "2026-06-14",
        dateText: "06-14/今天",
        list: JSON.stringify([{ matchId: "m1", oriKey: "世界杯#2026-06-14#甲vs乙" }]),
      },
    ];
    const html = `<script>{"all":{"data":${JSON.stringify(blocks)}}}</script>`;
    const result = schedule.extractScheduleJson(html);
    expect(result[0].list).toEqual([
      { matchId: "m1", oriKey: "世界杯#2026-06-14#甲vs乙" },
    ]);
  });

  it("extracts finished and live match headers", () => {
    const finished = match.extractDetailJson(
      'prefix"data":{"header":{"game":"世界杯","status":"已结束"}}middle"data":{"items":[1]}suffix',
    );
    const live = match.extractDetailJson(
      'prefix"data":{"headLive":{"game":"世界杯","status":"进行中"}}middle"data":{"events":[1]}suffix',
    );
    expect(finished.header.status).toBe("已结束");
    expect(finished.tabData.items).toEqual([1]);
    expect(live.header.status).toBe("进行中");
    expect(live.tabData.events).toEqual([1]);
  });

  it("rejects changed upstream markup instead of returning empty data", () => {
    expect(() => schedule.extractScheduleJson("<html>changed</html>")).toThrow(
      "未找到赛程 JSON 数据标记",
    );
    expect(() => match.extractDetailJson("<html>changed</html>")).toThrow(
      "未找到比赛详情 JSON 数据",
    );
  });
});
