import { registerAnalyticsRoutes } from './analytics/urls';
import { registerArticlesRoutes } from './articles/urls';
import { registerAuthRoutes } from './auth/urls';
import { registerCategoriesRoutes } from './categories/urls';
import { registerGoalsRoutes } from './goals/urls';
import { registerInsightsRoutes } from './insights/urls';
import { registerTransactionsRoutes } from './transactions/urls';
import { RegisterAppRoutes } from './types';

export const registerAppRoutes: RegisterAppRoutes = (router, urlPrefix = null) => {
	registerAuthRoutes(router, urlPrefix);
	registerCategoriesRoutes(router, urlPrefix);
	registerTransactionsRoutes(router, urlPrefix);
	registerGoalsRoutes(router, urlPrefix);
	registerAnalyticsRoutes(router, urlPrefix);
	registerInsightsRoutes(router, urlPrefix);
	registerArticlesRoutes(router, urlPrefix);
};
