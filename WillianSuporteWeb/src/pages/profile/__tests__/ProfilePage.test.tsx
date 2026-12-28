import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../services/apiClient';
import { userService } from '../../../services/userService';
import { ProfilePage } from '../ProfilePage';

describe('ProfilePage - view and CPF alert', () => {
  it('loads and displays user profile details and missing CPF warning', async () => {
    const spy = vi.spyOn(userService, 'getMe').mockResolvedValue({
      id: 'u-1',
      name: 'Ana Pereira',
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

    expect(await screen.findByText('Ana Pereira')).toBeInTheDocument();
    expect(screen.getByText('ana@example.com')).toBeInTheDocument();
    expect(screen.getByText('11988887777')).toBeInTheDocument();
    expect(screen.getByText(/av paulista, 1000/i)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/não possui um cpf cadastrado/i);
    expect(screen.getByRole('link', { name: /segurança/i })).toHaveAttribute(
      'href',
      '/perfil/seguranca',
    );

    spy.mockRestore();
  });

  it('hides missing CPF warning when CPF is present', async () => {
    const spy = vi.spyOn(userService, 'getMe').mockResolvedValue({
      id: 'u-2',
      name: 'Bruno Lima',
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

    expect(await screen.findByText('Bruno Lima')).toBeInTheDocument();
    expect(screen.getByText('12345678909')).toBeInTheDocument();
    expect(screen.queryByText(/não possui um cpf cadastrado/i)).not.toBeInTheDocument();

    spy.mockRestore();
  });

  it('shows API error alert when getMe fails', async () => {
    const spy = vi
      .spyOn(userService, 'getMe')
      .mockRejectedValue(new ApiError(404, ['Usuário não encontrado.']));

    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Usuário não encontrado.');
    });

    spy.mockRestore();
  });
});
