import { ContributeToGoalRequest, CreateGoalRequest, GoalResponse, UpdateGoalRequest } from '@/shared';
import { GoalNotFoundException } from '@/src-backend/apps/goals/exceptions/goal';
import { BadRequestException } from '@/src-backend/apps/common';
import { initDbConnect } from '@/src-backend/db';

type GoalRow = {
	id: number;
	user_id: number;
	category_id: number;
	target_amount: number;
	currency: string;
	target_date: number | null;
	status: 'active' | 'completed' | 'archived';
	sort_order: number;
	created_at: number;
	updated_at: number;
	category_name: string;
	category_icon: string | null;
	category_color: string | null;
	current_amount: number;
};

const SELECT_GOAL_WITH_PROGRESS = `
	SELECT
		g.id,
		g.user_id,
		g.category_id,
		g.target_amount,
		g.currency,
		g.target_date,
		g.status,
		g.sort_order,
		g.created_at,
		g.updated_at,
		c.name as category_name,
		c.icon as category_icon,
		c.color as category_color,
		COALESCE(
			(SELECT SUM(t.amount) FROM transactions t WHERE t.category_id = g.category_id AND t.deleted_at IS NULL),
			0
		) as current_amount
	FROM goals g
	INNER JOIN categories c ON c.id = g.category_id AND c.deleted_at IS NULL
`;

function toGoalResponse(row: GoalRow): GoalResponse {
	return {
		id: row.id,
		user_id: row.user_id,
		category_id: row.category_id,
		category: {
			id: row.category_id,
			type: 'goal_contribution',
			name: row.category_name,
			icon: row.category_icon,
			color: row.category_color,
		},
		target_amount: row.target_amount,
		currency: row.currency,
		target_date: row.target_date,
		status: row.status,
		sort_order: row.sort_order,
		current_amount: row.current_amount,
		created_at: row.created_at,
		updated_at: row.updated_at,
	};
}

export async function createGoal(env: Env, userId: number, goalData: CreateGoalRequest): Promise<GoalResponse> {
	const db = initDbConnect(env);
	const d1Client = db.$client;

	const icon = goalData.icon || null;
	const color = goalData.color || null;
	const currency = goalData.currency || 'KZT';
	const targetDate = goalData.target_date ?? null;
	const sortOrder = goalData.sort_order ?? 0;

	// Each goal gets its own dedicated 'goal_contribution' category (see goals.category_id).
	// Both inserts run in one batch so the category can't be created without its goal (or vice versa);
	// last_insert_rowid() carries over between statements within the same batch.
	const results = await d1Client.batch([
		d1Client
			.prepare(
				`
				INSERT INTO categories (user_id, type, name, icon, color, sort_order, created_at, updated_at)
				VALUES (?, 'goal_contribution', ?, ?, ?, 0, unixepoch(), unixepoch())
			`,
			)
			.bind(userId, goalData.name, icon, color),
		d1Client
			.prepare(
				`
				INSERT INTO goals (user_id, category_id, target_amount, currency, target_date, status, sort_order, created_at, updated_at)
				SELECT ?, last_insert_rowid(), ?, ?, ?, 'active', ?, unixepoch(), unixepoch()
				RETURNING id, user_id, category_id, target_amount, currency, target_date, status, sort_order, created_at, updated_at
			`,
			)
			.bind(userId, goalData.target_amount, currency, targetDate, sortOrder),
	]);

	const goal = results[1]?.results?.[0] as Omit<GoalRow, 'category_name' | 'category_icon' | 'category_color' | 'current_amount'> | undefined;

	if (!goal) {
		throw new GoalNotFoundException('Failed to create goal');
	}

	return {
		...goal,
		category: {
			id: goal.category_id,
			type: 'goal_contribution',
			name: goalData.name,
			icon,
			color,
		},
		current_amount: 0,
	};
}

export async function getGoals(env: Env, userId: number, status?: 'active' | 'completed' | 'archived'): Promise<GoalResponse[]> {
	const db = initDbConnect(env);
	const d1Client = db.$client;

	let query = `${SELECT_GOAL_WITH_PROGRESS} WHERE g.user_id = ? AND g.deleted_at IS NULL`;
	const values: any[] = [userId];

	if (status) {
		query += ' AND g.status = ?';
		values.push(status);
	}

	query += ' ORDER BY g.sort_order ASC, g.created_at ASC';

	const results = await d1Client
		.prepare(query)
		.bind(...values)
		.all<GoalRow>();

	return (results.results || []).map(toGoalResponse);
}

export async function getGoalById(env: Env, userId: number, goalId: number): Promise<GoalResponse> {
	const db = initDbConnect(env);
	const d1Client = db.$client;

	const result = await d1Client
		.prepare(`${SELECT_GOAL_WITH_PROGRESS} WHERE g.id = ? AND g.user_id = ? AND g.deleted_at IS NULL`)
		.bind(goalId, userId)
		.first<GoalRow>();

	if (!result) {
		throw new GoalNotFoundException('Goal not found or not accessible');
	}

	return toGoalResponse(result);
}

export async function updateGoal(env: Env, userId: number, goalId: number, updateData: UpdateGoalRequest): Promise<GoalResponse> {
	const db = initDbConnect(env);
	const d1Client = db.$client;

	const goalUpdates: string[] = [];
	const goalValues: any[] = [];

	if (updateData.target_amount !== undefined) {
		goalUpdates.push('target_amount = ?');
		goalValues.push(updateData.target_amount);
	}
	if (updateData.currency !== undefined) {
		goalUpdates.push('currency = ?');
		goalValues.push(updateData.currency);
	}
	if (updateData.target_date !== undefined) {
		goalUpdates.push('target_date = ?');
		goalValues.push(updateData.target_date);
	}
	if (updateData.status !== undefined) {
		goalUpdates.push('status = ?');
		goalValues.push(updateData.status);
	}
	if (updateData.sort_order !== undefined) {
		goalUpdates.push('sort_order = ?');
		goalValues.push(updateData.sort_order);
	}

	const categoryUpdates: string[] = [];
	const categoryValues: any[] = [];

	if (updateData.name !== undefined) {
		categoryUpdates.push('name = ?');
		categoryValues.push(updateData.name);
	}
	if (updateData.icon !== undefined) {
		categoryUpdates.push('icon = ?');
		categoryValues.push(updateData.icon || null);
	}
	if (updateData.color !== undefined) {
		categoryUpdates.push('color = ?');
		categoryValues.push(updateData.color || null);
	}

	if (goalUpdates.length === 0 && categoryUpdates.length === 0) {
		throw new BadRequestException('No fields to update');
	}

	// Ownership is validated up front; both statements below only touch rows that passed this check.
	const ownershipCheck = await d1Client
		.prepare('SELECT id, category_id FROM goals WHERE id = ? AND user_id = ? AND deleted_at IS NULL')
		.bind(goalId, userId)
		.first<{ id: number; category_id: number }>();

	if (!ownershipCheck) {
		throw new GoalNotFoundException('Goal not found or not accessible');
	}

	const statements = [];

	if (goalUpdates.length > 0) {
		goalUpdates.push('updated_at = unixepoch()');
		statements.push(
			d1Client
				.prepare(`UPDATE goals SET ${goalUpdates.join(', ')} WHERE id = ?`)
				.bind(...goalValues, goalId),
		);
	}

	if (categoryUpdates.length > 0) {
		categoryUpdates.push('updated_at = unixepoch()');
		statements.push(
			d1Client
				.prepare(`UPDATE categories SET ${categoryUpdates.join(', ')} WHERE id = ?`)
				.bind(...categoryValues, ownershipCheck.category_id),
		);
	}

	if (statements.length === 1) {
		await statements[0].run();
	} else {
		await d1Client.batch(statements);
	}

	return getGoalById(env, userId, goalId);
}

export async function deleteGoal(env: Env, userId: number, goalId: number): Promise<void> {
	const db = initDbConnect(env);
	const d1Client = db.$client;

	// Soft delete the goal and its dedicated category together (atomic batch).
	const results = await d1Client.batch([
		d1Client
			.prepare('UPDATE goals SET deleted_at = unixepoch() WHERE id = ? AND user_id = ? AND deleted_at IS NULL RETURNING id, category_id')
			.bind(goalId, userId),
		d1Client
			.prepare(
				`
				UPDATE categories
				SET deleted_at = unixepoch()
				WHERE id = (SELECT category_id FROM goals WHERE id = ? AND user_id = ?)
				AND deleted_at IS NULL
			`,
			)
			.bind(goalId, userId),
	]);

	const deletedGoal = results[0]?.results?.[0] as { id: number; category_id: number } | undefined;

	if (!deletedGoal) {
		throw new GoalNotFoundException('Goal not found or not accessible');
	}
}

export async function contributeToGoal(
	env: Env,
	userId: number,
	goalId: number,
	contribution: ContributeToGoalRequest,
): Promise<GoalResponse> {
	const db = initDbConnect(env);
	const d1Client = db.$client;

	const goal = await d1Client
		.prepare('SELECT category_id, currency FROM goals WHERE id = ? AND user_id = ? AND deleted_at IS NULL')
		.bind(goalId, userId)
		.first<{ category_id: number; currency: string }>();

	if (!goal) {
		throw new GoalNotFoundException('Goal not found or not accessible');
	}

	const title = contribution.title || 'Goal contribution';
	const description = contribution.description || null;
	const occurredAt = contribution.occurred_at ?? Math.floor(Date.now() / 1000);

	await d1Client
		.prepare(
			`
			INSERT INTO transactions (user_id, category_id, amount, currency, title, description, occurred_at, created_at, updated_at)
			VALUES (?, ?, ?, ?, ?, ?, ?, unixepoch(), unixepoch())
		`,
		)
		.bind(userId, goal.category_id, contribution.amount, goal.currency, title, description, occurredAt)
		.run();

	return getGoalById(env, userId, goalId);
}
