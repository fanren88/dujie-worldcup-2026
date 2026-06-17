import { beforeEach, describe, expect, it } from "vitest";
import { verifyApiKey, verifyInternalAuthorization } from "@/lib/auth";

describe("authentication", () => {
  beforeEach(() => {
    process.env.WORLDCUP_API_KEY = "test-api-key-123456789";
    process.env.CRON_SECRET = "test-cron-secret-123456789";
  });

  it("requires an exact bearer API key", () => {
    expect(verifyApiKey("Bearer test-api-key-123456789")).toBe(true);
    expect(verifyApiKey("Bearer wrong")).toBe(false);
    expect(verifyApiKey(null)).toBe(false);
  });

  it("accepts either API or cron keys for internal routes", () => {
    expect(verifyInternalAuthorization("Bearer test-api-key-123456789")).toBe(true);
    expect(verifyInternalAuthorization("Bearer test-cron-secret-123456789")).toBe(true);
    expect(verifyInternalAuthorization("Bearer wrong")).toBe(false);
  });
});
