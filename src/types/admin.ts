// Matches backend UserDto (Admin feature)
export interface AdminUser {
  id: string;
  userName: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  emailConfirmed: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
  roles: string[];
}

export interface GetUsersParams {
  searchTerm?: string;
  isActive?: boolean;
  pageNumber?: number;
  pageSize?: number;
}
