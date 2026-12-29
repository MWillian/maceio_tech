import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { maintenanceService } from '../../../services/maintenanceService';
import { PublicHomePage } from '../PublicHomePage';

vi.mock('../../../services/maintenanceService', () => ({
  maintenanceService: {
    getAll: vi.fn(),
  },
}));

describe('PublicHomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(maintenanceService.getAll).mockResolvedValue({
      items: [],
      totalCount: 0,
      currentPage: 1,
      pageSize: 4,
    });
  });

  it('renders landing sections and institutional details', () => {
    render(
      <MemoryRouter>
        <PublicHomePage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/atendimentos em maceió-al/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /como funciona/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /equipamentos atendidos/i })).toBeInTheDocument();
    expect(screen.getByText(/Matheus Willian do Nascimento Oliveira/i)).toBeInTheDocument();
  });
});
