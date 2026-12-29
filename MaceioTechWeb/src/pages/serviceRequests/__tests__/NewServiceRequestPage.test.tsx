import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { maintenanceService } from '../../../services/maintenanceService';
import { serviceRequestService } from '../../../services/serviceRequestService';
import { userService } from '../../../services/userService';
import { EquipmentType, MaintenanceServiceCategory, ServiceRequestStatus } from '../../../types/enums';
import { NewServiceRequestPage } from '../NewServiceRequestPage';

vi.mock('../../../services/userService', () => ({
  userService: { getMe: vi.fn() },
}));

vi.mock('../../../services/maintenanceService', () => ({
  maintenanceService: { getAll: vi.fn() },
}));

vi.mock('../../../services/serviceRequestService', () => ({
  serviceRequestService: { create: vi.fn() },
}));

describe('NewServiceRequestPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(maintenanceService.getAll).mockResolvedValue({
      items: [
        {
          id: 1,
          name: 'Formatação completa',
          description: 'Backup e reinstalação',
          price: 150,
          isActive: true,
          category: MaintenanceServiceCategory.ManutencaoPreventiva,
        },
      ],
      totalCount: 1,
      currentPage: 1,
      pageSize: 100,
    });
  });

  it('blocks creation and directs to /perfil when user has no CPF', async () => {
    vi.mocked(userService.getMe).mockResolvedValueOnce({
      id: 'u1',
      name: 'Cliente',
      email: 'cliente@teste.com',
      phoneNumber: null,
      cpf: null,
      address: null,
    });

    render(
      <MemoryRouter>
        <NewServiceRequestPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/cpf obrigatório para abrir uma solicitação/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ir para meu perfil/i })).toHaveAttribute(
      'href',
      '/perfil',
    );
  });

  it('validates pickup address when requiresPickup is checked', async () => {
    const user = userEvent.setup();
    vi.mocked(userService.getMe).mockResolvedValueOnce({
      id: 'u1',
      name: 'Cliente',
      email: 'cliente@teste.com',
      phoneNumber: '11999999999',
      cpf: '12345678901',
      address: null,
    });

    render(
      <MemoryRouter>
        <NewServiceRequestPage />
      </MemoryRouter>,
    );

    await screen.findByLabelText(/serviço do catálogo/i);
    await user.selectOptions(screen.getByLabelText(/serviço do catálogo/i), '1');
    await user.type(screen.getByLabelText(/marca \/ modelo/i), 'Dell Latitude');
    await user.type(screen.getByLabelText(/descrição do problema/i), 'Tela piscando');
    await user.click(screen.getByLabelText(/solicitar coleta/i));
    await user.click(screen.getByRole('button', { name: /abrir solicitação/i }));

    expect(await screen.findByText(/informe o logradouro/i)).toBeInTheDocument();
    expect(serviceRequestService.create).not.toHaveBeenCalled();
  });

  it('submits valid request and redirects to details page', async () => {
    const user = userEvent.setup();
    vi.mocked(userService.getMe).mockResolvedValueOnce({
      id: 'u1',
      name: 'Cliente',
      email: 'cliente@teste.com',
      phoneNumber: '11999999999',
      cpf: '12345678901',
      address: null,
    });
    vi.mocked(serviceRequestService.create).mockResolvedValueOnce({
      id: 'os-new-1',
      protocol: 'OS-2026-0002',
      userId: 'u1',
      status: ServiceRequestStatus.Created,
      createdAt: '2026-12-28T12:00:00Z',
      equipmentType: EquipmentType.Notebook,
      brandModel: 'Dell Latitude',
      reportedProblem: 'Tela piscando',
      requiresPickup: false,
      serviceIds: [1],
    });

    render(
      <MemoryRouter initialEntries={['/solicitacoes/nova']}>
        <Routes>
          <Route path="/solicitacoes/nova" element={<NewServiceRequestPage />} />
          <Route path="/solicitacoes/:id" element={<div>Detalhes OS Nova</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await screen.findByLabelText(/serviço do catálogo/i);
    await user.selectOptions(screen.getByLabelText(/serviço do catálogo/i), '1');
    await user.type(screen.getByLabelText(/marca \/ modelo/i), 'Dell Latitude');
    await user.type(screen.getByLabelText(/descrição do problema/i), 'Tela piscando');
    await user.click(screen.getByRole('button', { name: /abrir solicitação/i }));

    await waitFor(() => {
      expect(serviceRequestService.create).toHaveBeenCalledWith({
        serviceId: 1,
        equipmentType: EquipmentType.Notebook,
        brandModel: 'Dell Latitude',
        reportedProblem: 'Tela piscando',
        requiresPickup: false,
      });
    });

    expect(await screen.findByText('Detalhes OS Nova')).toBeInTheDocument();
  });
});
