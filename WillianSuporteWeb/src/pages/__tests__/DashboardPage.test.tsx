import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../contexts/AuthContext';
import { maintenanceService } from '../../services/maintenanceService';
import { serviceRequestService } from '../../services/serviceRequestService';
import { userService } from '../../services/userService';
import { AccessLevels, EquipmentType, ServiceRequestStatus, UserRoles } from '../../types/enums';
import { DashboardPage } from '../DashboardPage';

vi.mock('../../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../services/serviceRequestService', () => ({
  serviceRequestService: {
    getServiceRequests: vi.fn(),
    getUnassignedQueue: vi.fn(),
  },
}));

vi.mock('../../services/maintenanceService', () => ({
  maintenanceService: {
    getAll: vi.fn(),
  },
}));

vi.mock('../../services/userService', () => ({
  userService: {
    getUsers: vi.fn(),
  },
}));

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(maintenanceService.getAll).mockResolvedValue({
      items: [],
      totalCount: 6,
      currentPage: 1,
      pageSize: 1,
    });
  });

  it('renders client metric cards, shortcuts and recent requests', async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 'u-1',
        name: 'Maria Cliente',
        role: UserRoles.Cliente,
        accessLevel: AccessLevels.Comum,
      },
      accessToken: 'token',
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
    });
    vi.mocked(serviceRequestService.getServiceRequests)
      .mockResolvedValueOnce({
        items: [
          {
            id: 'os-1',
            protocol: 'OS-2026-0001',
            userId: 'u-1',
            status: ServiceRequestStatus.Created,
            createdAt: '2026-12-28T10:00:00Z',
            equipmentType: EquipmentType.Notebook,
            brandModel: 'Dell XPS',
            reportedProblem: 'Não carrega',
            requiresPickup: false,
            serviceIds: [1],
            isPaid: false,
          },
        ],
        totalCount: 7,
        currentPage: 1,
        pageSize: 5,
      })
      .mockResolvedValueOnce({
        items: [],
        totalCount: 2,
        currentPage: 1,
        pageSize: 1,
      })
      .mockResolvedValueOnce({
        items: [],
        totalCount: 5,
        currentPage: 1,
        pageSize: 1,
      });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Olá, Maria Cliente')).toBeInTheDocument();
    const metrics = screen.getByRole('region', { name: /indicadores principais/i });
    expect(await within(metrics).findByText('7')).toBeInTheDocument();
    expect(within(metrics).getByText('2')).toBeInTheDocument();
    expect(within(metrics).getByText('5')).toBeInTheDocument();
    expect(within(metrics).getByText('6')).toBeInTheDocument();
    expect(await screen.findByText('OS-2026-0001')).toBeInTheDocument();
  });

  it('renders technician queue counter and admin user metrics when applicable', async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 'u-tech',
        name: 'João Técnico',
        role: UserRoles.Tecnico,
        accessLevel: AccessLevels.Admin,
      },
      accessToken: 'token',
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
    });
    vi.mocked(serviceRequestService.getUnassignedQueue).mockResolvedValueOnce({
      items: [],
      totalCount: 4,
      currentPage: 1,
      pageSize: 1,
    });
    vi.mocked(serviceRequestService.getServiceRequests).mockResolvedValue({
      items: [],
      totalCount: 3,
      currentPage: 1,
      pageSize: 5,
    });
    vi.mocked(userService.getUsers)
      .mockResolvedValueOnce({
        items: [],
        totalCount: 12,
        currentPage: 1,
        pageSize: 1,
      })
      .mockResolvedValueOnce({
        items: [],
        totalCount: 2,
        currentPage: 1,
        pageSize: 1,
      });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('4 na fila')).toBeInTheDocument();
    const metrics = screen.getByRole('region', { name: /indicadores principais/i });
    expect(await within(metrics).findByText('12')).toBeInTheDocument();
    expect(within(metrics).getByText('2')).toBeInTheDocument();
  });
});
