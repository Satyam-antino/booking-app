import { apiClient } from '../../../services/api/api-client';

import type { LoginCredentials, LoginResponse, User } from '../types/auth.types';
import { removeToken } from './token-storage.service';

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
   const response = await apiClient.post<LoginResponse>('/auth/login', credentials);

   return response.data;
}

export async function getCurrentUser(token: string): Promise<User> {
   const response = await apiClient.get<{ user: User }>('/auth/me', {
      headers: {
         Authorization: `Bearer ${token}`,
      },
   });

   return response.data.user;
}

export async function logOut() {
   await removeToken();
}
