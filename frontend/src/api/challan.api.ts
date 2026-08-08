import { apiClient } from './client';
import { ApiResponse, SalesChallan, PaginatedData } from '../types';

export async function getChallansApi(params?: {
  search?: string;
  status?: string;
  customerId?: string;
  page?: number;
  limit?: number;
}): Promise<ApiResponse<PaginatedData<SalesChallan>>> {
  const response = await apiClient.get('/sales-challans', { params });
  return response.data;
}

export async function getChallanByIdApi(id: string): Promise<ApiResponse<SalesChallan>> {
  const response = await apiClient.get(`/sales-challans/${id}`);
  return response.data;
}

export async function createChallanApi(data: {
  customerId: string;
  items: { productId: string; quantity: number }[];
}): Promise<ApiResponse<SalesChallan>> {
  const response = await apiClient.post('/sales-challans', data);
  return response.data;
}

export async function updateChallanApi(
  id: string,
  data: {
    customerId?: string;
    items?: { productId: string; quantity: number }[];
  }
): Promise<ApiResponse<SalesChallan>> {
  const response = await apiClient.put(`/sales-challans/${id}`, data);
  return response.data;
}

export async function confirmChallanApi(id: string): Promise<ApiResponse<SalesChallan>> {
  const response = await apiClient.post(`/sales-challans/${id}/confirm`);
  return response.data;
}

export async function cancelChallanApi(id: string): Promise<ApiResponse<SalesChallan>> {
  const response = await apiClient.post(`/sales-challans/${id}/cancel`);
  return response.data;
}
