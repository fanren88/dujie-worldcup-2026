import { timingSafeEqual } from "node:crypto";
import { getRequiredEnv } from "@/lib/env";

export function verifyApiKey(authorization: string | null): boolean {
  const value = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!value) return false;
  const expected = getRequiredEnv("WORLDCUP_API_KEY");
  return value.length === expected.length &&
    timingSafeEqual(Buffer.from(value), Buffer.from(expected));
}

export function verifyInternalAuthorization(authorization: string | null): boolean {
  const value = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!value) return false;
  const candidates = [
    getRequiredEnv("CRON_SECRET"),
    getRequiredEnv("WORLDCUP_API_KEY"),
  ];
  return candidates.some(
    (expected) =>
      value.length === expected.length &&
      timingSafeEqual(Buffer.from(value), Buffer.from(expected)),
  );
}
