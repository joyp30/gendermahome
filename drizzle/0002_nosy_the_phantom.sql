CREATE TABLE `validation_leads` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text NOT NULL,
	`campaign_name` text NOT NULL,
	`anonymous_id` text NOT NULL,
	`session_id` text NOT NULL,
	`price_variant` text NOT NULL,
	`displayed_price` integer NOT NULL,
	`utm_source` text,
	`utm_medium` text,
	`utm_campaign` text,
	`utm_content` text,
	`referrer` text,
	`relation_to_baby` text NOT NULL,
	`purchase_purpose` text NOT NULL,
	`purchase_timing` text NOT NULL,
	`price_intent` text NOT NULL,
	`most_attractive_point` text NOT NULL,
	`biggest_concern` text NOT NULL,
	`interview_opt_in` integer DEFAULT false NOT NULL,
	`marketing_opt_in` integer DEFAULT false NOT NULL,
	`contact_method` text NOT NULL,
	`contact_value` text NOT NULL,
	`free_text` text,
	`privacy_consent_at` text NOT NULL,
	`qualified_lead` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `validation_leads_campaign_anonymous_unique` ON `validation_leads` (`campaign_name`,`anonymous_id`);--> statement-breakpoint
CREATE INDEX `validation_leads_created_at_idx` ON `validation_leads` (`created_at`);--> statement-breakpoint
CREATE INDEX `validation_leads_variant_idx` ON `validation_leads` (`price_variant`,`created_at`);