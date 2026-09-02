export const DEFAULT_SITE_URL = "https://www.duncaanholidays.com";

export function getSiteUrl(): string {
  // Prefer an explicit env var for flexibility across environments.
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl) return envUrl.replace(/\/+$/, "");

  // Vercel sets VERCEL_URL without protocol.
  const vercelUrl = process.env.VERCEL_URL;
  if (vercelUrl) return `https://${vercelUrl}`.replace(/\/+$/, "");

  return DEFAULT_SITE_URL;
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}
