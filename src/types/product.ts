// Matches backend ProductDTO
export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
  categoryId: number;
  categoryName: string;
}

// Form data shapes (multipart/form-data)
export interface CreateProductFormData {
  name: string;
  description?: string;
  price: number;
  isAvailable: boolean;
  categoryId: number;
  image?: File;
}

export interface UpdateProductFormData {
  name: string;
  description?: string;
  price: number;
  isAvailable: boolean;
  categoryId: number;
  image?: File;
}

// Query filter params
export interface ProductFilters {
  categoryId?: number;
  isAvailable?: boolean;
  pageNumber?: number;
  pageSize?: number;
}
