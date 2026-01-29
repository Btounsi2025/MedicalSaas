/**
 * Generic Response DTOs
 */

export class OperationDto {
  message: string;
  errorCode?: number;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
}

export class PaginatedDto<T> {
  items: T[];
  pagination: PaginationMeta;
}
