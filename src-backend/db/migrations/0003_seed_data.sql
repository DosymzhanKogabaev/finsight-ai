-- Seed data migration
-- This file contains initial data to populate the database
-- Idempotent seed migration

-- Example: Default categories for all users (user_id = NULL means default)
-- You can customize these based on your needs

-- Income categories
-- Only insert if no default income categories exist yet
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'income', 'Salary', 'work', '#22C55E', 1, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'income' AND `name` = 'Salary');
--> statement-breakpoint
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'income', 'Freelance', 'code', '#10B981', 2, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'income' AND `name` = 'Freelance');
--> statement-breakpoint
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'income', 'Investment', 'trending_up', '#059669', 3, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'income' AND `name` = 'Investment');
--> statement-breakpoint
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'income', 'Bonus', 'business', '#34D399', 4, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'income' AND `name` = 'Bonus');
--> statement-breakpoint
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'income', 'Gift', 'gift', '#6EE7B7', 5, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'income' AND `name` = 'Gift');
--> statement-breakpoint
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'income', 'Other', 'more', '#A7F3D0', 6, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'income' AND `name` = 'Other');
--> statement-breakpoint

-- Expense categories
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'expense', 'Food & Dining', 'restaurant', '#EF4444', 1, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Food & Dining');
--> statement-breakpoint
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'expense', 'Transportation', 'car', '#3B82F6', 2, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Transportation');
--> statement-breakpoint
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'expense', 'Shopping', 'shopping', '#A855F7', 3, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Shopping');
--> statement-breakpoint
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'expense', 'Bills & Utilities', 'receipt', '#F59E0B', 4, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Bills & Utilities');
--> statement-breakpoint
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'expense', 'Entertainment', 'movie', '#EC4899', 5, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Entertainment');
--> statement-breakpoint
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'expense', 'Healthcare', 'hospital', '#14B8A6', 6, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Healthcare');
--> statement-breakpoint
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'expense', 'Education', 'school', '#8B5CF6', 7, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Education');
--> statement-breakpoint
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'expense', 'Travel', 'flight', '#6366F1', 8, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Travel');
--> statement-breakpoint
INSERT INTO `categories` (`user_id`, `type`, `name`, `icon`, `color`, `sort_order`, `created_at`, `updated_at`)
SELECT NULL, 'expense', 'Other', 'more', '#6B7280', 9, unixepoch(), unixepoch()
WHERE NOT EXISTS (SELECT 1 FROM `categories` WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Other');