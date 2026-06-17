export function buildOpenApi(baseUrl: string) {
  const bearer = [{ bearerAuth: [] }];
  const jsonResponse = {
    "200": {
      description: "Successful response",
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/SuccessResponse" },
        },
      },
    },
    "401": { description: "Missing or invalid API key" },
    "429": { description: "Rate limit exceeded" },
    "502": { description: "Upstream data source unavailable" },
  };
  return {
    openapi: "3.1.0",
    info: {
      title: "Haizei World Cup 2026 API",
      version: "1.0.0",
      description:
        "Read-only 2026 FIFA World Cup data API. Send the API key as a Bearer token.",
    },
    servers: [{ url: baseUrl }],
    security: bearer,
    paths: {
      "/api/v1/search": {
        get: {
          summary: "Search teams, matches and ranked players",
          parameters: [
            { name: "q", in: "query", required: true, schema: { type: "string" } },
          ],
          responses: jsonResponse,
        },
      },
      "/api/v1/tournament": {
        get: { summary: "Tournament metadata", responses: jsonResponse },
      },
      "/api/v1/teams": {
        get: {
          summary: "List teams, optionally filtered by group, pot or host status",
          responses: jsonResponse,
        },
      },
      "/api/v1/teams/{id}": {
        get: {
          summary: "Team information",
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: jsonResponse,
        },
      },
      "/api/v1/teams/{id}/{view}": {
        get: {
          summary: "Team lineup, schedule, history or stats",
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
            {
              name: "view",
              in: "path",
              required: true,
              schema: {
                type: "string",
                enum: ["lineup", "schedule", "history", "stats", "overview", "qualification"],
              },
            },
          ],
          responses: jsonResponse,
        },
      },
      "/api/v1/schedule": {
        get: {
          summary: "Filter the World Cup schedule",
          parameters: ["date", "group", "team", "stage", "status"].map((name) => ({
            name,
            in: "query",
            schema: { type: "string" },
          })),
          responses: jsonResponse,
        },
      },
      "/api/v1/schedule/summary": {
        get: { summary: "Schedule dates, counts and currently live matches", responses: jsonResponse },
      },
      "/api/v1/matches/live": {
        get: { summary: "List currently live matches", responses: jsonResponse },
      },
      "/api/v1/matches/{id}": {
        get: {
          summary: "Match information",
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: jsonResponse,
        },
      },
      "/api/v1/matches/{id}/{view}": {
        get: {
          summary: "Match analysis, lineup, live events, stats or combined report",
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
            {
              name: "view",
              in: "path",
              required: true,
              schema: {
                type: "string",
                enum: ["analysis", "lineup", "live", "stats", "odds", "report"],
              },
            },
          ],
          responses: jsonResponse,
        },
      },
      "/api/v1/players/{id}": {
        get: {
          summary: "Player information",
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: jsonResponse,
        },
      },
      "/api/v1/players": {
        get: { summary: "Search the archived full player index", responses: jsonResponse },
      },
      "/api/v1/players/{id}/{view}": {
        get: {
          summary: "Player news, schedule or stats",
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
            {
              name: "view",
              in: "path",
              required: true,
              schema: { type: "string", enum: ["news", "schedule", "ratings", "stats"] },
            },
          ],
          responses: jsonResponse,
        },
      },
      "/api/v1/rankings/{type}": {
        get: {
          summary: "Standings, player, FIFA or knockout rankings",
          parameters: [
            {
              name: "type",
              in: "path",
              required: true,
              schema: {
                type: "string",
                enum: ["standings", "players", "fifa", "knockout"],
              },
            },
          ],
          responses: jsonResponse,
        },
      },
      "/api/v1/briefings/daily": {
        get: {
          summary: "AI-friendly daily briefing",
          parameters: [
            {
              name: "date",
              in: "query",
              required: false,
              schema: { type: "string", format: "date" },
            },
          ],
          responses: jsonResponse,
        },
      },
    },
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer" },
      },
      schemas: {
        SuccessResponse: {
          type: "object",
          required: ["success", "data", "meta"],
          properties: {
            success: { const: true },
            data: {},
            meta: {
              type: "object",
              required: [
                "source",
                "updatedAt",
                "cached",
                "dataStale",
                "requestId",
              ],
              properties: {
                source: { type: "string" },
                updatedAt: { type: "string", format: "date-time" },
                cached: { type: "boolean" },
                dataStale: { type: "boolean" },
                requestId: { type: "string", format: "uuid" },
              },
            },
          },
        },
      },
    },
  };
}
