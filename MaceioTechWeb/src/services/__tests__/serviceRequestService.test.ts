import { beforeEach, describe, expect, it, vi } from 'vitest';
import { serviceRequestService } from '../serviceRequestService';
import * as apiClient from '../apiClient';
import { EquipmentType, PaymentMethod, ServiceRequestStatus } from '../../types/enums';

vi.mock('../apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof apiClient>();
  return {
    ...actual,
    apiRequest: vi.fn(),
    apiRequestBlob: vi.fn(),
  };
});

describe('serviceRequestService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('builds query string with filters on getServiceRequests', async () => {
    vi.mocked(apiClient.apiRequest).mockResolvedValueOnce({
      items: [],
      totalCount: 0,
      currentPage: 1,
      pageSize: 10,
    });

    await serviceRequestService.getServiceRequests({
      protocol: 'OS-123',
      status: ServiceRequestStatus.InProgress,
      equipmentType: EquipmentType.Notebook,
      page: 2,
      pageSize: 10,
      sortBy: 'createdAt',
      sortDirection: 'desc',
    });

    expect(apiClient.apiRequest).toHaveBeenCalledWith(
      '/api/servicerequest?status=1&protocol=OS-123&equipmentType=1&page=2&pageSize=10&sortBy=createdAt&sortDirection=desc',
      { method: 'GET' },
    );
  });

  it('calls newly endpoint on getUnassignedQueue', async () => {
    vi.mocked(apiClient.apiRequest).mockResolvedValueOnce({
      items: [],
      totalCount: 0,
      currentPage: 1,
      pageSize: 10,
    });

    await serviceRequestService.getUnassignedQueue({ page: 1, pageSize: 10 });

    expect(apiClient.apiRequest).toHaveBeenCalledWith(
      '/api/servicerequest/newly?page=1&pageSize=10',
      { method: 'GET' },
    );
  });

  it('calls registerPayment and downloadOsPdf with expected endpoints', async () => {
    vi.mocked(apiClient.apiRequest).mockResolvedValueOnce(undefined);
    vi.mocked(apiClient.apiRequestBlob).mockResolvedValueOnce(new Blob(['pdf']));

    await serviceRequestService.registerPayment('os-1', {
      isPaid: true,
      paymentMethod: PaymentMethod.Pix,
    });

    expect(apiClient.apiRequest).toHaveBeenCalledWith('/api/servicerequest/os-1/payment', {
      method: 'PUT',
      body: JSON.stringify({ isPaid: true, paymentMethod: PaymentMethod.Pix }),
    });

    await serviceRequestService.downloadOsPdf('os-1');
    expect(apiClient.apiRequestBlob).toHaveBeenCalledWith('/api/servicerequest/os-1/download-os', {
      method: 'GET',
    });
  });
});
