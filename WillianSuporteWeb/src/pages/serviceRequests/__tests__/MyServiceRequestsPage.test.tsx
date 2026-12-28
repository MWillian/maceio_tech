import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { serviceRequestService } from '../../../services/serviceRequestService';
import { EquipmentType, ServiceRequestStatus } from '../../../types/enums';
import { MyServiceRequestsPage } from '../MyServiceRequestsPage';

vi.mock('../../../services/serviceRequestService', () => ({
  serviceRequestService: {
    getServiceRequests: vi.fn(),
  },
}));

describe('MyServiceRequestsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads and displays paginated service requests', async () => {
    vi.mocked(serviceRequestService.getServiceRequests).mockResolvedValueOnce({
      items: [
        {
          id: 'req-1',
          protocol: 'OS-2026-0001',
          userId: 'user-1',
          status: ServiceRequestStatus.Created,
          createdAt: '2026-12-28T10:00:00Z',
          equipmentType: EquipmentType.Notebook,
          brandModel: 'Dell Inspiron 15',
          reportedProblem: 'Não liga',
          requiresPickup: true,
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
        <MyServiceRequestsPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('OS-2026-0001')).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(within(table).getByText('Dell Inspiron 15')).toBeInTheDocument();
    expect(within(table).getByText('Aberta')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ver detalhes/i })).toHaveAttribute(
      'href',
      '/solicitacoes/req-1',
    );
  });

  it('applies status and protocol filters when searching', async () => {
    const user = userEvent.setup();
    vi.mocked(serviceRequestService.getServiceRequests).mockResolvedValue({
      items: [],
      totalCount: 0,
      currentPage: 1,
      pageSize: 10,
    });

    render(
      <MemoryRouter>
        <MyServiceRequestsPage />
      </MemoryRouter>,
    );

    await screen.findByText(/nenhuma solicitação encontrada/i);

    await user.selectOptions(screen.getByLabelText(/status/i), String(ServiceRequestStatus.Finished));
    await user.type(screen.getByLabelText(/protocolo/i), 'OS-99');

    await waitFor(() => {
      expect(serviceRequestService.getServiceRequests).toHaveBeenLastCalledWith(
        expect.objectContaining({
          status: ServiceRequestStatus.Finished,
          protocol: 'OS-99',
          page: 1,
        }),
      );
    });
  });

  it('displays API error when loading fails', async () => {
    vi.mocked(serviceRequestService.getServiceRequests).mockRejectedValueOnce(
      new Error('Falha ao carregar solicitações.'),
    );

    render(
      <MemoryRouter>
        <MyServiceRequestsPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/falha ao carregar solicitações/i)).toBeInTheDocument();
  });
});
