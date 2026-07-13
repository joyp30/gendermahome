import { env } from "cloudflare:workers";

export function getD1() {
  if (!env.DB) throw new Error("DB binding is unavailable");
  return env.DB;
}

export async function ensureSchema(db: D1Database) {
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS leads (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL, email_normalized TEXT NOT NULL UNIQUE, consent_at TEXT NOT NULL, attribution TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS surveys (id INTEGER PRIMARY KEY AUTOINCREMENT, answers TEXT NOT NULL, interview_opt_in INTEGER NOT NULL DEFAULT 0, contact_email TEXT, consent_at TEXT, attribution TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS submission_limits (id INTEGER PRIMARY KEY AUTOINCREMENT, fingerprint TEXT NOT NULL, kind TEXT NOT NULL, created_at TEXT NOT NULL)"),
    db.prepare("CREATE INDEX IF NOT EXISTS submission_limits_lookup_idx ON submission_limits (fingerprint, kind, created_at)"),
  ]);
}
