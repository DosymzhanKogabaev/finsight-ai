import { LoginUserRequest, RefreshAccessTokenRequest, RegisterUserRequest, UpdateProfileRequest } from '@/shared';
import { createAsyncThunk } from '@reduxjs/toolkit';
import { loginApi, refreshAccessTokenApi, registerApi } from '../../../api/services/auth';
import { getMeApi, updateProfileApi, uploadAvatarApi } from '@/src-frontend/api';

export const loginUser = createAsyncThunk('user/loginUser', async (params: LoginUserRequest, _thunkAPI) => {
	return await loginApi(params);
});

export const registerUser = createAsyncThunk('user/registerUser', async (params: RegisterUserRequest, _thunkAPI) => {
	return await registerApi(params);
});

export const refreshAccessToken = createAsyncThunk('user/refreshAccessToken', async (params: RefreshAccessTokenRequest, _thunkAPI) => {
	return await refreshAccessTokenApi(params);
});

export const getMe = createAsyncThunk('user/getMe', async (_params: void, _thunkAPI) => {
	return await getMeApi();
});

export const updateProfile = createAsyncThunk('user/updateProfile', async (params: UpdateProfileRequest, _thunkAPI) => {
	return await updateProfileApi(params);
});

export const uploadAvatar = createAsyncThunk('user/uploadAvatar', async (file: File, _thunkAPI) => {
	await uploadAvatarApi(file);
	// The upload endpoint only returns the raw R2 key, not the full user object —
	// refetch so currentUser (and its avatar_url) stays in sync with the DB.
	return await getMeApi();
});
