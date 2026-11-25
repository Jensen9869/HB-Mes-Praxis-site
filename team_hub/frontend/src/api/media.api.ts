import { apiClient } from "./client";
import { API_ENDPOINTS } from "./endpoints";
import { MediaUploadResponse } from "../types/api";
import { env } from "../config/env";
import { mockApiAdapter } from "./mock/mockAdapter";

export const mediaApi = {
  uploadImage: async (file: File): Promise<MediaUploadResponse> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.uploadMedia(file);
    }

    const formData = new FormData();
    formData.append("file", file);

    return apiClient.post<MediaUploadResponse>(
      API_ENDPOINTS.MEDIA.UPLOAD,
      formData,
      120000,
    );
  },

  deleteImage: async (id: string): Promise<boolean> => {
    if (env.USE_MOCK_API) {
      return true;
    }
    await apiClient.delete(API_ENDPOINTS.MEDIA.DELETE(id));
    return true;
  },

  getMedia: async (id: string): Promise<MediaUploadResponse> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.getMedia(id);
    }
    return apiClient.get<MediaUploadResponse>(API_ENDPOINTS.MEDIA.DETAIL(id));
  },
};
