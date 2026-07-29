import { ArticleListItem, ArticleResponse } from '@/shared';
import { ApiClient } from '../apiClient';

export const getArticlesApi = async () => {
	return await ApiClient.get<ArticleListItem[], null>('/api/articles/private', {}, true, true);
};

export const getArticleBySlugApi = async (slug: string) => {
	return await ApiClient.get<ArticleResponse, null>(`/api/articles/private/${slug}`, {}, true, true);
};
