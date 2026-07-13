CREATE TABLE `leads` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`email_normalized` text NOT NULL,
	`consent_at` text NOT NULL,
	`attribution` text DEFAULT '{}' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `leads_email_unique` ON `leads` (`email_normalized`);--> statement-breakpoint
CREATE TABLE `submission_limits` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`fingerprint` text NOT NULL,
	`kind` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `surveys` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`answers` text NOT NULL,
	`interview_opt_in` integer DEFAULT false NOT NULL,
	`contact_email` text,
	`consent_at` text,
	`attribution` text DEFAULT '{}' NOT NULL,
	`created_at` text NOT NULL
);
