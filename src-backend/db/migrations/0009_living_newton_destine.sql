ALTER TABLE `users` ADD `email_notifications_enabled` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `push_notifications_enabled` integer DEFAULT 0 NOT NULL;