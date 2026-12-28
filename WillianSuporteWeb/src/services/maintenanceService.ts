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
  price?: number;
  category?: MaintenanceServiceCategoryValue;
  isActive?: boolean;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface SaveMaintenanceServicePayload {
  name: string;
  description: string;
  price: number;
  category: MaintenanceServiceCategoryValue;
}

export const maintenanceService = {
  getAll(filters: MaintenanceServiceFilters = {}) {
    const params = new URLSearchParams();
    if (filters.page !== undefined) params.set('page', String(filters.page));
    if (filters.pageSize !== undefined) params.set('pageSize', String(filters.pageSize));
    if (filters.name?.trim()) params.set('name', filters.name.trim());
    if (filters.price !== undefined) params.set('price', String(filters.price));
    if (filters.category !== undefined) params.set('category', String(filters.category));
    if (filters.isActive !== undefined) params.set('isActive', String(filters.isActive));
    if (filters.sortBy) params.set('sortBy', filters.sortBy);
    if (filters.sortDirection) params.set('sortDirection', filters.sortDirection);

    const query = params.toString();
    return apiRequest<PagedResult<MaintenanceServiceDto>>(
      `/api/maintenanceservices${query ? `?${query}` : ''}`,
      { method: 'GET' },
    );
  },

  getById(id: number) {
    return apiRequest<MaintenanceServiceDto>(`/api/maintenanceservices/${id}`, {
      method: 'GET',
    });
  },

  create(payload: SaveMaintenanceServicePayload) {
    return apiRequest<MaintenanceServiceDto>('/api/maintenanceservices', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(id: number, payload: SaveMaintenanceServicePayload) {
    return apiRequest<MaintenanceServiceDto>(`/api/maintenanceservices/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deactivate(id: number) {
    return apiRequest<void>(`/api/maintenanceservices/${id}/deactivate`, {
      method: 'PATCH',
    });
  },

  reactivate(id: number) {
    return apiRequest<void>(`/api/maintenanceservices/${id}/reactivate`, {
      method: 'PATCH',
    });
  },

  remove(id: number) {
    return apiRequest<void>(`/api/maintenanceservices/${id}`, {
      method: 'DELETE',
    });
  },
};
