import { InsightAnalysisResponse, InsightsResult } from '@/shared';
import { FetchInfo } from '../../types';

export interface InsightsState {
	insights: InsightsResult | null;
	analyzeInsightsInfo: FetchInfo;
	history: InsightAnalysisResponse[];
	getInsightAnalysesInfo: FetchInfo;
}
