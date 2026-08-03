// Matches backend CategoryDTO
export interface Category {
  id: number;
  name: string;
  isActive: boolean;
  productCount: number;
}

// Request shapes
export interface CreateCategoryRequest {
  name: string;
}

export interface UpdateCategoryRequest {
  name: string;
}
