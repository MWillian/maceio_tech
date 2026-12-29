import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { serviceRequestService } from '../../../services/serviceRequestService';
import { EquipmentType, ServiceRequestStatus } from '../../../types/enums';
import { TechnicianServiceRequestsPage } from '../TechnicianServiceRequestsPage';

vi.mock('../../../services/serviceRequestService', () => ({
  serviceRequestService: {
    getServiceRequests: vi.fn(),
  },
}));

describe('TechnicianServiceRequestsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays technician service requests with budget and payment status', async () => {
    vi.mocked(serviceRequestService.getServiceRequests).mockResolvedValueOnce({
      items: [
        {
          id: 'tech-os-1',
          protocol: 'OS-2026-0100',
          userId: 'u-1',
          status: ServiceRequestStatus.InProgress,
          createdAt: '2026-12-28T11:00:00Z',
          equipmentType: EquipmentType.Server,
          brandModel: 'Dell PowerEdge',
          reportedProblem: 'RAID degradado',
          requiresPickup: false,
          acceptedAt: '2026-12-28T12:00:00Z',
          serviceIds: [1],
          isPaid: false,
        },
      ],
      totalCount: 1,
      currentPage: 1,
      pageSize: 10,
    });

    render(
      <MemoryRouter>
        <TechnicianServiceRequestsPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('OS-2026-0100')).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(within(table).getByText('Em andamento')).toBeInTheDocument();
    expect(within(table).getByText('Aprovado')).toBeInTheDocument();
    expect(within(table).getByText('Pendente')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /gerenciar os/i })).toHaveAttribute(
      'href',
      '/tecnico/atendimentos/tech-os-1',
    );
  });

  it('filters by status and protocol', async () => {
    const user = userEvent.setup();
    vi.mocked(serviceRequestService.getServiceRequests).mockResolvedValue({
      items: [],
      totalCount: 0,
      currentPage: 1,
      pageSize: 10,
    });

    render(
      <MemoryRouter>
        <TechnicianServiceRequestsPage />
      </MemoryRouter>,
    );

    await screen.findByText(/nenhum atendimento encontrado/i);

    await user.selectOptions(screen.getByLabelText(/status/i), String(ServiceRequestStatus.Accepted));
    await user.type(screen.getByLabelText(/protocolo/i), 'OS-0100');

    await waitFor(() => {
      expect(serviceRequestService.getServiceRequests).toHaveBeenLastCalledWith(
        expect.objectContaining({
          status: ServiceRequestStatus.Accepted,
          protocol: 'OS-0100',
          page: 1,
        }),
      );
    });
  });
});
