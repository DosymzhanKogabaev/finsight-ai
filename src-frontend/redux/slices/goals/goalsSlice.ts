import { GoalResponse } from '@/shared';
import { createSlice } from '@reduxjs/toolkit';
import { RootState } from '../../store';
import { FetchState } from '../../types';
import { createAsyncReducers } from '../../utils/createAsyncReducers';
import { contributeToGoal, createGoal, deleteGoal, getGoalById, getGoals, updateGoal } from './asyncReducers';
import { GoalsState } from './types';

const DEFAULT_STATE: GoalsState = {
	goals: [],
	getGoalsInfo: {
		status: FetchState.IDLE,
		error: null,
	},
	getGoalInfo: {
		status: FetchState.IDLE,
		error: null,
	},
	createGoalInfo: {
		status: FetchState.IDLE,
		error: null,
	},
	updateGoalInfo: {
		status: FetchState.IDLE,
		error: null,
	},
	deleteGoalInfo: {
		status: FetchState.IDLE,
		error: null,
	},
	contributeToGoalInfo: {
		status: FetchState.IDLE,
		error: null,
	},
};

const initialState: GoalsState = DEFAULT_STATE;

export const goalsSlice = createSlice({
	name: 'goals',
	initialState,
	reducers: {
		clearGoals: (state) => {
			state.goals = [];
		},
	},
	extraReducers: (builder) => {
		createAsyncReducers<GoalsState, GoalResponse[]>({
			builder,
			asyncThunk: getGoals,
			infoKey: 'getGoalsInfo',
			onFulfilled: (state, action) => {
				state.goals = action.payload;
			},
		});

		createAsyncReducers<GoalsState, GoalResponse>({
			builder,
			asyncThunk: getGoalById,
			infoKey: 'getGoalInfo',
		});

		createAsyncReducers<GoalsState, GoalResponse>({
			builder,
			asyncThunk: createGoal,
			infoKey: 'createGoalInfo',
			onFulfilled: (state, action) => {
				state.goals = [...state.goals, action.payload];
			},
		});

		createAsyncReducers<GoalsState, GoalResponse>({
			builder,
			asyncThunk: updateGoal,
			infoKey: 'updateGoalInfo',
			onFulfilled: (state, action) => {
				const index = state.goals.findIndex((g) => g.id === action.payload.id);
				if (index !== -1) {
					state.goals[index] = action.payload;
				}
			},
		});

		createAsyncReducers<GoalsState, void>({
			builder,
			asyncThunk: deleteGoal,
			infoKey: 'deleteGoalInfo',
			onFulfilled: (state, action) => {
				const deletedId = action.meta.arg as unknown as number;
				state.goals = state.goals.filter((g) => g.id !== deletedId);
			},
		});

		createAsyncReducers<GoalsState, GoalResponse>({
			builder,
			asyncThunk: contributeToGoal,
			infoKey: 'contributeToGoalInfo',
			onFulfilled: (state, action) => {
				const index = state.goals.findIndex((g) => g.id === action.payload.id);
				if (index !== -1) {
					state.goals[index] = action.payload;
				}
			},
		});
	},
});

export const { clearGoals } = goalsSlice.actions;

// Selectors
export const selectGoals = (state: RootState) => state.goals.goals;
export const selectGetGoalsInfo = (state: RootState) => state.goals.getGoalsInfo;
export const selectCreateGoalInfo = (state: RootState) => state.goals.createGoalInfo;
export const selectUpdateGoalInfo = (state: RootState) => state.goals.updateGoalInfo;
export const selectDeleteGoalInfo = (state: RootState) => state.goals.deleteGoalInfo;
export const selectContributeToGoalInfo = (state: RootState) => state.goals.contributeToGoalInfo;

export default goalsSlice.reducer;
