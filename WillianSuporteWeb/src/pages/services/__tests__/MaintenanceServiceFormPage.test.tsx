import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../services/apiClient';
import { maintenanceService } from '../../../services/maintenanceService';
import { MaintenanceServiceCategory } from '../../../types/enums';
import { MaintenanceServiceFormPage } from '../MaintenanceServiceFormPage';

vi.mock('../../../services/maintenanceService', () => ({
  maintenanceService: {
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
}));

describe('MaintenanceServiceFormPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates minimum length and price before calling API', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/servicos/novo']}>
        <Routes>
          <Route path="/servicos/novo" element={<MaintenanceServiceFormPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/nome do serviço/i), 'Curto');
    await user.type(screen.getByLabelText(/descrição/i), 'Pequena');
    await user.type(screen.getByLabelText(/preço/i), '0');
    await user.click(screen.getByRole('button', { name: /cadastrar serviço/i }));

    expect(
      await screen.findByText(/o nome deve ter no mínimo 10 caracteres/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/a descrição deve ter no mínimo 10 caracteres/i)).toBeInTheDocument();
    expect(screen.getByText(/preço deve ser maior que zero/i)).toBeInTheDocument();
    expect(maintenanceService.create).not.toHaveBeenCalled();
  });

  it('creates a new service and redirects to /servicos', async () => {
    const user = userEvent.setup();
    vi.mocked(maintenanceService.create).mockResolvedValueOnce({
      id: 10,
      name: 'Limpeza Completa Notebook',
      description: 'Limpeza interna e troca de pasta térmica.',
      price: 180,
      isActive: true,
      category: MaintenanceServiceCategory.ManutencaoPreventiva,
    });

    render(
      <MemoryRouter initialEntries={['/servicos/novo']}>
        <Routes>
          <Route path="/servicos/novo" element={<MaintenanceServiceFormPage />} />
          <Route path="/servicos" element={<div>Lista de Serviços</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/nome do serviço/i), 'Limpeza Completa Notebook');
    await user.type(
      screen.getByLabelText(/descrição/i),
      'Limpeza interna e troca de pasta térmica.',
    );
    await user.type(screen.getByLabelText(/preço/i), '180');
    await user.click(screen.getByRole('button', { name: /cadastrar serviço/i }));

    await waitFor(() => {
      expect(maintenanceService.create).toHaveBeenCalledWith({
        name: 'Limpeza Completa Notebook',
        description: 'Limpeza interna e troca de pasta térmica.',
        price: 180,
        category: MaintenanceServiceCategory.ManutencaoPreventiva,
      });
    });

    expect(await screen.findByText('Lista de Serviços')).toBeInTheDocument();
  });

  it('loads existing service in edit mode, updates it, and handles API conflict error', async () => {
    const user = userEvent.setup();
    vi.mocked(maintenanceService.getById).mockResolvedValueOnce({
      id: 4,
      name: 'Troca de Teclado Notebook',
      description: 'Substituição de teclado padrão ABNT2.',
      price: 220,
      isActive: true,
      category: MaintenanceServiceCategory.TrocaDePecas,
    });
    vi.mocked(maintenanceService.update).mockRejectedValueOnce(
      new ApiError(409, ['Já existe um serviço cadastrado com este nome.']),
    );

    render(
      <MemoryRouter initialEntries={['/servicos/4/editar']}>
        <Routes>
          <Route path="/servicos/:id/editar" element={<MaintenanceServiceFormPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByDisplayValue('Troca de Teclado Notebook')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /salvar alterações/i }));

    expect(
      await screen.findByText('Já existe um serviço cadastrado com este nome.'),
    ).toBeInTheDocument();
  });
});
