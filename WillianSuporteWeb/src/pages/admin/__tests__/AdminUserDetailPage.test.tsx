import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../services/apiClient';
import { userService } from '../../../services/userService';
import { AdminUserDetailPage } from '../AdminUserDetailPage';

vi.mock('../../../services/userService', () => ({
  userService: {
    getUserById: vi.fn(),
    activateUser: vi.fn(),
    deactivateUser: vi.fn(),
  },
}));

describe('AdminUserDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays full user details and handles activate/deactivate actions', async () => {
    const user = userEvent.setup();
    vi.mocked(userService.getUserById).mockResolvedValueOnce({
      id: 'u-10',
      name: 'Ana Paula',
      email: 'ana@teste.com',
      phoneNumber: '11988887777',
      cpf: '52998224725',
      address: {
        logradouro: 'Av. Paulista',
        numero: '1000',
        bairro: 'Bela Vista',
        cidade: 'São Paulo',
        estado: 'SP',
        cep: '01310-100',
      },
    });
    vi.mocked(userService.activateUser).mockResolvedValueOnce(undefined);
    vi.mocked(userService.deactivateUser).mockResolvedValueOnce(undefined);

    render(
      <MemoryRouter initialEntries={['/admin/usuarios/u-10']}>
        <Routes>
          <Route path="/admin/usuarios/:id" element={<AdminUserDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Ana Paula')).toBeInTheDocument();
    expect(screen.getByText('ana@teste.com')).toBeInTheDocument();
    expect(screen.getByText('52998224725')).toBeInTheDocument();
    expect(screen.getByText(/Av\. Paulista, 1000/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^ativar$/i }));
    await waitFor(() => {
      expect(userService.activateUser).toHaveBeenCalledWith('u-10');
    });

    await user.click(screen.getByRole('button', { name: /^desativar$/i }));
    await user.click(screen.getByRole('button', { name: /confirmar desativação/i }));
    await waitFor(() => {
      expect(userService.deactivateUser).toHaveBeenCalledWith('u-10');
    });
  });

  it('displays API error when user is not found (404)', async () => {
    vi.mocked(userService.getUserById).mockRejectedValueOnce(
      new ApiError(404, ['Usuário não encontrado.']),
    );

    render(
      <MemoryRouter initialEntries={['/admin/usuarios/missing']}>
        <Routes>
          <Route path="/admin/usuarios/:id" element={<AdminUserDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Usuário não encontrado.')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /voltar para gerenciamento de usuários/i }),
    ).toHaveAttribute('href', '/admin/usuarios');
  });
});
