import { DashboardSummaryResponse } from '@/shared';
import { createSlice } from '@reduxjs/toolkit';
import { RootState } from '../../store';
import { FetchState } from '../../types';
import { createAsyncReducers } from '../../utils/createAsyncReducers';
import { getDashboardSummary } from './asyncReducers';
import { DashboardState } from './types';

const DEFAULT_STATE: DashboardState = {
	summary: null,
	getDashboardSummaryInfo: {
		status: FetchState.IDLE,
		error: null,
	},
};

const initialState: DashboardState = DEFAULT_STATE;

export const dashboardSlice = createSlice({
	name: 'dashboard',
	initialState,
	reducers: {
		clearDashboard: (state) => {
			state.summary = null;
		},
	},
	extraReducers: (builder) => {
		createAsyncReducers<DashboardState, DashboardSummaryResponse>({
			builder,
			asyncThunk: getDashboardSummary,
			infoKey: 'getDashboardSummaryInfo',
			onFulfilled: (state, action) => {
				state.summary = action.payload;
			},
		});
	},
});

export const { clearDashboard } = dashboardSlice.actions;

// Selectors
export const selectDashboardSummary = (state: RootState) => state.dashboard.summary;
export const selectGetDashboardSummaryInfo = (state: RootState) => state.dashboard.getDashboardSummaryInfo;

export default dashboardSlice.reducer;
