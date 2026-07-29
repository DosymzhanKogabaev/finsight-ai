import { configureStore } from '@reduxjs/toolkit';
import articlesReducer from './slices/articles/articlesSlice';
import categoriesReducer from './slices/categories/categoriesSlice';
import dashboardReducer from './slices/dashboard/dashboardSlice';
import goalsReducer from './slices/goals/goalsSlice';
import insightsReducer from './slices/insights/insightsSlice';
import transactionsReducer from './slices/transactions/transactionsSlice';
import { onStoreChanged } from './slices/user/storage';
import userReducer from './slices/user/userSlice';

export const store = configureStore({
	reducer: {
		user: userReducer,
		transactions: transactionsReducer,
		categories: categoriesReducer,
		dashboard: dashboardReducer,
		goals: goalsReducer,
		insights: insightsReducer,
		articles: articlesReducer,
	},
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export type AppStore = typeof store;

store.subscribe(() => {
	onStoreChanged(store);
});
