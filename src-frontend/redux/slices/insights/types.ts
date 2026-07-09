import { InsightsResult } from '@/shared';
import { FetchInfo } from '../../types';

export interface InsightsState {
	insights: InsightsResult | null;
	analyzeInsightsInfo: FetchInfo;
}
