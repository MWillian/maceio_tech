import type { AccessLevel, UserRole } from './enums';

export interface ResponseError {
  errorsMessages: string[];
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  currentPage: number;
  pageSize: number;
}

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
  accessLevel: AccessLevel;
}
