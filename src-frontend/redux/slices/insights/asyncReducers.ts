import { AnalyzeInsightsRequest } from '@/shared';
import { analyzeInsightsApi } from '@/src-frontend/api/services/insights';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const analyzeInsights = createAsyncThunk('insights/analyzeInsights', async (body: AnalyzeInsightsRequest, _thunkAPI) => {
	return await analyzeInsightsApi(body);
});
