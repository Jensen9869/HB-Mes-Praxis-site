import { apiClient } from './client';
import { env } from '../config/env';
import { mockApiAdapter } from './mock/mockAdapter';
import {
  AdminAccount,
  AdminWithInitialPassword,
  AdminUpdateResult,
  CreateAdminInput,
  UpdateAdminInput,
} from '../types/admin';

export const adminsApi = {
  list: async (): Promise<AdminAccount[]> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.listAdmins();
    }
    return apiClient.get<AdminAccount[]>('/admin/admins');
  },

  create: async (input: CreateAdminInput): Promise<AdminWithInitialPassword> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.createAdmin(input);
    }
    return apiClient.post<AdminWithInitialPassword>('/admin/admins', input);
  },

  update: async (id: number, input: UpdateAdminInput): Promise<AdminUpdateResult> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.updateAdmin(id, input);
    }
    return apiClient.patch<AdminUpdateResult>(`/admin/admins/${id}`, input);
  },

  remove: async (id: number): Promise<{ deleted: boolean }> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.deleteAdmin(id);
    }
    return apiClient.delete<{ deleted: boolean }>(`/admin/admins/${id}`);
  },

  resetPassword: async (id: number): Promise<AdminWithInitialPassword> => {
    if (env.USE_MOCK_API) {
      return mockApiAdapter.resetAdminPassword(id);
    }
    return apiClient.post<AdminWithInitialPassword>(`/admin/admins/${id}/reset-password`);
  },
};