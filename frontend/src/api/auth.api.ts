import { apiClient } from './client';
import { ApiResponse, User } from '../types';

export async function loginApi(email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> {
  const response = await apiClient.post('/auth/login', { email, password });
  return response.data;
}

export async function getMeApi(): Promise<ApiResponse<User>> {
  const response = await apiClient.get('/auth/me');
  return response.data;
}
