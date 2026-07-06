import { ContributeToGoalRequest, CreateGoalRequest, GoalResponse, UpdateGoalRequest } from '@/shared';
import { ApiClient } from '../apiClient';

export const getGoalsApi = async () => {
	return await ApiClient.get<GoalResponse[], null>('/api/goals/private', {}, true, true);
};

export const getGoalByIdApi = async (id: number) => {
	return await ApiClient.get<GoalResponse, null>(`/api/goals/private/${id}`, {}, true, true);
};

export const createGoalApi = async (data: CreateGoalRequest) => {
	return await ApiClient.post<GoalResponse, CreateGoalRequest>('/api/goals/private', { body: data }, true, true);
};

export const updateGoalApi = async (id: number, body: UpdateGoalRequest) => {
	return await ApiClient.put<GoalResponse, UpdateGoalRequest>(`/api/goals/private/${id}`, { body }, true, true);
};

export const deleteGoalApi = async (id: number) => {
	return await ApiClient.delete<void, null>(`/api/goals/private/${id}`, {}, true, true);
};

export const contributeToGoalApi = async (id: number, body: ContributeToGoalRequest) => {
	return await ApiClient.post<GoalResponse, ContributeToGoalRequest>(
		`/api/goals/private/${id}/contribute`,
		{ body },
		true,
		true,
	);
};
