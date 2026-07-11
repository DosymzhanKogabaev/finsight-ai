import { LoginUserResponse, RefreshAccessTokenResponse, RegisterUserResponse, UserMeResponse } from '@/shared';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../store';
import { FetchState } from '../../types';
import { createAsyncReducers } from '../../utils/createAsyncReducers';
import { getMe, loginUser, refreshAccessToken, registerUser, updateProfile, uploadAvatar } from './asyncReducers';
import { getUserStateFromLocalStorage } from './storage';
import { UserState } from './types';

const DEFAULT_STATE: UserState = {
	currentUser: null,
	accessToken: null,
	refreshToken: null,
	isAuthenticated: false,
	loginInfo: {
		status: FetchState.IDLE,
		error: null,
	},
	registerInfo: {
		status: FetchState.IDLE,
		error: null,
	},
	refreshAccessTokenInfo: {
		status: FetchState.IDLE,
		error: null,
	},
	getMeInfo: {
		status: FetchState.IDLE,
		error: null,
	},
	updateProfileInfo: {
		status: FetchState.IDLE,
		error: null,
	},
	uploadAvatarInfo: {
		status: FetchState.IDLE,
		error: null,
	},
};

// Merge (not replace) with defaults — a localStorage blob persisted before a
// new field was added to UserState won't have that key, and reading e.g.
// `state.updateProfileInfo.status` on `undefined` throws.
const initialState: UserState = { ...DEFAULT_STATE, ...(getUserStateFromLocalStorage() || {}) };

export const userSlice = createSlice({
	name: 'user',
	initialState,
	reducers: {
		setTokens: (state, action: PayloadAction<{ accessToken: string; refreshToken: string }>) => {
			state.accessToken = action.payload.accessToken;
			state.refreshToken = action.payload.refreshToken;
			state.isAuthenticated = true;
		},
		setAccessToken: (state, action: PayloadAction<string>) => {
			state.accessToken = action.payload;
		},
		setCurrentUser: (state, action: PayloadAction<UserMeResponse>) => {
			state.currentUser = action.payload;
		},
		logout: (state) => {
			state.currentUser = null;
			state.accessToken = null;
			state.refreshToken = null;
			state.isAuthenticated = false;
			// Fetch-status trackers are persisted to localStorage along with the rest
			// of this slice, so without this a prior session's "success" status leaks
			// into the next login and prevents any code that gates a re-fetch on
			// status === IDLE (e.g. ProtectedRoute's getMe() dispatch) from ever firing
			// again post-logout.
			state.loginInfo = { status: FetchState.IDLE, error: null };
			state.registerInfo = { status: FetchState.IDLE, error: null };
			state.refreshAccessTokenInfo = { status: FetchState.IDLE, error: null };
			state.getMeInfo = { status: FetchState.IDLE, error: null };
			state.updateProfileInfo = { status: FetchState.IDLE, error: null };
			state.uploadAvatarInfo = { status: FetchState.IDLE, error: null };
		},
	},
	extraReducers: (builder) => {
		createAsyncReducers<UserState, LoginUserResponse>({
			builder,
			asyncThunk: loginUser,
			infoKey: 'loginInfo',
			onFulfilled: (state, action) => {
				state.accessToken = action.payload.access_token;
				state.refreshToken = action.payload.refresh_token;
				state.isAuthenticated = true;
			},
		});
		createAsyncReducers<UserState, RegisterUserResponse>({
			builder,
			asyncThunk: registerUser,
			infoKey: 'registerInfo',
			onFulfilled: (state, action) => {
				state.accessToken = action.payload.access_token;
				state.refreshToken = action.payload.refresh_token;
				state.isAuthenticated = true;
			},
		});
		createAsyncReducers<UserState, RefreshAccessTokenResponse>({
			builder,
			asyncThunk: refreshAccessToken,
			infoKey: 'refreshAccessTokenInfo',
			onFulfilled: (state, action) => {
				state.accessToken = action.payload.access_token;
				state.isAuthenticated = true;
			},
		});
		createAsyncReducers<UserState, UserMeResponse>({
			builder,
			asyncThunk: getMe,
			infoKey: 'getMeInfo',
			onFulfilled: (state, action) => {
				state.currentUser = action.payload;
			},
		});
		createAsyncReducers<UserState, UserMeResponse>({
			builder,
			asyncThunk: updateProfile,
			infoKey: 'updateProfileInfo',
			onFulfilled: (state, action) => {
				state.currentUser = action.payload;
			},
		});
		createAsyncReducers<UserState, UserMeResponse>({
			builder,
			asyncThunk: uploadAvatar,
			infoKey: 'uploadAvatarInfo',
			onFulfilled: (state, action) => {
				state.currentUser = action.payload;
			},
		});
	},
});

export const { setTokens, setAccessToken, setCurrentUser, logout } = userSlice.actions;

// Selectors
export const selectCurrentUser = (state: RootState) => state.user.currentUser;
export const selectAccessToken = (state: RootState) => state.user.accessToken;
export const selectRefreshToken = (state: RootState) => state.user.refreshToken;
export const selectIsAuthenticated = (state: RootState) => state.user.isAuthenticated;
export const selectGetMeInfo = (state: RootState) => state.user.getMeInfo;
export const selectUpdateProfileInfo = (state: RootState) => state.user.updateProfileInfo;
export const selectUploadAvatarInfo = (state: RootState) => state.user.uploadAvatarInfo;

export default userSlice.reducer;
