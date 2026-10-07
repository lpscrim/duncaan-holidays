// Shared helper for db-backup.mjs / db-restore.mjs.
// Locates a Postgres client binary (pg_dump / pg_restore), falling back to
// scanning common Windows install locations when it isn't on PATH yet
// (e.g. right after installing PostgreSQL, before PATH changes propagate).
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

function isOnPath(bin) {
  try {
    const cmd = process.platform === "win32" ? "where" : "which";
    execFileSync(cmd, [bin], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function findWindowsInstall(bin) {
  const base = "C:\\Program Files\\PostgreSQL";
  if (!existsSync(base)) return null;

  const versions = readdirSync(base, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => Number(b) - Number(a)); // prefer newest version

  for (const version of versions) {
    const candidate = join(base, version, "bin", `${bin}.exe`);
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

export function resolveBinary(bin) {
  if (isOnPath(bin)) return bin;
  if (process.platform === "win32") {
    const found = findWindowsInstall(bin);
    if (found) return found;
  }
  // Fall back to the bare name; the caller's ENOENT handler explains what to do.
  return bin;
}
