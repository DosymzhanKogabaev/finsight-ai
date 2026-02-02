import { getDashboardSummaryApi } from '@/src-frontend/api/services/analytics';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const getDashboardSummary = createAsyncThunk(
	'dashboard/getDashboardSummary',
	async (month: string, _thunkAPI) => {
		return await getDashboardSummaryApi(month);
	}
);
