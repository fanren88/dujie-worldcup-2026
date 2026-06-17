import { createAgentUIStreamResponse } from "ai";
import type { NextRequest } from "next/server";
import { createWorldCupAgent } from "@/lib/ai/agent";
import { getAiConfiguration } from "@/lib/ai/provider";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clientId(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return process.env.NODE_ENV !== "production";
  const host = request.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function messageTextLength(messages: unknown[]): number {
  return JSON.stringify(messages).length;
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Cross-origin chat requests are not allowed." }, { status: 403 });
  }
  const rate = checkRateLimit(`ai:${clientId(request)}`, 20, 60 * 60 * 1000);
  if (!rate.allowed) {
    return Response.json(
      { error: "Too many AI requests." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfter) } },
    );
  }
  if (!getAiConfiguration().configured) {
    return Response.json(
      { error: "AI 尚未配置，请在 .env.local 中填写 AI_API_KEY、AI_BASE_URL 和 AI_MODEL。" },
      { status: 503 },
    );
  }

  const body = (await request.json()) as { messages?: unknown[] };
  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (!messages.length || messages.length > 30 || messageTextLength(messages) > 30_000) {
    return Response.json({ error: "Invalid or oversized message history." }, { status: 400 });
  }

  try {
    return await createAgentUIStreamResponse({
      agent: createWorldCupAgent(),
      uiMessages: messages,
      abortSignal: request.signal,
      timeout: { totalMs: 90_000 },
    });
  } catch (error) {
    console.error(JSON.stringify({
      level: "error",
      event: "ai_chat_failure",
      message: error instanceof Error ? error.message : String(error),
    }));
    return Response.json({ error: "AI 服务暂时不可用。" }, { status: 502 });
  }
}
