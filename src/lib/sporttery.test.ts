import { describe, expect, it } from "vitest";
import { normalizeSporttery, normalizeSportteryHistory } from "@/lib/sporttery";

describe("normalizeSporttery", () => {
  it("flattens league groups and normalizes win/draw/loss odds", () => {
    const matches = normalizeSporttery({
      matchInfoList: [{
        subMatchList: [{
          matchId: "100",
          matchNumStr: "周一001",
          leagueAllName: "世界杯",
          homeTeamAllName: "巴西",
          awayTeamAllName: "摩洛哥",
          matchDate: "2026-06-15",
          matchTime: "06:00",
          poolList: [{ poolCode: "HAD", single: "1", cbtValue: "0" }],
          had: { h: "1.80", d: "3.20", a: "4.10", hf: "1", df: "-1", af: "" },
        }],
      }],
    });
    expect(matches).toHaveLength(1);
    expect(matches[0].homeTeam).toBe("巴西");
    expect(matches[0].pools[0]).toMatchObject({
      poolCode: "had",
      homeWin: "1.80",
      draw: "3.20",
      awayWin: "4.10",
      homeTrend: "1",
      drawTrend: "-1",
      awayTrend: "",
      single: "1",
      cbt: "0",
    });
  });

  it("parses hhad pool with goalLine and trends", () => {
    const matches = normalizeSporttery({
      matchInfoList: [{
        subMatchList: [{
          matchId: "101",
          leagueAllName: "世界杯",
          homeTeamAllName: "法国",
          awayTeamAllName: "日本",
          poolList: [{ poolCode: "HHAD", single: "0", cbtValue: "1" }],
          hhad: { h: "1.95", d: "3.40", a: "3.60", goalLine: "-1", hf: "-1", df: "", af: "1" },
        }],
      }],
    });
    const pool = matches[0].pools[0];
    expect(pool.poolCode).toBe("hhad");
    expect(pool.goalLine).toBe("-1");
    expect(pool.homeWin).toBe("1.95");
    expect(pool.homeTrend).toBe("-1");
    expect(pool.awayTrend).toBe("1");
    expect(pool.single).toBe("0");
    expect(pool.cbt).toBe("1");
  });

  it("parses crs pool into away/draw/home score maps with trends", () => {
    const matches = normalizeSporttery({
      matchInfoList: [{
        subMatchList: [{
          matchId: "102",
          leagueAllName: "世界杯",
          homeTeamAllName: "阿根廷",
          awayTeamAllName: "加拿大",
          poolList: [{ poolCode: "CRS", single: "1", cbtValue: "0" }],
          crs: {
            s01s00: "8.50", s01s00f: "1",
            s00s01: "9.00",
            s00s00: "6.50", s00s00f: "-1",
            s1sh: "30.00",
            s1sa: "35.00",
            s1sd: "18.00",
          },
        }],
      }],
    });
    const pool = matches[0].pools[0];
    expect(pool.poolCode).toBe("crs");
    expect(pool.scores?.["1:0"]).toBe("8.50");
    expect(pool.scoreTrends?.["1:0"]).toBe("1");
    expect(pool.scores?.["0:1"]).toBe("9.00");
    expect(pool.scoreTrends?.["0:1"]).toBe("");
    expect(pool.scores?.["0:0"]).toBe("6.50");
    expect(pool.scores?.["主胜其他"]).toBe("30.00");
    expect(pool.scores?.["客胜其他"]).toBe("35.00");
    expect(pool.scores?.["平其他"]).toBe("18.00");
    expect(pool.single).toBe("1");
  });

  it("parses ttg pool with 0..7+ goals buckets", () => {
    const matches = normalizeSporttery({
      matchInfoList: [{
        subMatchList: [{
          matchId: "103",
          leagueAllName: "世界杯",
          homeTeamAllName: "西班牙",
          awayTeamAllName: "荷兰",
          poolList: [{ poolCode: "TTG" }],
          ttg: { s0: "9.5", s1: "4.2", s2: "3.0", s3: "3.4", s4: "5.0", s5: "9.0", s6: "16.0", s7: "22.0" },
        }],
      }],
    });
    const pool = matches[0].pools[0];
    expect(pool.poolCode).toBe("ttg");
    expect(pool.goals?.["0"]).toBe("9.5");
    expect(pool.goals?.["7+"]).toBe("22.0");
    expect(Object.keys(pool.goals || {})).toHaveLength(8);
  });

  it("parses hafu pool with 9 options and trend map", () => {
    const matches = normalizeSporttery({
      matchInfoList: [{
        subMatchList: [{
          matchId: "104",
          leagueAllName: "世界杯",
          homeTeamAllName: "英格兰",
          awayTeamAllName: "威尔士",
          poolList: [{ poolCode: "HAFU" }],
          hafu: {
            hh: "3.5", hd: "9.0", ha: "20.0",
            dh: "6.5", dd: "5.5", da: "11.0",
            ah: "15.0", ad: "13.0", aa: "8.0",
            hhf: "1", ddf: "-1",
          },
        }],
      }],
    });
    const pool = matches[0].pools[0];
    expect(pool.poolCode).toBe("hafu");
    expect(pool.options?.["胜胜"]).toBe("3.5");
    expect(pool.options?.["负负"]).toBe("8.0");
    expect(pool.optionsTrends?.["胜胜"]).toBe("1");
    expect(pool.optionsTrends?.["平平"]).toBe("-1");
    expect(Object.keys(pool.options || {})).toHaveLength(9);
  });

  it("parses hilo pool with goalLine, over/under and trends", () => {
    const matches = normalizeSporttery({
      matchInfoList: [{
        subMatchList: [{
          matchId: "105",
          leagueAllName: "世界杯",
          homeTeamAllName: "德国",
          awayTeamAllName: "墨西哥",
          poolList: [{ poolCode: "HILO" }],
          hilo: { goalLine: "2.5", h: "1.85", l: "1.95", hf: "-1", lf: "1" },
        }],
      }],
    });
    const pool = matches[0].pools[0];
    expect(pool.poolCode).toBe("hilo");
    expect(pool.goalLine).toBe("2.5");
    expect(pool.over).toBe("1.85");
    expect(pool.under).toBe("1.95");
    expect(pool.overTrend).toBe("-1");
    expect(pool.underTrend).toBe("1");
  });

  it("skips poolList entries whose odds object is missing", () => {
    const matches = normalizeSporttery({
      matchInfoList: [{
        subMatchList: [{
          matchId: "106",
          leagueAllName: "世界杯",
          homeTeamAllName: "A",
          awayTeamAllName: "B",
          poolList: [
            { poolCode: "HAD", single: "1" },
            { poolCode: "CRS" },
          ],
          had: { h: "1.5", d: "3.0", a: "5.0" },
        }],
      }],
    });
    expect(matches[0].pools).toHaveLength(1);
    expect(matches[0].pools[0].poolCode).toBe("had");
  });
});

describe("normalizeSportteryHistory", () => {
  it("maps hadList entries with trend flags and update timestamps", () => {
    const list = normalizeSportteryHistory(
      {
        hadList: [
          { h: "1.80", d: "3.20", a: "4.10", hf: "1", df: "", af: "-1", updateDate: "2026-06-15", updateTime: "10:30:00" },
          { h: "1.75", d: "3.40", a: "4.30", hf: "-1", df: "1", af: "1", updateDate: "2026-06-15", updateTime: "14:00:00" },
        ],
      },
      "had",
    );
    expect(list).toHaveLength(2);
    expect(list[0]).toMatchObject({
      h: "1.80", d: "3.20", a: "4.10",
      hTrend: "1", dTrend: "", aTrend: "-1",
      updateDate: "2026-06-15", updateTime: "10:30:00",
    });
    expect(list[1].hTrend).toBe("-1");
  });

  it("returns empty array when the requested pool key is absent", () => {
    const list = normalizeSportteryHistory({ hadList: [] }, "crs");
    expect(list).toEqual([]);
  });
});
