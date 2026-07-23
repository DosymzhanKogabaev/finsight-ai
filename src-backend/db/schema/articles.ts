import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// Financial Literacy Knowledge Base (FIN-57). Global CMS-style content, not
// user-owned. No per-user progress tracking in v1 — that's a "courses"
// concern, explicitly deferred (see FIN-58).
export const articlesSchema = sqliteTable('articles', {
	id: integer('id').primaryKey({ autoIncrement: true }),

	title: text('title').notNull(),

	// URL-safe identifier for the reader route (e.g. /kb/:slug).
	slug: text('slug').notNull().unique(),

	category: text('category', {
		enum: ['budgeting', 'saving', 'investing', 'debt', 'credit', 'taxes', 'other'],
	}).notNull(),

	// Markdown source, rendered client-side.
	body: text('body').notNull(),

	reading_time_minutes: integer('reading_time_minutes').notNull(),

	// Gates access per FIN-59; 0/1 int, matching every other boolean-ish
	// column in this schema (e.g. users.email_verified).
	is_premium: integer('is_premium').notNull().default(0),

	// null = draft/unpublished, not shown in the knowledge base list/reader.
	published_at: integer('published_at'),

	created_at: integer('created_at')
		.notNull()
		.default(sql`(unixepoch())`),

	updated_at: integer('updated_at')
		.notNull()
		.default(sql`(unixepoch())`),

	deleted_at: integer('deleted_at'),
});
