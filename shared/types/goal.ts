import { goalsSchema } from '@/src-backend/db/schema/goals';
import { CategoryInfo } from './category';

export type Goal = typeof goalsSchema.$inferSelect;

// current_amount is derived (SUM of transactions tagged with the goal's category), not stored
export type GoalResponse = Omit<Goal, 'deleted_at'> & {
	category: CategoryInfo;
	current_amount: number;
};

export type CreateGoalRequest = {
	name: string;
	icon?: string | null;
	color?: string | null;
	target_amount: number;
	currency?: string;
	target_date?: number | null;
	sort_order?: number;
};

export type UpdateGoalRequest = {
	name?: string;
	icon?: string | null;
	color?: string | null;
	target_amount?: number;
	currency?: string;
	target_date?: number | null;
	status?: 'active' | 'completed' | 'archived';
	sort_order?: number;
};

export type ContributeToGoalRequest = {
	amount: number;
	title?: string;
	description?: string;
	occurred_at?: number;
};
