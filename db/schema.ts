import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const leads = sqliteTable("leads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull(),
  emailNormalized: text("email_normalized").notNull(),
  consentAt: text("consent_at").notNull(),
  attribution: text("attribution").notNull().default("{}"),
  createdAt: text("created_at").notNull(),
}, (table) => [uniqueIndex("leads_email_unique").on(table.emailNormalized)]);

export const surveys = sqliteTable("surveys", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  answers: text("answers").notNull(),
  interviewOptIn: integer("interview_opt_in", { mode: "boolean" }).notNull().default(false),
  contactEmail: text("contact_email"),
  consentAt: text("consent_at"),
  attribution: text("attribution").notNull().default("{}"),
  createdAt: text("created_at").notNull(),
});

export const submissionLimits = sqliteTable("submission_limits", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  fingerprint: text("fingerprint").notNull(),
  kind: text("kind").notNull(),
  createdAt: text("created_at").notNull(),
}, (table) => [index("submission_limits_lookup_idx").on(table.fingerprint, table.kind, table.createdAt)]);
