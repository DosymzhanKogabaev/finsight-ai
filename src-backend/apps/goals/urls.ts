import { RouterOpenApiType } from '@/src-backend/types';
import { RegisterAppRoutes } from '../types';
import {
	PrivateContributeToGoalAPI,
	PrivateCreateGoalAPI,
	PrivateDeleteGoalAPI,
	PrivateGetGoalAPI,
	PrivateGetGoalsAPI,
	PrivateUpdateGoalAPI,
} from './api/endpoints';

export const registerGoalsRoutes: RegisterAppRoutes = (router: RouterOpenApiType, urlPrefix = null) => {
	router.get(`${urlPrefix}/goals/private`, PrivateGetGoalsAPI);
	router.get(`${urlPrefix}/goals/private/:id`, PrivateGetGoalAPI);
	router.post(`${urlPrefix}/goals/private`, PrivateCreateGoalAPI);
	router.put(`${urlPrefix}/goals/private/:id`, PrivateUpdateGoalAPI);
	router.delete(`${urlPrefix}/goals/private/:id`, PrivateDeleteGoalAPI);
	router.post(`${urlPrefix}/goals/private/:id/contribute`, PrivateContributeToGoalAPI);
};
