import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  allowedDevOrigins: [
    "192.168.71.107",
    "http://192.168.71.107:3000",
    "192.168.131.46",
    "http://192.168.131.46:3000",
  ],
  outputFileTracingIncludes: {
    "/*": ["./skills/haizei-worldcup-2026-skill/data/teams.json"],
  },
};

export default nextConfig;
