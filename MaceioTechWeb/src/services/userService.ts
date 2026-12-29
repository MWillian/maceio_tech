import type { PagedResult } from '../types/api';
import { apiRequest } from './apiClient';

export interface AddressDto {
  logradouro: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
}

export interface ApiUserResponse {
  id: string;
  name: string;
  email: string;
  phoneNumber?: { number: string } | string | null;
  cpf?: { number: string } | string | null;
  address?: AddressDto | null;
  isActive?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  cpf: string | null;
  address: AddressDto | null;
  isActive?: boolean;
}

export interface UpdateUserRequest {
  name?: string;
  phoneNumber?: string;
  clearPhoneNumber?: boolean;
  cpf?: string;
  clearCpf?: boolean;
  logradouro?: string;
  numero?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
  cep?: string;
  clearAddress?: boolean;
}

export interface UpdateUserResponse {
  name: string;
  email: string;
  phoneNumber: string | null;
  cpf: string | null;
  logradouro: string | null;
  numero: string | null;
  bairro: string | null;
  cidade: string | null;
  estado: string | null;
  cep: string | null;
}

function extractValueObjectString(value?: { number: string } | string | null): string | null {
  if (!value) return null;
  if (typeof value === 'string') return value || null;
  return value.number || null;
}

export function normalizeUserProfile(raw: ApiUserResponse): UserProfile {
  return {
    id: raw.id,
    name: raw.name,
    email: raw.email,
    phoneNumber: extractValueObjectString(raw.phoneNumber),
    cpf: extractValueObjectString(raw.cpf),
    address: raw.address ?? null,
    isActive: raw.isActive ?? true,
  };
}

export function profileFromUpdateResponse(id: string, response: UpdateUserResponse): UserProfile {
  const hasAddress = Boolean(
    response.logradouro &&
      response.numero &&
      response.bairro &&
      response.cidade &&
      response.estado &&
      response.cep,
  );

  return {
    id,
    name: response.name,
    email: response.email,
    phoneNumber: response.phoneNumber ?? null,
    cpf: response.cpf ?? null,
    address: hasAddress
      ? {
          logradouro: response.logradouro!,
          numero: response.numero!,
          bairro: response.bairro!,
          cidade: response.cidade!,
          estado: response.estado!,
          cep: response.cep!,
        }
      : null,
  };
}

export interface UserListFilters {
  name?: string;
  email?: string;
  isActive?: boolean;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export const userService = {
  async getMe(): Promise<UserProfile> {
    const raw = await apiRequest<ApiUserResponse>('/api/user/me', { method: 'GET' });
    return normalizeUserProfile(raw);
  },

  async getUsers(filters: UserListFilters = {}): Promise<PagedResult<UserProfile>> {
    const params = new URLSearchParams();
    if (filters.name?.trim()) params.set('name', filters.name.trim());
    if (filters.email?.trim()) params.set('email', filters.email.trim());
    if (filters.isActive !== undefined) params.set('isActive', String(filters.isActive));
    if (filters.page !== undefined) params.set('page', String(filters.page));
    if (filters.pageSize !== undefined) params.set('pageSize', String(filters.pageSize));
    if (filters.sortBy) params.set('sortBy', filters.sortBy);
    if (filters.sortDirection) params.set('sortDirection', filters.sortDirection);

    const query = params.toString();
    const rawPage = await apiRequest<PagedResult<ApiUserResponse>>(
      `/api/user${query ? `?${query}` : ''}`,
      { method: 'GET' },
    );

    return {
      ...rawPage,
      items: rawPage.items.map(normalizeUserProfile),
    };
  },

  async getUserById(id: string): Promise<UserProfile> {
    const raw = await apiRequest<ApiUserResponse>(`/api/user/${id}`, { method: 'GET' });
    return normalizeUserProfile(raw);
  },

  activateUser(id: string) {
    return apiRequest<void>(`/api/user/activate/${id}`, { method: 'PATCH' });
  },

  deactivateUser(id: string) {
    return apiRequest<void>(`/api/user/deactivate/${id}`, { method: 'PATCH' });
  },

  updateMe(payload: UpdateUserRequest) {
    return apiRequest<UpdateUserResponse>('/api/user/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deactivateMe() {
    return apiRequest<void>('/api/user/me', {
      method: 'DELETE',
    });
  },
};
