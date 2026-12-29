import type { PagedResult } from '../types/api';
import type {
  EquipmentTypeValue,
  PaymentMethodValue,
  ServiceRequestStatusValue,
} from '../types/enums';
import { apiRequest, apiRequestBlob } from './apiClient';

export interface PickupAddressDto {
  logradouro: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
}

export interface ServiceRequestItemDto {
  id: string;
  protocol: string;
  userId: string;
  status: ServiceRequestStatusValue;
  createdAt: string;
  equipmentType: EquipmentTypeValue;
  brandModel: string;
  reportedProblem: string;
  requiresPickup: boolean;
  pickupAddress?: PickupAddressDto | null;
  technicalDiagnosis?: string | null;
  partsCost?: number | null;
  requiresDownPayment?: boolean | null;
  acceptedAt?: string | null;
  serviceIds: number[];
  paymentMethod?: PaymentMethodValue | null;
  paymentDate?: string | null;
  paymentStatusRecordedAt?: string | null;
  isPaid: boolean;
}

export interface CreateServiceRequestPayload {
  serviceId: number;
  equipmentType: EquipmentTypeValue;
  brandModel: string;
  reportedProblem: string;
  requiresPickup: boolean;
  pickupLogradouro?: string;
  pickupNumero?: string;
  pickupBairro?: string;
  pickupCidade?: string;
  pickupEstado?: string;
  pickupCep?: string;
}

export interface CreateServiceRequestResponse {
  id: string;
  protocol: string;
  userId: string;
  status: ServiceRequestStatusValue;
  createdAt: string;
  equipmentType: EquipmentTypeValue;
  brandModel: string;
  reportedProblem: string;
  requiresPickup: boolean;
  pickupAddress?: PickupAddressDto | null;
  serviceIds: number[];
}

export interface UpdateServiceRequestPayload {
  technicalDiagnosis?: string;
  partsCost?: number | null;
  serviceIds: number[];
}

export interface UpdateServiceRequestResponse {
  id: string;
  protocol: string;
  userId: string;
  status: ServiceRequestStatusValue;
  createdAt: string;
  equipmentType: EquipmentTypeValue;
  brandModel: string;
  reportedProblem: string;
  requiresPickup: boolean;
  pickupAddress?: PickupAddressDto | null;
  technicalDiagnosis?: string | null;
  partsCost?: number | null;
  requiresDownPayment?: boolean | null;
  serviceIds: number[];
}

export interface ServiceRequestHistoryItem {
  status: ServiceRequestStatusValue;
  description: string;
  createdAt: string;
}

export interface ServiceRequestFilters {
  status?: ServiceRequestStatusValue;
  createdAt?: string;
  protocol?: string;
  equipmentType?: EquipmentTypeValue;
  partsCost?: number;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface UpdatePaymentStatusPayload {
  isPaid: boolean;
  paymentMethod?: PaymentMethodValue;
}

function buildQueryString(filters: ServiceRequestFilters = {}): string {
  const params = new URLSearchParams();

  if (filters.status !== undefined) params.set('status', String(filters.status));
  if (filters.createdAt) params.set('createdAt', filters.createdAt);
  if (filters.protocol?.trim()) params.set('protocol', filters.protocol.trim());
  if (filters.equipmentType !== undefined) params.set('equipmentType', String(filters.equipmentType));
  if (filters.partsCost !== undefined) params.set('partsCost', String(filters.partsCost));
  if (filters.page !== undefined) params.set('page', String(filters.page));
  if (filters.pageSize !== undefined) params.set('pageSize', String(filters.pageSize));
  if (filters.sortBy) params.set('sortBy', filters.sortBy);
  if (filters.sortDirection) params.set('sortDirection', filters.sortDirection);

  const query = params.toString();
  return query ? `?${query}` : '';
}

export const serviceRequestService = {
  getServiceRequests(filters: ServiceRequestFilters = {}) {
    return apiRequest<PagedResult<ServiceRequestItemDto>>(
      `/api/servicerequest${buildQueryString(filters)}`,
      { method: 'GET' },
    );
  },

  getUnassignedQueue(filters: ServiceRequestFilters = {}) {
    return apiRequest<PagedResult<ServiceRequestItemDto>>(
      `/api/servicerequest/newly${buildQueryString(filters)}`,
      { method: 'GET' },
    );
  },

  getById(id: string) {
    return apiRequest<ServiceRequestItemDto>(`/api/servicerequest/${id}`, { method: 'GET' });
  },

  getTimeline(id: string) {
    return apiRequest<ServiceRequestHistoryItem[]>(`/api/servicerequest/timeline/${id}`, {
      method: 'GET',
    });
  },

  create(payload: CreateServiceRequestPayload) {
    return apiRequest<CreateServiceRequestResponse>('/api/servicerequest', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(id: string, payload: UpdateServiceRequestPayload) {
    return apiRequest<UpdateServiceRequestResponse>(`/api/servicerequest/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  accept(id: string) {
    return apiRequest<UpdateServiceRequestResponse>(`/api/servicerequest/${id}/accept`, {
      method: 'PUT',
    });
  },

  reject(id: string) {
    return apiRequest<UpdateServiceRequestResponse>(`/api/servicerequest/${id}/reject`, {
      method: 'PUT',
    });
  },

  finish(id: string) {
    return apiRequest<UpdateServiceRequestResponse>(`/api/servicerequest/${id}/finish`, {
      method: 'PUT',
    });
  },

  cancel(id: string) {
    return apiRequest<UpdateServiceRequestResponse>(`/api/servicerequest/${id}/cancel`, {
      method: 'PUT',
    });
  },

  approveBudget(id: string) {
    return apiRequest<void>(`/api/servicerequest/${id}/approve-budget`, {
      method: 'PUT',
    });
  },

  registerPayment(id: string, payload: UpdatePaymentStatusPayload) {
    return apiRequest<void>(`/api/servicerequest/${id}/payment`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  sendOsEmail(id: string) {
    return apiRequest<void>(`/api/servicerequest/${id}/send-os`, {
      method: 'PUT',
    });
  },

  sendReceiptEmail(id: string) {
    return apiRequest<void>(`/api/servicerequest/${id}/send-receipt`, {
      method: 'PUT',
    });
  },

  notifyCompleted(id: string) {
    return apiRequest<void>(`/api/servicerequest/${id}/notify-completed`, {
      method: 'PUT',
    });
  },

  downloadOsPdf(id: string) {
    return apiRequestBlob(`/api/servicerequest/${id}/download-os`, {
      method: 'GET',
    });
  },

  downloadReceiptPdf(id: string) {
    return apiRequestBlob(`/api/servicerequest/${id}/download-receipt`, {
      method: 'GET',
    });
  },
};
