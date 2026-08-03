import axiosClient from './axiosClient';
import { AdminUser, GetUsersParams } from '@/types/admin';
import { PaginationResponse } from '@/types/api';

// GET /api/Admin/users  [Admin]
export async function getAllUsers(params: GetUsersParams = {}): Promise<PaginationResponse<AdminUser>> {
  const { data } = await axiosClient.get('/Admin/users', {
    params: {
      searchTerm: params.searchTerm,
      isActive: params.isActive,
      pageNumber: params.pageNumber ?? 1,
      pageSize: params.pageSize ?? 10,
    },
  });
  return data;
}

// GET /api/Admin/users/{userId}  [Admin]
export async function getUserById(userId: string): Promise<AdminUser> {
  const { data } = await axiosClient.get(`/Admin/users/${userId}`);
  return data;
}

// GET /api/Admin/users/email/{email}  [Admin]
export async function getUserByEmail(email: string): Promise<AdminUser> {
  const { data } = await axiosClient.get(`/Admin/users/email/${encodeURIComponent(email)}`);
  return data;
}

// GET /api/Admin/users/fullname/{fullName}  [Admin]
export async function getUserByFullName(fullName: string): Promise<AdminUser> {
  const { data } = await axiosClient.get(`/Admin/users/fullname/${encodeURIComponent(fullName)}`);
  return data;
}

// POST /api/Admin/users/{userId}/add-admin-role  [Admin]
export async function addAdminRole(userId: string): Promise<AdminUser> {
  const { data } = await axiosClient.post(`/Admin/users/${userId}/add-admin-role`);
  return data;
}

// POST /api/Admin/users/{userId}/remove-admin-role  [Admin]
export async function removeAdminRole(userId: string): Promise<AdminUser> {
  const { data } = await axiosClient.post(`/Admin/users/${userId}/remove-admin-role`);
  return data;
}
