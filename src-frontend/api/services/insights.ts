import { AnalyzeInsightsRequest, InsightsResult } from '@/shared';
import { ApiClient } from '../apiClient';

export const analyzeInsightsApi = async (body: AnalyzeInsightsRequest) => {
	return await ApiClient.post<InsightsResult, AnalyzeInsightsRequest>('/api/insights/private/analyze', { body }, true, true);
};
