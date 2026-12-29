import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { maintenanceService } from '../../../services/maintenanceService';
import { serviceRequestService } from '../../../services/serviceRequestService';
import {
  EquipmentType,
  MaintenanceServiceCategory,
  PaymentMethod,
  ServiceRequestStatus,
} from '../../../types/enums';
import { ClientServiceRequestDetailPage } from '../ClientServiceRequestDetailPage';

vi.mock('../../../services/serviceRequestService', () => ({
  serviceRequestService: {
    getById: vi.fn(),
    getTimeline: vi.fn(),
    approveBudget: vi.fn(),
    cancel: vi.fn(),
    downloadOsPdf: vi.fn(),
    downloadReceiptPdf: vi.fn(),
  },
}));

vi.mock('../../../services/maintenanceService', () => ({
  maintenanceService: {
    getAll: vi.fn(),
  },
}));

describe('ClientServiceRequestDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(maintenanceService.getAll).mockResolvedValue({
      items: [
        {
          id: 1,
          name: 'Troca de SSD',
          description: 'Substituição de armazenamento',
          price: 200,
          isActive: true,
          category: MaintenanceServiceCategory.TrocaDePecas,
        },
      ],
      totalCount: 1,
      currentPage: 1,
      pageSize: 100,
    });
  });

  it('displays details, timeline, and allows approving budget when Accepted without acceptedAt', async () => {
    const user = userEvent.setup();
    vi.mocked(serviceRequestService.getById).mockResolvedValue({
      id: 'os-1',
      protocol: 'OS-2026-0010',
      userId: 'u-1',
      status: ServiceRequestStatus.Accepted,
      createdAt: '2026-12-28T09:00:00Z',
      equipmentType: EquipmentType.Notebook,
      brandModel: 'Lenovo ThinkPad',
      reportedProblem: 'Disco lento',
      requiresPickup: false,
      technicalDiagnosis: 'SSD com falha SMART',
      partsCost: 300,
      acceptedAt: null,
      serviceIds: [1],
      isPaid: false,
    });
    vi.mocked(serviceRequestService.getTimeline).mockResolvedValue([
      {
        status: ServiceRequestStatus.Created,
        description: 'Solicitação aberta pelo cliente.',
        createdAt: '2026-12-28T09:00:00Z',
      },
      {
        status: ServiceRequestStatus.Accepted,
        description: 'Chamado aceito pelo técnico.',
        createdAt: '2026-12-28T10:00:00Z',
      },
    ]);
    vi.mocked(serviceRequestService.approveBudget).mockResolvedValueOnce(undefined);

    render(
      <MemoryRouter initialEntries={['/solicitacoes/os-1']}>
        <Routes>
          <Route path="/solicitacoes/:id" element={<ClientServiceRequestDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Solicitação OS-2026-0010')).toBeInTheDocument();
    expect(screen.getByText('SSD com falha SMART')).toBeInTheDocument();
    expect(screen.getByText('Troca de SSD')).toBeInTheDocument();
    expect(screen.getByText('Solicitação aberta pelo cliente.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /aprovar orçamento/i }));
    await user.click(screen.getByRole('button', { name: /confirmar/i }));

    await waitFor(() => {
      expect(serviceRequestService.approveBudget).toHaveBeenCalledWith('os-1');
    });
    expect(await screen.findByText(/orçamento aprovado com sucesso/i)).toBeInTheDocument();
  });

  it('shows receipt download button only when Finished and paid', async () => {
    vi.mocked(serviceRequestService.getById).mockResolvedValue({
      id: 'os-2',
      protocol: 'OS-2026-0020',
      userId: 'u-1',
      status: ServiceRequestStatus.Finished,
      createdAt: '2026-12-28T09:00:00Z',
      equipmentType: EquipmentType.Desktop,
      brandModel: 'HP ProDesk',
      reportedProblem: 'Sem vídeo',
      requiresPickup: false,
      serviceIds: [1],
      paymentMethod: PaymentMethod.Pix,
      paymentDate: '2026-12-28T14:00:00Z',
      isPaid: true,
    });
    vi.mocked(serviceRequestService.getTimeline).mockResolvedValue([]);

    render(
      <MemoryRouter initialEntries={['/solicitacoes/os-2']}>
        <Routes>
          <Route path="/solicitacoes/:id" element={<ClientServiceRequestDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('button', { name: /baixar recibo \(pdf\)/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /cancelar os/i })).not.toBeInTheDocument();
  });
});
