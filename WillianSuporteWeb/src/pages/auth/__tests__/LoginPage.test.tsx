import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import * as AuthContextModule from '../../../contexts/AuthContext';
import { ApiError } from '../../../services/apiClient';
import { LoginPage } from '../LoginPage';

function renderLogin(loginMock = vi.fn()) {
  vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
    user: null,
    accessToken: null,
    isLoading: false,
    login: loginMock,
    logout: vi.fn(),
  });

  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<div>Dashboard Page</div>} />
      </Routes>
    </MemoryRouter>,
  );

  return loginMock;
}

describe('LoginPage', () => {
  it('validates required and format fields before submitting', async () => {
    const user = userEvent.setup();
    const loginMock = renderLogin();

    await user.click(screen.getByRole('button', { name: /entrar/i }));

    expect(await screen.findByText('Informe seu e-mail.')).toBeInTheDocument();
    expect(screen.getByText('Informe sua senha.')).toBeInTheDocument();
    expect(loginMock).not.toHaveBeenCalled();
  });

  it('submits credentials and redirects to dashboard on success', async () => {
    const user = userEvent.setup();
    const loginMock = renderLogin(vi.fn().mockResolvedValue(undefined));

    await user.type(screen.getByLabelText(/e-mail/i), 'cliente@example.com');
    await user.type(screen.getByLabelText(/senha/i), 'Senha1234!');
    await user.click(screen.getByRole('button', { name: /entrar/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith('cliente@example.com', 'Senha1234!');
    });
    expect(await screen.findByText('Dashboard Page')).toBeInTheDocument();
  });

  it('displays API error message when login fails', async () => {
    const user = userEvent.setup();
    renderLogin(vi.fn().mockRejectedValue(new ApiError(401, ['Usuário/Senha incorreta.'])));

    await user.type(screen.getByLabelText(/e-mail/i), 'cliente@example.com');
    await user.type(screen.getByLabelText(/senha/i), 'SenhaErrada1');
    await user.click(screen.getByRole('button', { name: /entrar/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Usuário/Senha incorreta.');
  });
});
