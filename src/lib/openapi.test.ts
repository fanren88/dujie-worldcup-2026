import { describe, expect, it } from "vitest";
import { buildOpenApi } from "@/lib/openapi";

describe("OpenAPI document", () => {
  it("documents authentication and aggregate endpoints", () => {
    const document = buildOpenApi("https://example.com");
    expect(document.openapi).toBe("3.1.0");
    expect(document.components.securitySchemes.bearerAuth).toEqual({
      type: "http",
      scheme: "bearer",
    });
    expect(document.paths["/api/v1/briefings/daily"]).toBeDefined();
    expect(document.paths["/api/v1/matches/live"]).toBeDefined();
    expect(document.paths["/api/v1/schedule/summary"]).toBeDefined();
    expect(JSON.stringify(document)).not.toContain("WORLDCUP_API_KEY");
  });
});
