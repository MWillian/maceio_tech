import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { authService } from '../../../services/authService';
import { ResetPasswordPage } from '../ResetPasswordPage';

describe('ResetPasswordPage', () => {
  it('renders invalid link alert when token query param is missing', () => {
    render(
      <MemoryRouter initialEntries={['/resetar-senha']}>
        <Routes>
          <Route path="/resetar-senha" element={<ResetPasswordPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Link de redefinição inválido ou token ausente.',
    );
    expect(screen.getByRole('link', { name: /solicitar novo link/i })).toBeInTheDocument();
  });

  it('validates password confirmation match before calling API', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(authService, 'resetPassword');

    render(
      <MemoryRouter initialEntries={['/resetar-senha?token=tok-reset']}>
        <Routes>
          <Route path="/resetar-senha" element={<ResetPasswordPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/^nova senha$/i), 'NovaSenha123!');
    await user.type(screen.getByLabelText(/confirmar nova senha/i), 'Diferente123!');
    await user.click(screen.getByRole('button', { name: /redefinir senha/i }));

    expect(await screen.findByText('As senhas não coincidem.')).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();

    spy.mockRestore();
  });

  it('submits token and new password and displays success feedback', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(authService, 'resetPassword').mockResolvedValue({
      message: 'Sua senha foi redefinida com sucesso! Você já pode fazer login.',
    });

    render(
      <MemoryRouter initialEntries={['/resetar-senha?token=tok-reset']}>
        <Routes>
          <Route path="/resetar-senha" element={<ResetPasswordPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/^nova senha$/i), 'NovaSenha123!');
    await user.type(screen.getByLabelText(/confirmar nova senha/i), 'NovaSenha123!');
    await user.click(screen.getByRole('button', { name: /redefinir senha/i }));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith('tok-reset', 'NovaSenha123!');
    });

    expect(await screen.findByText(/sua senha foi redefinida com sucesso/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ir para o login/i })).toBeInTheDocument();

    spy.mockRestore();
  });
});
