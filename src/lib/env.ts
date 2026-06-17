const isProduction = process.env.NODE_ENV === "production";

export function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value && isProduction) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value || `development-${name.toLowerCase()}`;
}
