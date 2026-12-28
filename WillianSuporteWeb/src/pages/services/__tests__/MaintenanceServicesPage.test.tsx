import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../../contexts/AuthContext';
import { maintenanceService } from '../../../services/maintenanceService';
import { AccessLevels, MaintenanceServiceCategory, UserRoles } from '../../../types/enums';
import { MaintenanceServicesPage } from '../MaintenanceServicesPage';

vi.mock('../../../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../../services/maintenanceService', () => ({
  maintenanceService: {
    getAll: vi.fn(),
    deactivate: vi.fn(),
    reactivate: vi.fn(),
    remove: vi.fn(),
  },
}));

describe('MaintenanceServicesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(maintenanceService.getAll).mockResolvedValue({
      items: [
        {
          id: 1,
          name: 'Formatação Completa',
          description: 'Reinstalação do sistema operacional com backup.',
          price: 150,
          isActive: true,
          category: MaintenanceServiceCategory.ManutencaoPreventiva,
        },
      ],
      totalCount: 1,
      currentPage: 1,
      pageSize: 10,
    });
  });

  it('hides staff actions for Cliente role', async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 'u-1',
        name: 'Cliente',
        role: UserRoles.Cliente,
        accessLevel: AccessLevels.Comum,
      },
      isLoading: false,
      accessToken: 'token',
      login: vi.fn(),
      logout: vi.fn(),
    });

    render(
      <MemoryRouter>
        <MaintenanceServicesPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Formatação Completa')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /novo serviço/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /editar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /excluir/i })).not.toBeInTheDocument();
  });

  it('shows edit action only (no create/delete) for Admin with Cliente role', async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 'u-admin',
        name: 'Admin',
        role: UserRoles.Cliente,
        accessLevel: AccessLevels.Admin,
      },
      isLoading: false,
      accessToken: 'token',
      login: vi.fn(),
      logout: vi.fn(),
    });

    render(
      <MemoryRouter>
        <MaintenanceServicesPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('link', { name: /editar/i })).toHaveAttribute(
      'href',
      '/servicos/1/editar',
    );
    expect(screen.queryByRole('link', { name: /novo serviço/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /excluir/i })).not.toBeInTheDocument();
  });

  it('allows Técnico to deactivate and delete a service with confirmation', async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 'u-tech',
        name: 'Técnico',
        role: UserRoles.Tecnico,
        accessLevel: AccessLevels.Comum,
      },
      isLoading: false,
      accessToken: 'token',
      login: vi.fn(),
      logout: vi.fn(),
    });
    vi.mocked(maintenanceService.deactivate).mockResolvedValueOnce(undefined);
    vi.mocked(maintenanceService.remove).mockResolvedValueOnce(undefined);

    render(
      <MemoryRouter>
        <MaintenanceServicesPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('link', { name: /novo serviço/i })).toHaveAttribute(
      'href',
      '/servicos/novo',
    );

    await user.click(screen.getByRole('button', { name: /desativar/i }));
    await waitFor(() => {
      expect(maintenanceService.deactivate).toHaveBeenCalledWith(1);
    });

    await user.click(screen.getByRole('button', { name: /excluir/i }));
    expect(maintenanceService.remove).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /confirmar exclusão/i }));
    await waitFor(() => {
      expect(maintenanceService.remove).toHaveBeenCalledWith(1);
    });
  });
});
