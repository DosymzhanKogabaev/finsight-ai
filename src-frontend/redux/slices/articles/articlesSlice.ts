import { ArticleListItem, ArticleResponse } from '@/shared';
import { createSlice } from '@reduxjs/toolkit';
import { RootState } from '../../store';
import { FetchState } from '../../types';
import { createAsyncReducers } from '../../utils/createAsyncReducers';
import { getArticleBySlug, getArticles } from './asyncReducers';
import { ArticlesState } from './types';

const DEFAULT_STATE: ArticlesState = {
	articles: [],
	currentArticle: null,
	getArticlesInfo: {
		status: FetchState.IDLE,
		error: null,
	},
	getArticleInfo: {
		status: FetchState.IDLE,
		error: null,
	},
};

const initialState: ArticlesState = DEFAULT_STATE;

export const articlesSlice = createSlice({
	name: 'articles',
	initialState,
	reducers: {},
	extraReducers: (builder) => {
		createAsyncReducers<ArticlesState, ArticleListItem[]>({
			builder,
			asyncThunk: getArticles,
			infoKey: 'getArticlesInfo',
			onFulfilled: (state, action) => {
				state.articles = action.payload;
			},
		});

		createAsyncReducers<ArticlesState, ArticleResponse>({
			builder,
			asyncThunk: getArticleBySlug,
			infoKey: 'getArticleInfo',
			onFulfilled: (state, action) => {
				state.currentArticle = action.payload;
			},
		});
	},
});

// Selectors
export const selectArticles = (state: RootState) => state.articles.articles;
export const selectGetArticlesInfo = (state: RootState) => state.articles.getArticlesInfo;
export const selectCurrentArticle = (state: RootState) => state.articles.currentArticle;
export const selectGetArticleInfo = (state: RootState) => state.articles.getArticleInfo;

export default articlesSlice.reducer;
