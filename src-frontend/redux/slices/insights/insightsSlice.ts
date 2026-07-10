import { InsightAnalysisResponse, InsightsResult } from '@/shared';
import { createSlice } from '@reduxjs/toolkit';
import { RootState } from '../../store';
import { FetchState } from '../../types';
import { createAsyncReducers } from '../../utils/createAsyncReducers';
import { analyzeInsights, getInsightAnalyses } from './asyncReducers';
import { InsightsState } from './types';

const DEFAULT_STATE: InsightsState = {
	insights: null,
	analyzeInsightsInfo: {
		status: FetchState.IDLE,
		error: null,
	},
	history: [],
	getInsightAnalysesInfo: {
		status: FetchState.IDLE,
		error: null,
	},
};

const initialState: InsightsState = DEFAULT_STATE;

export const insightsSlice = createSlice({
	name: 'insights',
	initialState,
	reducers: {
		clearInsights: (state) => {
			state.insights = null;
		},
	},
	extraReducers: (builder) => {
		createAsyncReducers<InsightsState, InsightsResult>({
			builder,
			asyncThunk: analyzeInsights,
			infoKey: 'analyzeInsightsInfo',
			onFulfilled: (state, action) => {
				state.insights = action.payload;
			},
		});

		createAsyncReducers<InsightsState, InsightAnalysisResponse[]>({
			builder,
			asyncThunk: getInsightAnalyses,
			infoKey: 'getInsightAnalysesInfo',
			onFulfilled: (state, action) => {
				state.history = action.payload;
			},
		});
	},
});

export const { clearInsights } = insightsSlice.actions;

// Selectors
export const selectInsights = (state: RootState) => state.insights.insights;
export const selectAnalyzeInsightsInfo = (state: RootState) => state.insights.analyzeInsightsInfo;
export const selectInsightsHistory = (state: RootState) => state.insights.history;
export const selectGetInsightAnalysesInfo = (state: RootState) => state.insights.getInsightAnalysesInfo;

export default insightsSlice.reducer;
