import { describe, expect, it } from "vitest";
import { cached, clearMemoryCache } from "@/lib/cache";

describe("memory cache", () => {
  it("reuses values inside the TTL", async () => {
    clearMemoryCache();
    let calls = 0;
    const loader = async () => ++calls;
    const first = await cached("test", 1000, loader);
    const second = await cached("test", 1000, loader);
    expect(first).toEqual({ data: 1, cached: false });
    expect(second).toEqual({ data: 1, cached: true });
    expect(calls).toBe(1);
  });
});
