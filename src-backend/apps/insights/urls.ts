import { RouterOpenApiType } from '@/src-backend/types';
import { RegisterAppRoutes } from '../types';
import { PrivatePreviewInsightsInputAPI } from './api/endpoints';

export const registerInsightsRoutes: RegisterAppRoutes = (router: RouterOpenApiType, urlPrefix = null) => {
	router.get(`${urlPrefix}/insights/private/preview`, PrivatePreviewInsightsInputAPI);
};
