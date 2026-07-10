import { RouterOpenApiType } from '@/src-backend/types';
import { RegisterAppRoutes } from '../types';
import { PrivateAnalyzeInsightsAPI, PrivateGetInsightAnalysesAPI, PrivatePreviewInsightsInputAPI } from './api/endpoints';

export const registerInsightsRoutes: RegisterAppRoutes = (router: RouterOpenApiType, urlPrefix = null) => {
	router.get(`${urlPrefix}/insights/private`, PrivateGetInsightAnalysesAPI);
	router.get(`${urlPrefix}/insights/private/preview`, PrivatePreviewInsightsInputAPI);
	router.post(`${urlPrefix}/insights/private/analyze`, PrivateAnalyzeInsightsAPI);
};
