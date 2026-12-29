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
import { TechnicianServiceRequestManagePage } from '../TechnicianServiceRequestManagePage';

vi.mock('../../../services/serviceRequestService', () => ({
  serviceRequestService: {
    getById: vi.fn(),
    getTimeline: vi.fn(),
    update: vi.fn(),
    finish: vi.fn(),
    cancel: vi.fn(),
    registerPayment: vi.fn(),
    sendOsEmail: vi.fn(),
    sendReceiptEmail: vi.fn(),
    notifyCompleted: vi.fn(),
    downloadOsPdf: vi.fn(),
    downloadReceiptPdf: vi.fn(),
  },
}));

vi.mock('../../../services/maintenanceService', () => ({
  maintenanceService: {
    getAll: vi.fn(),
  },
}));

describe('TechnicianServiceRequestManagePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(maintenanceService.getAll).mockResolvedValue({
      items: [
        {
          id: 1,
          name: 'Limpeza Interna',
          description: 'Limpeza completa e pasta térmica',
          price: 120,
          isActive: true,
          category: MaintenanceServiceCategory.ManutencaoPreventiva,
        },
      ],
      totalCount: 1,
      currentPage: 1,
      pageSize: 100,
    });
  });

  it('allows updating diagnosis and parts cost when budget is not approved yet', async () => {
    const user = userEvent.setup();
    vi.mocked(serviceRequestService.getById).mockResolvedValue({
      id: 'os-tech-1',
      protocol: 'OS-2026-0200',
      userId: 'u-1',
      status: ServiceRequestStatus.Accepted,
      createdAt: '2026-12-28T09:00:00Z',
      equipmentType: EquipmentType.Notebook,
      brandModel: 'Acer Nitro 5',
      reportedProblem: 'Superaquecimento',
      requiresPickup: false,
      technicalDiagnosis: '',
      partsCost: null,
      acceptedAt: null,
      serviceIds: [1],
      isPaid: false,
    });
    vi.mocked(serviceRequestService.getTimeline).mockResolvedValue([]);
    vi.mocked(serviceRequestService.update).mockResolvedValueOnce({
      id: 'os-tech-1',
      protocol: 'OS-2026-0200',
      userId: 'u-1',
      status: ServiceRequestStatus.Accepted,
      createdAt: '2026-12-28T09:00:00Z',
      equipmentType: EquipmentType.Notebook,
      brandModel: 'Acer Nitro 5',
      reportedProblem: 'Superaquecimento',
      requiresPickup: false,
      technicalDiagnosis: 'Cooler obstruído',
      partsCost: 80,
      serviceIds: [1],
    });

    render(
      <MemoryRouter initialEntries={['/tecnico/atendimentos/os-tech-1']}>
        <Routes>
          <Route
            path="/tecnico/atendimentos/:id"
            element={<TechnicianServiceRequestManagePage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await screen.findByText('Gestão da OS OS-2026-0200');
    await user.type(screen.getByLabelText(/diagnóstico técnico/i), 'Cooler obstruído');
    await user.type(screen.getByLabelText(/custo de peças/i), '80');
    await user.click(screen.getByRole('button', { name: /salvar diagnóstico/i }));

    await waitFor(() => {
      expect(serviceRequestService.update).toHaveBeenCalledWith('os-tech-1', {
        technicalDiagnosis: 'Cooler obstruído',
        partsCost: 80,
        serviceIds: [1],
      });
    });
    expect(
      await screen.findByText(/diagnóstico e orçamento atualizados com sucesso/i),
    ).toBeInTheDocument();
  });

  it('allows complementary diagnosis after approval, blocks finishing without payment, and finishes after payment', async () => {
    const user = userEvent.setup();
    const unpaidOs = {
      id: 'os-tech-2',
      protocol: 'OS-2026-0201',
      userId: 'u-1',
      status: ServiceRequestStatus.InProgress,
      createdAt: '2026-12-28T09:00:00Z',
      equipmentType: EquipmentType.Desktop,
      brandModel: 'Dell OptiPlex',
      reportedProblem: 'Não liga',
      requiresPickup: false,
      technicalDiagnosis: 'Fonte substituída',
      partsCost: 250,
      acceptedAt: '2026-12-28T10:00:00Z',
      serviceIds: [1],
      isPaid: false,
    };

    vi.mocked(serviceRequestService.getById)
      .mockResolvedValueOnce(unpaidOs)
      .mockResolvedValueOnce({
        ...unpaidOs,
        technicalDiagnosis: 'Fonte substituída. Cabo revisado.',
      })
      .mockResolvedValue({
        ...unpaidOs,
        technicalDiagnosis: 'Fonte substituída. Cabo revisado.',
        isPaid: true,
        paymentMethod: PaymentMethod.Pix,
      });
    vi.mocked(serviceRequestService.getTimeline).mockResolvedValue([]);
    vi.mocked(serviceRequestService.update).mockResolvedValueOnce({
      id: 'os-tech-2',
      protocol: 'OS-2026-0201',
      userId: 'u-1',
      status: ServiceRequestStatus.InProgress,
      createdAt: '2026-12-28T09:00:00Z',
      equipmentType: EquipmentType.Desktop,
      brandModel: 'Dell OptiPlex',
      reportedProblem: 'Não liga',
      requiresPickup: false,
      technicalDiagnosis: 'Fonte substituída. Cabo revisado.',
      partsCost: 250,
      serviceIds: [1],
    });
    vi.mocked(serviceRequestService.registerPayment).mockResolvedValueOnce(undefined);
    vi.mocked(serviceRequestService.notifyCompleted).mockResolvedValueOnce(undefined);
    vi.mocked(serviceRequestService.finish).mockResolvedValueOnce({
      id: 'os-tech-2',
      protocol: 'OS-2026-0201',
      userId: 'u-1',
      status: ServiceRequestStatus.Finished,
      createdAt: '2026-12-28T09:00:00Z',
      equipmentType: EquipmentType.Desktop,
      brandModel: 'Dell OptiPlex',
      reportedProblem: 'Não liga',
      requiresPickup: false,
      serviceIds: [1],
    });

    render(
      <MemoryRouter initialEntries={['/tecnico/atendimentos/os-tech-2']}>
        <Routes>
          <Route
            path="/tecnico/atendimentos/:id"
            element={<TechnicianServiceRequestManagePage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await screen.findByText('Gestão da OS OS-2026-0201');
    expect(screen.getByLabelText(/custo de peças/i)).toBeDisabled();
    expect(screen.getByLabelText(/diagnóstico técnico/i)).not.toBeDisabled();
    expect(screen.getByRole('button', { name: /finalizar os/i })).toBeDisabled();

    await user.type(screen.getByLabelText(/diagnóstico técnico/i), '. Cabo revisado.');
    await user.click(screen.getByRole('button', { name: /salvar diagnóstico complementar/i }));

    await waitFor(() => {
      expect(serviceRequestService.update).toHaveBeenCalledWith('os-tech-2', {
        technicalDiagnosis: 'Fonte substituída. Cabo revisado.',
        partsCost: 250,
        serviceIds: [1],
      });
    });

    await user.click(screen.getByLabelText(/pagamento confirmado/i));
    await user.click(screen.getByRole('button', { name: /salvar pagamento/i }));

    await waitFor(() => {
      expect(serviceRequestService.registerPayment).toHaveBeenCalledWith('os-tech-2', {
        isPaid: true,
        paymentMethod: PaymentMethod.Pix,
      });
    });

    await user.click(screen.getByRole('button', { name: /avisar conclusão/i }));
    await waitFor(() => {
      expect(serviceRequestService.notifyCompleted).toHaveBeenCalledWith('os-tech-2');
    });

    await user.click(screen.getByRole('button', { name: /finalizar os/i }));
    await user.click(screen.getByRole('button', { name: /confirmar/i }));

    await waitFor(() => {
      expect(serviceRequestService.finish).toHaveBeenCalledWith('os-tech-2');
    });
  });
});
