import axiosClient from './axiosClient';
import { Product, CreateProductFormData, UpdateProductFormData, ProductFilters } from '@/types/product';
import { PaginationResponse } from '@/types/api';

// GET /api/Products?categoryId=&isAvailable=&pageNumber=&pageSize=
export async function getAllProducts(
  filters: ProductFilters = {}
): Promise<PaginationResponse<Product>> {
  const { data } = await axiosClient.get('/Products', {
    params: {
      categoryId: filters.categoryId,
      isAvailable: filters.isAvailable,
      pageNumber: filters.pageNumber ?? 1,
      pageSize: filters.pageSize ?? 12,
    },
  });
  return data;
}

// GET /api/Products/{id}
export async function getProductById(id: number): Promise<Product> {
  const { data } = await axiosClient.get(`/Products/${id}`);
  return data;
}

// POST /api/Products  [Admin] — multipart/form-data
export async function createProduct(payload: CreateProductFormData): Promise<Product> {
  const formData = new FormData();
  formData.append('name', payload.name);
  if (payload.description) formData.append('description', payload.description);
  formData.append('price', String(payload.price));
  formData.append('isAvailable', String(payload.isAvailable));
  formData.append('categoryId', String(payload.categoryId));
  if (payload.image) formData.append('image', payload.image);

  const { data } = await axiosClient.post('/Products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

// PUT /api/Products/{id}  [Admin] — multipart/form-data
export async function updateProduct(id: number, payload: UpdateProductFormData): Promise<Product> {
  const formData = new FormData();
  formData.append('name', payload.name);
  if (payload.description) formData.append('description', payload.description);
  formData.append('price', String(payload.price));
  formData.append('isAvailable', String(payload.isAvailable));
  formData.append('categoryId', String(payload.categoryId));
  if (payload.image) formData.append('image', payload.image);

  const { data } = await axiosClient.put(`/Products/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

// DELETE /api/Products/{id}  [Admin]
export async function deleteProduct(id: number): Promise<void> {
  await axiosClient.delete(`/Products/${id}`);
}
