#!/usr/bin/env node
// Restores a pg_dump snapshot (created by db-backup.mjs) into DATABASE_URL.
// Usage: npm run db:restore -- backups/backup-2026-10-07T12-00-00-000Z.dump
// Requires the PostgreSQL client tools (pg_restore) to be installed and on PATH.
import "dotenv/config";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { resolveBinary } from "./pg-binary.mjs";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is not set. Add it to your .env file.");
  process.exit(1);
}

const file = process.argv[2];
if (!file) {
  console.error("Usage: npm run db:restore -- <path-to-backup.dump>");
  process.exit(1);
}
if (!existsSync(file)) {
  console.error(`Backup file not found: ${file}`);
  process.exit(1);
}

console.log(`Restoring ${file} into DATABASE_URL ...`);
console.log("WARNING: this will drop and recreate existing objects (--clean --if-exists).");

const pgRestore = spawn(
  resolveBinary("pg_restore"),
  ["--clean", "--if-exists", "--no-owner", "--no-privileges", "-d", databaseUrl, file],
  { stdio: "inherit" }
);

pgRestore.on("error", (err) => {
  if (err.code === "ENOENT") {
    console.error(
      "pg_restore was not found. Install the PostgreSQL client tools (https://www.postgresql.org/download/) and ensure pg_restore is on your PATH."
    );
  } else {
    console.error(err);
  }
  process.exit(1);
});

pgRestore.on("close", (code) => {
  if (code === 0) {
    console.log("Restore complete.");
  } else {
    console.error(`pg_restore exited with code ${code}`);
  }
  process.exit(code ?? 1);
});
