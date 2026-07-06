import { GoalResponse } from '@/shared';
import { FetchInfo } from '../../types';

export interface GoalsState {
	goals: GoalResponse[];
	getGoalsInfo: FetchInfo;
	getGoalInfo: FetchInfo;
	createGoalInfo: FetchInfo;
	updateGoalInfo: FetchInfo;
	deleteGoalInfo: FetchInfo;
	contributeToGoalInfo: FetchInfo;
}
