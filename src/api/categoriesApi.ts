import axiosClient from './axiosClient';
import { Category, CreateCategoryRequest, UpdateCategoryRequest } from '@/types/category';
import { PaginationResponse } from '@/types/api';

// GET /api/Categories?pageNumber=&pageSize=
export async function getAllCategories(
  pageNumber = 1,
  pageSize = 50
): Promise<PaginationResponse<Category>> {
  const { data } = await axiosClient.get('/Categories', {
    params: { pageNumber, pageSize },
  });
  return data;
}

// GET /api/Categories/{id}
export async function getCategoryById(id: number): Promise<Category> {
  const { data } = await axiosClient.get(`/Categories/${id}`);
  return data;
}

// POST /api/Categories  [Admin]
export async function createCategory(payload: CreateCategoryRequest): Promise<Category> {
  const { data } = await axiosClient.post('/Categories', payload);
  return data;
}

// PUT /api/Categories/{id}  [Admin]
export async function updateCategory(id: number, payload: UpdateCategoryRequest): Promise<Category> {
  const { data } = await axiosClient.put(`/Categories/${id}`, payload);
  return data;
}

// DELETE /api/Categories/{id}  [Admin]
export async function deleteCategory(id: number): Promise<void> {
  await axiosClient.delete(`/Categories/${id}`);
}
