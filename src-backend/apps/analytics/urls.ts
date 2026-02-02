import { RouterOpenApiType } from '@/src-backend/types';
import { RegisterAppRoutes } from '../types';
import { PrivateGetDashboardSummaryAPI } from './api/endpoints';

export const registerAnalyticsRoutes: RegisterAppRoutes = (router: RouterOpenApiType, urlPrefix = null) => {
	router.get(`${urlPrefix}/analytics/private/dashboard-summary`, PrivateGetDashboardSummaryAPI);
};
