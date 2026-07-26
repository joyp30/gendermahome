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

export const validationLeads = sqliteTable("validation_leads", {
  id: text("id").primaryKey(),
  createdAt: text("created_at").notNull(),
  campaignName: text("campaign_name").notNull(),
  anonymousId: text("anonymous_id").notNull(),
  sessionId: text("session_id").notNull(),
  priceVariant: text("price_variant").notNull(),
  displayedPrice: integer("displayed_price").notNull(),
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  utmCampaign: text("utm_campaign"),
  utmContent: text("utm_content"),
  referrer: text("referrer"),
  relationToBaby: text("relation_to_baby").notNull(),
  purchasePurpose: text("purchase_purpose").notNull(),
  purchaseTiming: text("purchase_timing").notNull(),
  priceIntent: text("price_intent").notNull(),
  mostAttractivePoint: text("most_attractive_point").notNull(),
  biggestConcern: text("biggest_concern").notNull(),
  interviewOptIn: integer("interview_opt_in", { mode: "boolean" }).notNull().default(false),
  marketingOptIn: integer("marketing_opt_in", { mode: "boolean" }).notNull().default(false),
  contactMethod: text("contact_method").notNull(),
  contactValue: text("contact_value").notNull(),
  freeText: text("free_text"),
  privacyConsentAt: text("privacy_consent_at").notNull(),
  qualifiedLead: integer("qualified_lead", { mode: "boolean" }).notNull().default(false),
}, (table) => [
  uniqueIndex("validation_leads_campaign_anonymous_unique").on(table.campaignName, table.anonymousId),
  index("validation_leads_created_at_idx").on(table.createdAt),
  index("validation_leads_variant_idx").on(table.priceVariant, table.createdAt),
]);
