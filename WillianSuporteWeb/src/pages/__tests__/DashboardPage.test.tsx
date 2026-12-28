import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../contexts/AuthContext';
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

vi.mock('../../services/userService', () => ({
  userService: {
    getUsers: vi.fn(),
  },
}));

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders client shortcuts and recent requests', async () => {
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
    vi.mocked(serviceRequestService.getServiceRequests).mockResolvedValueOnce({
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
      totalCount: 1,
      currentPage: 1,
      pageSize: 5,
    });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Olá, Maria Cliente')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /nova solicitação/i })).toHaveAttribute(
      'href',
      '/solicitacoes/nova',
    );
    expect(await screen.findByText('OS-2026-0001')).toBeInTheDocument();
  });

  it('renders technician queue counter and admin user shortcut when applicable', async () => {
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
    vi.mocked(serviceRequestService.getServiceRequests).mockResolvedValueOnce({
      items: [],
      totalCount: 0,
      currentPage: 1,
      pageSize: 5,
    });
    vi.mocked(userService.getUsers).mockResolvedValueOnce({
      items: [],
      totalCount: 12,
      currentPage: 1,
      pageSize: 1,
    });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('4 na fila')).toBeInTheDocument();
    expect(await screen.findByText('12 usuários')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /gerenciar usuários/i })).toHaveAttribute(
      'href',
      '/admin/usuarios',
    );
  });
});
