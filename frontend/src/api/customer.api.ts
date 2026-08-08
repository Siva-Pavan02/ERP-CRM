import { apiClient } from './client';
import { ApiResponse, Customer, CustomerNote, PaginatedData } from '../types';

export async function getCustomersApi(params?: {
  search?: string;
  status?: string;
  type?: string;
  page?: number;
  limit?: number;
}): Promise<ApiResponse<PaginatedData<Customer>>> {
  const response = await apiClient.get('/customers', { params });
  return response.data;
}

export async function getCustomerByIdApi(id: string): Promise<ApiResponse<Customer>> {
  const response = await apiClient.get(`/customers/${id}`);
  return response.data;
}

export async function createCustomerApi(data: Partial<Customer>): Promise<ApiResponse<Customer>> {
  const response = await apiClient.post('/customers', data);
  return response.data;
}

export async function updateCustomerApi(id: string, data: Partial<Customer>): Promise<ApiResponse<Customer>> {
  const response = await apiClient.put(`/customers/${id}`, data);
  return response.data;
}

export async function addCustomerNoteApi(id: string, note: string): Promise<ApiResponse<CustomerNote>> {
  const response = await apiClient.post(`/customers/${id}/notes`, { note });
  return response.data;
}
