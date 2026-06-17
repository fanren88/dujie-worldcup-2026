import type { NextRequest } from "next/server";
import { verifyInternalAuthorization } from "@/lib/auth";
import { clearMemoryCache } from "@/lib/cache";
import { failure, success } from "@/lib/api-response";
import { refreshCoreSnapshots } from "@/lib/worldcup";

export const runtime = "nodejs";
export const maxDuration = 300;

async function refresh(request: NextRequest) {
  if (!verifyInternalAuthorization(request.headers.get("authorization"))) {
    return failure(401, "UNAUTHORIZED", "Internal authorization required.");
  }
  clearMemoryCache();
  const results = await refreshCoreSnapshots();
  return success({ refreshedAt: new Date().toISOString(), results });
}

export const GET = refresh;
export const POST = refresh;
