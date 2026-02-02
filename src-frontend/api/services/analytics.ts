import { DashboardSummaryResponse } from '@/shared';
import { ApiClient } from '../apiClient';

export const getDashboardSummaryApi = async (month: string) => {
	return await ApiClient.get<DashboardSummaryResponse, null>(
		`/api/analytics/private/dashboard-summary?month=${month}`,
		{},
		true,
		true
	);
};
