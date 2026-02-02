import { DashboardSummaryResponse } from '@/shared';
import { FetchInfo } from '../../types';

export interface DashboardState {
	summary: DashboardSummaryResponse | null;
	getDashboardSummaryInfo: FetchInfo;
}
