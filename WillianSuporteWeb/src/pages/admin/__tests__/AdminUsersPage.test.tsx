import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { userService } from '../../../services/userService';
import { AdminUsersPage } from '../AdminUsersPage';

vi.mock('../../../services/userService', () => ({
  userService: {
    getUsers: vi.fn(),
    activateUser: vi.fn(),
    deactivateUser: vi.fn(),
  },
}));

describe('AdminUsersPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists users and applies name and status filters', async () => {
    const user = userEvent.setup();
    vi.mocked(userService.getUsers).mockResolvedValue({
      items: [
        {
          id: 'u-1',
          name: 'Maria Silva',
          email: 'maria@teste.com',
          phoneNumber: '11999999999',
          cpf: '12345678901',
          address: null,
        },
      ],
      totalCount: 1,
      currentPage: 1,
      pageSize: 10,
    });

    render(
      <MemoryRouter>
        <AdminUsersPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Maria Silva')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /detalhes/i })).toHaveAttribute(
      'href',
      '/admin/usuarios/u-1',
    );

    await user.selectOptions(screen.getByLabelText(/status/i), 'false');
    await user.type(screen.getByLabelText(/nome/i), 'João');

    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenLastCalledWith(
        expect.objectContaining({
          name: 'João',
          isActive: false,
          page: 1,
        }),
      );
    });
  });

  it('activates and deactivates user with confirmation', async () => {
    const user = userEvent.setup();
    vi.mocked(userService.getUsers).mockResolvedValue({
      items: [
        {
          id: 'u-2',
          name: 'Carlos Souza',
          email: 'carlos@teste.com',
          phoneNumber: null,
          cpf: null,
          address: null,
        },
      ],
      totalCount: 1,
      currentPage: 1,
      pageSize: 10,
    });
    vi.mocked(userService.activateUser).mockResolvedValueOnce(undefined);
    vi.mocked(userService.deactivateUser).mockResolvedValueOnce(undefined);

    render(
      <MemoryRouter>
        <AdminUsersPage />
      </MemoryRouter>,
    );

    await screen.findByText('Carlos Souza');
    await user.click(screen.getByRole('button', { name: /^ativar$/i }));

    await waitFor(() => {
      expect(userService.activateUser).toHaveBeenCalledWith('u-2');
    });

    await user.click(screen.getByRole('button', { name: /^desativar$/i }));
    expect(userService.deactivateUser).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /confirmar desativação/i }));
    await waitFor(() => {
      expect(userService.deactivateUser).toHaveBeenCalledWith('u-2');
    });
  });
});
