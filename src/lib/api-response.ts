import { NextResponse } from "next/server";
import type { ServiceResult } from "@/lib/types";

export function requestId(): string {
  return crypto.randomUUID();
}

export function success<T>(
  data: T,
  meta: Partial<Omit<ServiceResult<unknown>, "data">> = {},
  id = requestId(),
) {
  return NextResponse.json({
    success: true,
    data,
    meta: {
      source: meta.source || "worldcup-service",
      updatedAt: meta.updatedAt || new Date().toISOString(),
      cached: meta.cached || false,
      dataStale: meta.dataStale || false,
      requestId: id,
    },
  });
}

export function failure(
  status: number,
  code: string,
  message: string,
  id = requestId(),
  headers?: HeadersInit,
) {
  return NextResponse.json(
    {
      success: false,
      error: { code, message, requestId: id },
    },
    { status, headers },
  );
}
