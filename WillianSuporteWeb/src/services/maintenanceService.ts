import type { PagedResult } from '../types/api';
import type { MaintenanceServiceCategoryValue } from '../types/enums';
import { apiRequest } from './apiClient';

export interface MaintenanceServiceDto {
  id: number;
  name: string;
  description: string;
  price: number;
  isActive: boolean;
  category: MaintenanceServiceCategoryValue;
}

export interface MaintenanceServiceFilters {
  page?: number;
  pageSize?: number;
  name?: string;
  category?: MaintenanceServiceCategoryValue;
  isActive?: boolean;
}

export const maintenanceService = {
  getAll(filters: MaintenanceServiceFilters = {}) {
    const params = new URLSearchParams();
    if (filters.page !== undefined) params.set('page', String(filters.page));
    if (filters.pageSize !== undefined) params.set('pageSize', String(filters.pageSize));
    if (filters.name?.trim()) params.set('name', filters.name.trim());
    if (filters.category !== undefined) params.set('category', String(filters.category));
    if (filters.isActive !== undefined) params.set('isActive', String(filters.isActive));

    const query = params.toString();
    return apiRequest<PagedResult<MaintenanceServiceDto>>(
      `/api/maintenanceservices${query ? `?${query}` : ''}`,
      { method: 'GET' },
    );
  },
};
