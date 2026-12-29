import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as apiClient from '../apiClient';
import { maintenanceService } from '../maintenanceService';
import { MaintenanceServiceCategory } from '../../types/enums';

vi.mock('../apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof apiClient>();
  return {
    ...actual,
    apiRequest: vi.fn(),
  };
});

describe('maintenanceService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('builds query string with filters on getAll', async () => {
    vi.mocked(apiClient.apiRequest).mockResolvedValueOnce({
      items: [],
      totalCount: 0,
      currentPage: 1,
      pageSize: 10,
    });

    await maintenanceService.getAll({
      name: 'Formatação',
      price: 150,
      category: MaintenanceServiceCategory.ManutencaoPreventiva,
      isActive: true,
      page: 1,
      pageSize: 10,
      sortBy: 'name',
      sortDirection: 'asc',
    });

    expect(apiClient.apiRequest).toHaveBeenCalledWith(
      '/api/maintenanceservices?page=1&pageSize=10&name=Formata%C3%A7%C3%A3o&price=150&category=0&isActive=true&sortBy=name&sortDirection=asc',
      { method: 'GET' },
    );
  });

  it('calls deactivate, reactivate and remove endpoints', async () => {
    vi.mocked(apiClient.apiRequest).mockResolvedValue(undefined);

    await maintenanceService.deactivate(5);
    expect(apiClient.apiRequest).toHaveBeenCalledWith('/api/maintenanceservices/5/deactivate', {
      method: 'PATCH',
    });

    await maintenanceService.reactivate(5);
    expect(apiClient.apiRequest).toHaveBeenCalledWith('/api/maintenanceservices/5/reactivate', {
      method: 'PATCH',
    });

    await maintenanceService.remove(5);
    expect(apiClient.apiRequest).toHaveBeenCalledWith('/api/maintenanceservices/5', {
      method: 'DELETE',
    });
  });
});
