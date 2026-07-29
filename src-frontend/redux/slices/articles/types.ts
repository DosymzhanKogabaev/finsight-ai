import { ArticleListItem, ArticleResponse } from '@/shared';
import { FetchInfo } from '../../types';

export interface ArticlesState {
	articles: ArticleListItem[];
	currentArticle: ArticleResponse | null;
	getArticlesInfo: FetchInfo;
	getArticleInfo: FetchInfo;
}
