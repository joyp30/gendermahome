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
    db.prepare("CREATE TABLE IF NOT EXISTS validation_leads (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, campaign_name TEXT NOT NULL, anonymous_id TEXT NOT NULL, session_id TEXT NOT NULL, price_variant TEXT NOT NULL, displayed_price INTEGER NOT NULL, utm_source TEXT, utm_medium TEXT, utm_campaign TEXT, utm_content TEXT, referrer TEXT, relation_to_baby TEXT NOT NULL, purchase_purpose TEXT NOT NULL, purchase_timing TEXT NOT NULL, price_intent TEXT NOT NULL, most_attractive_point TEXT NOT NULL, biggest_concern TEXT NOT NULL, interview_opt_in INTEGER NOT NULL DEFAULT 0, marketing_opt_in INTEGER NOT NULL DEFAULT 0, contact_method TEXT NOT NULL, contact_value TEXT NOT NULL, free_text TEXT, privacy_consent_at TEXT NOT NULL, qualified_lead INTEGER NOT NULL DEFAULT 0)"),
    db.prepare("CREATE UNIQUE INDEX IF NOT EXISTS validation_leads_campaign_anonymous_unique ON validation_leads (campaign_name, anonymous_id)"),
    db.prepare("CREATE INDEX IF NOT EXISTS validation_leads_created_at_idx ON validation_leads (created_at)"),
    db.prepare("CREATE INDEX IF NOT EXISTS validation_leads_variant_idx ON validation_leads (price_variant, created_at)"),
  ]);
}
