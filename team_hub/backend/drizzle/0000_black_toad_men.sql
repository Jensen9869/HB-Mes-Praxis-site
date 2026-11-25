CREATE TABLE `teams` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`description` text,
	`photo` text,
	`project_lead_id` integer,
	`capabilities` text,
	`display_order` integer DEFAULT 0 NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `teams_slug_unique` ON `teams` (`slug`);--> statement-breakpoint
CREATE INDEX `teams_display_order_idx` ON `teams` (`display_order`);--> statement-breakpoint
CREATE INDEX `teams_is_active_idx` ON `teams` (`is_active`);--> statement-breakpoint
CREATE TABLE `groups` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`team_id` integer NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`description` text,
	`display_order` integer DEFAULT 0 NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`team_id`) REFERENCES `teams`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `groups_slug_unique` ON `groups` (`slug`);--> statement-breakpoint
CREATE INDEX `groups_team_id_idx` ON `groups` (`team_id`);--> statement-breakpoint
CREATE INDEX `groups_display_order_idx` ON `groups` (`display_order`);--> statement-breakpoint
CREATE TABLE `categories` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`tagline` text,
	`description` text,
	`is_public` integer DEFAULT true NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `categories_slug_unique` ON `categories` (`slug`);--> statement-breakpoint
CREATE INDEX `categories_display_order_idx` ON `categories` (`display_order`);--> statement-breakpoint
CREATE INDEX `categories_is_public_idx` ON `categories` (`is_public`);--> statement-breakpoint
CREATE TABLE `people` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`first_name` text NOT NULL,
	`last_name` text DEFAULT '' NOT NULL,
	`slug` text NOT NULL,
	`external_id` text,
	`source_system` text,
	`team_id` integer,
	`group_id` integer,
	`category_id` integer,
	`role` text,
	`bio` text,
	`photo_url` text,
	`linkedin_url` text,
	`start_date` text,
	`expected_end_date` text,
	`completion_date` text,
	`alumni_since` text,
	`former_team_id` integer,
	`former_group_id` integer,
	`last_synced_at` text,
	`is_lead` integer DEFAULT false NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`team_id`) REFERENCES `teams`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`former_team_id`) REFERENCES `teams`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`former_group_id`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `people_slug_unique` ON `people` (`slug`);--> statement-breakpoint
CREATE INDEX `people_team_id_idx` ON `people` (`team_id`);--> statement-breakpoint
CREATE INDEX `people_group_id_idx` ON `people` (`group_id`);--> statement-breakpoint
CREATE INDEX `people_category_id_idx` ON `people` (`category_id`);--> statement-breakpoint
CREATE INDEX `people_is_active_idx` ON `people` (`is_active`);--> statement-breakpoint
CREATE INDEX `people_display_order_idx` ON `people` (`display_order`);--> statement-breakpoint
CREATE INDEX `people_former_team_id_idx` ON `people` (`former_team_id`);--> statement-breakpoint
CREATE INDEX `people_expected_end_date_idx` ON `people` (`expected_end_date`);--> statement-breakpoint
CREATE INDEX `people_alumni_since_idx` ON `people` (`alumni_since`);--> statement-breakpoint
CREATE UNIQUE INDEX `people_source_external_unique` ON `people` (`source_system`,`external_id`);--> statement-breakpoint
CREATE TABLE `engagements` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`person_id` integer NOT NULL,
	`team_id` integer,
	`group_id` integer,
	`category_id` integer,
	`start_date` text,
	`expected_end_date` text,
	`completion_date` text,
	`alumni_since` text,
	`former_team_id` integer,
	`former_group_id` integer,
	`lifecycle_state` text DEFAULT 'active' NOT NULL,
	`lifecycle_reason` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`person_id`) REFERENCES `people`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`team_id`) REFERENCES `teams`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`former_team_id`) REFERENCES `teams`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`former_group_id`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `engagements_person_id_idx` ON `engagements` (`person_id`);--> statement-breakpoint
CREATE INDEX `engagements_team_id_idx` ON `engagements` (`team_id`);--> statement-breakpoint
CREATE TABLE `media` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`file_name` text NOT NULL,
	`mime_type` text NOT NULL,
	`size` integer NOT NULL,
	`storage_key` text NOT NULL,
	`url` text NOT NULL,
	`alt_text` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `media_created_at_idx` ON `media` (`created_at`);--> statement-breakpoint
CREATE TABLE `webhook_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`source` text NOT NULL,
	`event_type` text NOT NULL,
	`external_id` text,
	`idempotency_key` text NOT NULL,
	`payload` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`processed_at` text,
	`error` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `webhook_events_idempotency_key_unique` ON `webhook_events` (`idempotency_key`);--> statement-breakpoint
CREATE INDEX `webhook_events_source_idx` ON `webhook_events` (`source`);--> statement-breakpoint
CREATE INDEX `webhook_events_external_id_idx` ON `webhook_events` (`external_id`);--> statement-breakpoint
CREATE INDEX `webhook_events_status_idx` ON `webhook_events` (`status`);--> statement-breakpoint
CREATE TABLE `outbound_webhook_deliveries` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`event_id` text NOT NULL,
	`event_type` text NOT NULL,
	`destination_url` text NOT NULL,
	`payload` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`last_attempt_at` text,
	`next_retry_at` text,
	`response_status` integer,
	`error` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `outbound_webhook_deliveries_event_id_unique` ON `outbound_webhook_deliveries` (`event_id`);--> statement-breakpoint
CREATE INDEX `outbound_deliveries_status_idx` ON `outbound_webhook_deliveries` (`status`);--> statement-breakpoint
CREATE INDEX `outbound_deliveries_next_retry_idx` ON `outbound_webhook_deliveries` (`next_retry_at`);--> statement-breakpoint
CREATE INDEX `outbound_deliveries_event_type_idx` ON `outbound_webhook_deliveries` (`event_type`);--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`actor_id` text,
	`action` text NOT NULL,
	`entity_type` text,
	`entity_id` text,
	`success` integer,
	`ip` text,
	`user_agent` text,
	`metadata` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `audit_logs_entity_idx` ON `audit_logs` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE INDEX `audit_logs_created_at_idx` ON `audit_logs` (`created_at`);--> statement-breakpoint
CREATE INDEX `audit_logs_action_idx` ON `audit_logs` (`action`);--> statement-breakpoint
CREATE TABLE `admin_users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`first_name` text NOT NULL,
	`last_name` text DEFAULT '' NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`role` text DEFAULT 'admin' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`must_change_password` integer DEFAULT true NOT NULL,
	`last_login_at` text,
	`pending_email` text,
	`totp_secret` text,
	`totp_enabled` integer DEFAULT false NOT NULL,
	`token_version` integer DEFAULT 0 NOT NULL,
	`reset_token_hash` text,
	`reset_token_expires_at` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_users_email_unique` ON `admin_users` (`email`);--> statement-breakpoint
CREATE INDEX `admin_users_email_idx` ON `admin_users` (`email`);--> statement-breakpoint
CREATE INDEX `admin_users_is_active_idx` ON `admin_users` (`is_active`);--> statement-breakpoint
CREATE TABLE `university_regions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`description` text,
	`display_order` integer DEFAULT 0 NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`public_visible` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `university_regions_slug_unique` ON `university_regions` (`slug`);--> statement-breakpoint
CREATE INDEX `university_regions_active_public_order_idx` ON `university_regions` (`is_active`,`public_visible`,`display_order`);--> statement-breakpoint
CREATE TABLE `university_countries` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`region_id` integer NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`iso2` text,
	`iso3` text,
	`description` text,
	`display_order` integer DEFAULT 0 NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`public_visible` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`region_id`) REFERENCES `university_regions`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `university_countries_region_slug_unique` ON `university_countries` (`region_id`,`slug`);--> statement-breakpoint
CREATE INDEX `university_countries_region_id_idx` ON `university_countries` (`region_id`);--> statement-breakpoint
CREATE INDEX `university_countries_region_active_public_order_idx` ON `university_countries` (`region_id`,`is_active`,`public_visible`,`display_order`);--> statement-breakpoint
CREATE INDEX `university_countries_iso2_idx` ON `university_countries` (`iso2`);--> statement-breakpoint
CREATE INDEX `university_countries_iso3_idx` ON `university_countries` (`iso3`);--> statement-breakpoint
CREATE TABLE `university_partners` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`country_id` integer NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`logo_url` text,
	`website_url` text,
	`description` text,
	`student_count` integer,
	`partnership_status` text DEFAULT 'active' NOT NULL,
	`partnership_start_date` text,
	`partnership_end_date` text,
	`external_id` text,
	`source_system` text,
	`display_order` integer DEFAULT 0 NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`public_visible` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`country_id`) REFERENCES `university_countries`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `university_partners_country_slug_unique` ON `university_partners` (`country_id`,`slug`);--> statement-breakpoint
CREATE INDEX `university_partners_country_id_idx` ON `university_partners` (`country_id`);--> statement-breakpoint
CREATE INDEX `university_partners_country_active_public_order_idx` ON `university_partners` (`country_id`,`is_active`,`public_visible`,`display_order`);--> statement-breakpoint
CREATE INDEX `university_partners_partnership_status_idx` ON `university_partners` (`partnership_status`);--> statement-breakpoint
CREATE INDEX `university_partners_source_external_idx` ON `university_partners` (`source_system`,`external_id`);