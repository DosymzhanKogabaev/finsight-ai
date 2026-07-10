import { AnalyzeInsightsRequest, InsightAnalysisResponse, InsightsResult } from '@/shared';
import { ApiClient } from '../apiClient';

export const analyzeInsightsApi = async (body: AnalyzeInsightsRequest) => {
	return await ApiClient.post<InsightsResult, AnalyzeInsightsRequest>('/api/insights/private/analyze', { body }, true, true);
};

export const getInsightAnalysesApi = async (limit?: number) => {
	const query = limit ? `?limit=${limit}` : '';
	return await ApiClient.get<InsightAnalysisResponse[], null>(`/api/insights/private${query}`, {}, true, true);
};
