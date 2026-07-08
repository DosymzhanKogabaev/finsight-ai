-- Localize default (system) category names.
-- Rewrites `name` on default categories (user_id IS NULL) from a plain
-- English string into a JSON blob keyed by locale: {"en","ru","kk"}.
-- User-owned categories (including per-goal goal_contribution categories)
-- are untouched — their `name` stays a plain string.
-- Idempotent: each WHERE matches the old plain-text value, so re-running
-- after the first successful run is a no-op (name is already JSON by then).

-- Income categories
UPDATE `categories` SET `name` = '{"en":"Salary","ru":"Зарплата","kk":"Жалақы"}'
WHERE `user_id` IS NULL AND `type` = 'income' AND `name` = 'Salary';
--> statement-breakpoint
UPDATE `categories` SET `name` = '{"en":"Freelance","ru":"Фриланс","kk":"Фриланс"}'
WHERE `user_id` IS NULL AND `type` = 'income' AND `name` = 'Freelance';
--> statement-breakpoint
UPDATE `categories` SET `name` = '{"en":"Investment","ru":"Инвестиции","kk":"Инвестициялар"}'
WHERE `user_id` IS NULL AND `type` = 'income' AND `name` = 'Investment';
--> statement-breakpoint
UPDATE `categories` SET `name` = '{"en":"Bonus","ru":"Бонус","kk":"Бонус"}'
WHERE `user_id` IS NULL AND `type` = 'income' AND `name` = 'Bonus';
--> statement-breakpoint
UPDATE `categories` SET `name` = '{"en":"Gift","ru":"Подарок","kk":"Сыйлық"}'
WHERE `user_id` IS NULL AND `type` = 'income' AND `name` = 'Gift';
--> statement-breakpoint
UPDATE `categories` SET `name` = '{"en":"Other","ru":"Другое","kk":"Басқа"}'
WHERE `user_id` IS NULL AND `type` = 'income' AND `name` = 'Other';
--> statement-breakpoint

-- Expense categories
UPDATE `categories` SET `name` = '{"en":"Food & Dining","ru":"Еда и рестораны","kk":"Тамақ және мейрамханалар"}'
WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Food & Dining';
--> statement-breakpoint
UPDATE `categories` SET `name` = '{"en":"Transportation","ru":"Транспорт","kk":"Көлік"}'
WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Transportation';
--> statement-breakpoint
UPDATE `categories` SET `name` = '{"en":"Shopping","ru":"Покупки","kk":"Сатып алулар"}'
WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Shopping';
--> statement-breakpoint
UPDATE `categories` SET `name` = '{"en":"Bills & Utilities","ru":"Счета и коммунальные услуги","kk":"Шоттар мен коммуналдық қызметтер"}'
WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Bills & Utilities';
--> statement-breakpoint
UPDATE `categories` SET `name` = '{"en":"Entertainment","ru":"Развлечения","kk":"Ойын-сауық"}'
WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Entertainment';
--> statement-breakpoint
UPDATE `categories` SET `name` = '{"en":"Healthcare","ru":"Здоровье","kk":"Денсаулық сақтау"}'
WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Healthcare';
--> statement-breakpoint
UPDATE `categories` SET `name` = '{"en":"Education","ru":"Образование","kk":"Білім беру"}'
WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Education';
--> statement-breakpoint
UPDATE `categories` SET `name` = '{"en":"Travel","ru":"Путешествия","kk":"Саяхат"}'
WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Travel';
--> statement-breakpoint
UPDATE `categories` SET `name` = '{"en":"Other","ru":"Другое","kk":"Басқа"}'
WHERE `user_id` IS NULL AND `type` = 'expense' AND `name` = 'Other';
