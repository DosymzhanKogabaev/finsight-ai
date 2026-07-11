import { UpdateProfileRequest, UploadAvatarResponse, UserMeResponse } from '@/shared';
import { ApiClient } from '../apiClient';

export const getMeApi = async (): Promise<UserMeResponse> => {
	return await ApiClient.get<UserMeResponse, null>('/api/auth/private/me', {}, true, true);
};

export const updateProfileApi = async (body: UpdateProfileRequest): Promise<UserMeResponse> => {
	return await ApiClient.patch<UserMeResponse, UpdateProfileRequest>('/api/auth/private/me', { body }, true, true);
};

export const uploadAvatarApi = async (file: File): Promise<UploadAvatarResponse> => {
	const formData = new FormData();
	formData.append('file', file);
	return await ApiClient.post<UploadAvatarResponse, FormData>('/api/auth/private/upload-avatar', { body: formData }, true, true);
};
