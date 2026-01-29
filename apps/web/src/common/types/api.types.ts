/**
 * Common API Types
 */

// Generic API Response
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

// Operation Response (for mutations)
export interface OperationResponse {
  message: string;
  errorCode?: number;
}

// Pagination Meta
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
}

// Paginated Response
export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

// API Error
export interface ApiError {
  message: string;
  errorCode?: number;
  statusCode?: number;
  errors?: Record<string, string[]>;
}
