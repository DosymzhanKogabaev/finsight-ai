import { ContributeToGoalRequest, CreateGoalRequest, UpdateGoalRequest } from '@/shared';
import {
	contributeToGoalApi,
	createGoalApi,
	deleteGoalApi,
	getGoalByIdApi,
	getGoalsApi,
	updateGoalApi,
} from '@/src-frontend/api/services/goals';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const getGoals = createAsyncThunk('goals/getGoals', async (_: void, _thunkAPI) => {
	return await getGoalsApi();
});

export const getGoalById = createAsyncThunk('goals/getGoalById', async (id: number, _thunkAPI) => {
	return await getGoalByIdApi(id);
});

export const createGoal = createAsyncThunk('goals/createGoal', async (body: CreateGoalRequest, _thunkAPI) => {
	return await createGoalApi(body);
});

export const updateGoal = createAsyncThunk(
	'goals/updateGoal',
	async ({ id, body }: { id: number; body: UpdateGoalRequest }, _thunkAPI) => {
		return await updateGoalApi(id, body);
	},
);

export const deleteGoal = createAsyncThunk('goals/deleteGoal', async (id: number, _thunkAPI) => {
	return await deleteGoalApi(id);
});

export const contributeToGoal = createAsyncThunk(
	'goals/contributeToGoal',
	async ({ id, body }: { id: number; body: ContributeToGoalRequest }, _thunkAPI) => {
		return await contributeToGoalApi(id, body);
	},
);
