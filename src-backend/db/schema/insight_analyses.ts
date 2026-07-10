import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { userSchema } from './user';

// Immutable log of generated AI insight analyses (FIN-62) - never edited after
// creation, only created or soft-deleted, so there is no updated_at.
export const insightAnalysesSchema = sqliteTable('insight_analyses', {
	id: integer('id').primaryKey({ autoIncrement: true }),

	user_id: integer('user_id')
		.notNull()
		.references(() => userSchema.id, { onDelete: 'cascade' }),

	period_start: text('period_start').notNull(), // YYYY-MM-DD
	period_end: text('period_end').notNull(),
	period_label: text('period_label').notNull(),

	currency: text('currency').notNull(),

	summary: text('summary').notNull(),
	insights: text('insights').notNull(), // JSON-encoded Insight[]
	advice: text('advice').notNull(),

	// Minor units, matching every other amount column in this schema.
	leftover_amount: integer('leftover_amount').notNull(),

	created_at: integer('created_at')
		.notNull()
		.default(sql`(unixepoch())`),

	deleted_at: integer('deleted_at'),
});
