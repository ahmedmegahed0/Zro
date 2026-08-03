// Matches backend PaginationResponse<TEntity>
export interface PaginationResponse<T> {
  pageSize: number;
  pageIndex: number;
  count: number;
  data: T[];
}

// Standard backend error shape
export interface ApiError {
  message: string;
}
