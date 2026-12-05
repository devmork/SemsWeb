export interface PageMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PagedResult<T> {
  data: T[];
  meta: PageMeta;
}

export const DEFAULT_PAGE_SIZE = 20;
