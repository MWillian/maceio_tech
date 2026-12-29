import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import * as AuthContextModule from '../../../contexts/AuthContext';
import { ApiError } from '../../../services/apiClient';
import { userService } from '../../../services/userService';
import { ProfilePage } from '../ProfilePage';

function mockAuthenticatedUser(logoutMock = vi.fn().mockResolvedValue(undefined)) {
  vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
    user: { id: 'u-1', name: 'Ana Pereira Silva', role: 'Cliente', accessLevel: 'Comum' },
    accessToken: 'jwt-token',
    isLoading: false,
    login: vi.fn(),
    logout: logoutMock,
  });
  return logoutMock;
}

describe('ProfilePage', () => {
  it('loads and displays user profile details and missing CPF warning', async () => {
    mockAuthenticatedUser();
    const spy = vi.spyOn(userService, 'getMe').mockResolvedValue({
      id: 'u-1',
      name: 'Ana Pereira Silva',
      email: 'ana@example.com',
      phoneNumber: '11988887777',
      cpf: null,
      address: {
        logradouro: 'Av Paulista',
        numero: '1000',
        bairro: 'Bela Vista',
        cidade: 'São Paulo',
        estado: 'SP',
        cep: '01310100',
      },
    });

    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/carregando dados do perfil/i)).toBeInTheDocument();

    expect(await screen.findByText('Ana Pereira Silva')).toBeInTheDocument();
    expect(screen.getByText('ana@example.com')).toBeInTheDocument();
    expect(screen.getByText('11988887777')).toBeInTheDocument();
    expect(screen.getByText(/av paulista, 1000/i)).toBeInTheDocument();
    expect(screen.getByText(/não possui um cpf cadastrado/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /segurança/i })).toHaveAttribute(
      'href',
      '/perfil/seguranca',
    );

    spy.mockRestore();
  });

  it('hides missing CPF warning when CPF is present', async () => {
    mockAuthenticatedUser();
    const spy = vi.spyOn(userService, 'getMe').mockResolvedValue({
      id: 'u-2',
      name: 'Bruno Lima Santos',
      email: 'bruno@example.com',
      phoneNumber: null,
      cpf: '12345678909',
      address: null,
    });

    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Bruno Lima Santos')).toBeInTheDocument();
    expect(screen.getByText('12345678909')).toBeInTheDocument();
    expect(screen.queryByText(/não possui um cpf cadastrado/i)).not.toBeInTheDocument();

    spy.mockRestore();
  });

  it('updates profile and sends clearPhoneNumber without phoneNumber value when checked', async () => {
    mockAuthenticatedUser();
    const user = userEvent.setup();
    const getSpy = vi.spyOn(userService, 'getMe').mockResolvedValue({
      id: 'u-1',
      name: 'Ana Pereira Silva',
      email: 'ana@example.com',
      phoneNumber: '11988887777',
      cpf: '12345678909',
      address: null,
    });
    const updateSpy = vi.spyOn(userService, 'updateMe').mockResolvedValue({
      name: 'Ana Paula Pereira',
      email: 'ana@example.com',
      phoneNumber: null,
      cpf: '12345678909',
      logradouro: null,
      numero: null,
      bairro: null,
      cidade: null,
      estado: null,
      cep: null,
    });

    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>,
    );

    const nameInput = await screen.findByLabelText(/nome completo/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Ana Paula Pereira');
    await user.click(screen.getByLabelText(/remover telefone cadastrado/i));
    await user.click(screen.getByRole('button', { name: /salvar alterações/i }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith({
        name: 'Ana Paula Pereira',
        clearPhoneNumber: true,
        clearCpf: false,
        cpf: '12345678909',
        clearAddress: false,
      });
    });

    expect(await screen.findByText('Perfil atualizado com sucesso.')).toBeInTheDocument();
    expect(screen.getByText('Ana Paula Pereira')).toBeInTheDocument();

    getSpy.mockRestore();
    updateSpy.mockRestore();
  });

  it('displays API error when updateMe fails', async () => {
    mockAuthenticatedUser();
    const user = userEvent.setup();
    const getSpy = vi.spyOn(userService, 'getMe').mockResolvedValue({
      id: 'u-1',
      name: 'Ana Pereira Silva',
      email: 'ana@example.com',
      phoneNumber: null,
      cpf: null,
      address: null,
    });
    const updateSpy = vi
      .spyOn(userService, 'updateMe')
      .mockRejectedValue(new ApiError(409, ['CPF já cadastrado.']));

    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>,
    );

    await user.type(await screen.findByLabelText(/^cpf$/i), '12345678909');
    await user.click(screen.getByRole('button', { name: /salvar alterações/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('CPF já cadastrado.');

    getSpy.mockRestore();
    updateSpy.mockRestore();
  });

  it('opens deactivation modal, cancels, and deactivates account with logout and redirect', async () => {
    const logoutMock = mockAuthenticatedUser();
    const user = userEvent.setup();
    const getSpy = vi.spyOn(userService, 'getMe').mockResolvedValue({
      id: 'u-1',
      name: 'Ana Pereira Silva',
      email: 'ana@example.com',
      phoneNumber: null,
      cpf: '12345678909',
      address: null,
    });
    const deactivateSpy = vi.spyOn(userService, 'deactivateMe').mockResolvedValue(undefined);

    render(
      <MemoryRouter initialEntries={['/perfil']}>
        <Routes>
          <Route path="/perfil" element={<ProfilePage />} />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole('button', { name: /desativar minha conta/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /cancelar/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(deactivateSpy).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /desativar minha conta/i }));
    await user.click(screen.getByRole('button', { name: /confirmar desativação/i }));

    await waitFor(() => {
      expect(deactivateSpy).toHaveBeenCalledTimes(1);
      expect(logoutMock).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByText('Login Page')).toBeInTheDocument();

    getSpy.mockRestore();
    deactivateSpy.mockRestore();
  });
});
