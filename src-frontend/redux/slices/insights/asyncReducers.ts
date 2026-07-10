import { AnalyzeInsightsRequest } from '@/shared';
import { analyzeInsightsApi, getInsightAnalysesApi } from '@/src-frontend/api/services/insights';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const analyzeInsights = createAsyncThunk('insights/analyzeInsights', async (body: AnalyzeInsightsRequest, _thunkAPI) => {
	return await analyzeInsightsApi(body);
});

export const getInsightAnalyses = createAsyncThunk('insights/getInsightAnalyses', async (limit: number | undefined, _thunkAPI) => {
	return await getInsightAnalysesApi(limit);
});
