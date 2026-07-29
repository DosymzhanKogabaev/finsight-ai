import { getArticleBySlugApi, getArticlesApi } from '@/src-frontend/api/services/articles';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const getArticles = createAsyncThunk('articles/getArticles', async (_: void, _thunkAPI) => {
	return await getArticlesApi();
});

export const getArticleBySlug = createAsyncThunk('articles/getArticleBySlug', async (slug: string, _thunkAPI) => {
	return await getArticleBySlugApi(slug);
});
