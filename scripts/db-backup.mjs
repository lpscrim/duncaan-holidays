#!/usr/bin/env node
// Creates a timestamped pg_dump snapshot of DATABASE_URL into /backups.
// Requires the PostgreSQL client tools (pg_dump) to be installed and on PATH.
import "dotenv/config";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { resolveBinary } from "./pg-binary.mjs";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is not set. Add it to your .env file.");
  process.exit(1);
}

const backupsDir = join(process.cwd(), "backups");
mkdirSync(backupsDir, { recursive: true });

const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const outFile = join(backupsDir, `backup-${timestamp}.dump`);

console.log(`Backing up database to ${outFile} ...`);

// Custom format (-F c) supports selective/parallel restore via pg_restore.
const pgDumpBin = resolveBinary("pg_dump");
const pgDump = spawn(pgDumpBin, [databaseUrl, "-F", "c", "-f", outFile], {
  stdio: "inherit",
});

pgDump.on("error", (err) => {
  if (err.code === "ENOENT") {
    console.error(
      "pg_dump was not found. Install the PostgreSQL client tools (https://www.postgresql.org/download/) and ensure pg_dump is on your PATH."
    );
  } else {
    console.error(err);
  }
  process.exit(1);
});

pgDump.on("close", (code) => {
  if (code === 0) {
    console.log("Backup complete:", outFile);
  } else {
    console.error(`pg_dump exited with code ${code}`);
  }
  process.exit(code ?? 1);
});
