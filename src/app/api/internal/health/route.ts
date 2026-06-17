import type { NextRequest } from "next/server";
import { verifyInternalAuthorization } from "@/lib/auth";
import { failure, success } from "@/lib/api-response";
import { memoryCacheSize } from "@/lib/cache";
import { getSchedule } from "@/lib/worldcup";
import { getSportteryOdds } from "@/lib/sporttery";
import { getAiConfiguration } from "@/lib/ai/provider";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!verifyInternalAuthorization(request.headers.get("authorization"))) {
    return failure(401, "UNAUTHORIZED", "Internal authorization required.");
  }

  const [baidu, sporttery] = await Promise.allSettled([
    getSchedule(),
    getSportteryOdds(),
  ]);

  return success({
    checkedAt: new Date().toISOString(),
    providers: {
      baiduSports: {
        ok: baidu.status === "fulfilled",
        stale: baidu.status === "fulfilled" ? baidu.value.dataStale : null,
      },
      sporttery: { ok: sporttery.status === "fulfilled" },
      ai: {
        ok: getAiConfiguration().configured,
        provider: getAiConfiguration().provider,
        model: getAiConfiguration().model,
      },
    },
    memoryCacheEntries: memoryCacheSize(),
  });
}
