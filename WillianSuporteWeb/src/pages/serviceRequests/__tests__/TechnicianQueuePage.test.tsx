import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { serviceRequestService } from '../../../services/serviceRequestService';
import { EquipmentType, ServiceRequestStatus } from '../../../types/enums';
import { TechnicianQueuePage } from '../TechnicianQueuePage';

vi.mock('../../../services/serviceRequestService', () => ({
  serviceRequestService: {
    getUnassignedQueue: vi.fn(),
    accept: vi.fn(),
    reject: vi.fn(),
  },
}));

describe('TechnicianQueuePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists unassigned requests and allows accepting one', async () => {
    const user = userEvent.setup();
    vi.mocked(serviceRequestService.getUnassignedQueue).mockResolvedValueOnce({
      items: [
        {
          id: 'q-1',
          protocol: 'OS-2026-0050',
          userId: 'u-1',
          status: ServiceRequestStatus.Created,
          createdAt: '2026-12-28T08:00:00Z',
          equipmentType: EquipmentType.Printer,
          brandModel: 'Epson L3250',
          reportedProblem: 'Falha na impressão colorida',
          requiresPickup: false,
          serviceIds: [2],
          isPaid: false,
        },
      ],
      totalCount: 1,
      currentPage: 1,
      pageSize: 10,
    });
    vi.mocked(serviceRequestService.accept).mockResolvedValueOnce({
      id: 'q-1',
      protocol: 'OS-2026-0050',
      userId: 'u-1',
      status: ServiceRequestStatus.Accepted,
      createdAt: '2026-12-28T08:00:00Z',
      equipmentType: EquipmentType.Printer,
      brandModel: 'Epson L3250',
      reportedProblem: 'Falha na impressão colorida',
      requiresPickup: false,
      serviceIds: [2],
    });

    render(
      <MemoryRouter>
        <TechnicianQueuePage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('OS-2026-0050')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /aceitar/i }));

    await waitFor(() => {
      expect(serviceRequestService.accept).toHaveBeenCalledWith('q-1');
    });
    expect(await screen.findByText(/aceita com sucesso/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /abrir atendimento/i })).toHaveAttribute(
      'href',
      '/tecnico/atendimentos/q-1',
    );
  });

  it('requires confirmation before rejecting a request', async () => {
    const user = userEvent.setup();
    vi.mocked(serviceRequestService.getUnassignedQueue).mockResolvedValueOnce({
      items: [
        {
          id: 'q-2',
          protocol: 'OS-2026-0051',
          userId: 'u-2',
          status: ServiceRequestStatus.Created,
          createdAt: '2026-12-28T08:30:00Z',
          equipmentType: EquipmentType.Desktop,
          brandModel: 'Custom PC',
          reportedProblem: 'Fonte queimada',
          requiresPickup: true,
          serviceIds: [1],
          isPaid: false,
        },
      ],
      totalCount: 1,
      currentPage: 1,
      pageSize: 10,
    });
    vi.mocked(serviceRequestService.reject).mockResolvedValueOnce({
      id: 'q-2',
      protocol: 'OS-2026-0051',
      userId: 'u-2',
      status: ServiceRequestStatus.Rejected,
      createdAt: '2026-12-28T08:30:00Z',
      equipmentType: EquipmentType.Desktop,
      brandModel: 'Custom PC',
      reportedProblem: 'Fonte queimada',
      requiresPickup: true,
      serviceIds: [1],
    });

    render(
      <MemoryRouter>
        <TechnicianQueuePage />
      </MemoryRouter>,
    );

    await screen.findByText('OS-2026-0051');
    await user.click(screen.getByRole('button', { name: /rejeitar/i }));
    expect(serviceRequestService.reject).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /confirmar rejeição/i }));
    await waitFor(() => {
      expect(serviceRequestService.reject).toHaveBeenCalledWith('q-2');
    });
    expect(await screen.findByText(/rejeitada/i)).toBeInTheDocument();
  });
});
