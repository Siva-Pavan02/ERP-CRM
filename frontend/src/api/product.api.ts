import { apiClient } from './client';
import { ApiResponse, Product, StockMovement, PaginatedData } from '../types';

export async function getProductsApi(params?: {
  search?: string;
  category?: string;
  lowStock?: boolean;
  page?: number;
  limit?: number;
}): Promise<ApiResponse<PaginatedData<Product>>> {
  const response = await apiClient.get('/products', { params });
  return response.data;
}

export async function getProductByIdApi(id: string): Promise<ApiResponse<Product>> {
  const response = await apiClient.get(`/products/${id}`);
  return response.data;
}

export async function createProductApi(data: Partial<Product>): Promise<ApiResponse<Product>> {
  const response = await apiClient.post('/products', data);
  return response.data;
}

export async function updateProductApi(id: string, data: Partial<Product>): Promise<ApiResponse<Product>> {
  const response = await apiClient.put(`/products/${id}`, data);
  return response.data;
}

export async function createStockMovementApi(
  id: string,
  data: { quantity: number; movementType: 'IN' | 'OUT'; reason: string }
): Promise<ApiResponse<{ product: Product; stockMovement: StockMovement }>> {
  const response = await apiClient.post(`/products/${id}/stock-movement`, data);
  return response.data;
}

export async function getStockMovementsApi(id: string): Promise<ApiResponse<StockMovement[]>> {
  const response = await apiClient.get(`/products/${id}/stock-movements`);
  return response.data;
}
