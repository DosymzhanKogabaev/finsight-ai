import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { categoriesSchema } from './categories';
import { userSchema } from './user';

export const goalsSchema = sqliteTable('goals', {
	id: integer('id').primaryKey({ autoIncrement: true }),

	user_id: integer('user_id')
		.notNull()
		.references(() => userSchema.id, { onDelete: 'cascade' }),

	// Dedicated 1:1 category (type 'goal_contribution'), auto-managed alongside the goal.
	// name/icon/color live on the category; progress = SUM(transactions.amount) for it.
	category_id: integer('category_id')
		.notNull()
		.unique()
		.references(() => categoriesSchema.id),

	target_amount: integer('target_amount').notNull(),

	currency: text('currency').notNull().default('KZT'),

	// Unix timestamp; optional — a goal doesn't need a deadline
	target_date: integer('target_date'),

	status: text('status', {
		enum: ['active', 'completed', 'archived'],
	})
		.notNull()
		.default('active'),

	sort_order: integer('sort_order').notNull().default(0),

	created_at: integer('created_at')
		.notNull()
		.default(sql`(unixepoch())`),

	updated_at: integer('updated_at')
		.notNull()
		.default(sql`(unixepoch())`),

	deleted_at: integer('deleted_at'),
});
