export type CursorPagination = {
  type: "cursor";
  limit: number;
  hasNextPage: boolean;
  nextCursor: string | null;
  currentCursor: string | null;
};

export type OffsetPagination = {
  type: "offset";
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type Pagination = CursorPagination | OffsetPagination;

/** Every successful response of the API is wrapped like this by ResponseWrapperAdvice */
export type ApiSuccess<T> = {
  success: true;
  data: T;
  pagination?: Pagination;
  timestamp: string;
};

/** `message` is a string for domain errors and a list of "field problem" strings for validation errors */
export type ApiErrorBody = {
  success: false;
  statusCode: number;
  message: string | string[];
  timestamp: string;
  path: string;
};

export type Page<T, P extends Pagination> = { items: T[]; pagination: P };
