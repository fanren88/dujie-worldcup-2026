import { afterEach, describe, expect, it } from "vitest";
import { getAiConfiguration } from "@/lib/ai/provider";

const original = {
  AI_API_KEY: process.env.AI_API_KEY,
  AI_BASE_URL: process.env.AI_BASE_URL,
  AI_MODEL: process.env.AI_MODEL,
};

afterEach(() => {
  Object.assign(process.env, original);
});

describe("AI configuration", () => {
  it("requires all three server-only model variables", () => {
    delete process.env.AI_API_KEY;
    process.env.AI_BASE_URL = "https://example.com/v1";
    process.env.AI_MODEL = "model";
    expect(getAiConfiguration().configured).toBe(false);

    process.env.AI_API_KEY = "secret";
    expect(getAiConfiguration().configured).toBe(true);
  });
});
