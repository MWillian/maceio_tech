import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { maintenanceService } from '../../../services/maintenanceService';
import { MaintenanceServiceCategory } from '../../../types/enums';
import { PublicCatalogPage } from '../PublicCatalogPage';

vi.mock('../../../services/maintenanceService', () => ({
  maintenanceService: {
    getAll: vi.fn(),
  },
}));

describe('PublicCatalogPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders public services and filters by name and category', async () => {
    const user = userEvent.setup();
    vi.mocked(maintenanceService.getAll).mockResolvedValue({
      items: [
        {
          id: 1,
          name: 'Limpeza Preventiva Completa',
          description: 'Higienização interna e troca de pasta térmica.',
          price: 150,
          isActive: true,
          category: MaintenanceServiceCategory.ManutencaoPreventiva,
        },
      ],
      totalCount: 1,
      currentPage: 1,
      pageSize: 50,
    });

    render(
      <MemoryRouter>
        <PublicCatalogPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Limpeza Preventiva Completa')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /solicitar serviço/i })).toHaveAttribute(
      'href',
      '/cadastro',
    );

    await user.type(screen.getByLabelText(/buscar por nome/i), 'Limpeza');
    await user.selectOptions(
      screen.getByLabelText(/categoria/i),
      String(MaintenanceServiceCategory.ManutencaoPreventiva),
    );
    await user.click(screen.getByRole('button', { name: /filtrar/i }));

    await waitFor(() => {
      expect(maintenanceService.getAll).toHaveBeenLastCalledWith({
        page: 1,
        pageSize: 50,
        isActive: true,
        name: 'Limpeza',
        category: MaintenanceServiceCategory.ManutencaoPreventiva,
      });
    });
  });
});
