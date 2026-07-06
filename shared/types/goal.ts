import { goalsSchema } from '@/src-backend/db/schema/goals';
import { CategoryInfo } from './category';

export type Goal = typeof goalsSchema.$inferSelect;

// current_amount is derived (SUM of transactions tagged with the goal's category), not stored
export type GoalResponse = Omit<Goal, 'deleted_at'> & {
	category: CategoryInfo;
	current_amount: number;
};
