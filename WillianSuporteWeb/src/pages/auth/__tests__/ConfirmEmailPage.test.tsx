import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../services/apiClient';
import { authService } from '../../../services/authService';
import { ConfirmEmailPage } from '../ConfirmEmailPage';

describe('ConfirmEmailPage', () => {
  it('shows error when token query param is missing without calling API', () => {
    const spy = vi.spyOn(authService, 'confirmEmail');

    render(
      <MemoryRouter initialEntries={['/confirmar-email']}>
        <Routes>
          <Route path="/confirmar-email" element={<ConfirmEmailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Token de confirmação ausente ou inválido.');
    expect(screen.getByRole('link', { name: /reenviar confirmação/i })).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();

    spy.mockRestore();
  });

  it('calls confirmEmail once with token and renders success message', async () => {
    const spy = vi.spyOn(authService, 'confirmEmail').mockResolvedValue(undefined);

    render(
      <MemoryRouter initialEntries={['/confirmar-email?token=abc-123']}>
        <Routes>
          <Route path="/confirmar-email" element={<ConfirmEmailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith('abc-123');
    });

    expect(await screen.findByText(/e-mail foi confirmado com sucesso/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ir para o login/i })).toBeInTheDocument();

    spy.mockRestore();
  });

  it('displays API error when confirmation token is invalid or expired', async () => {
    const spy = vi
      .spyOn(authService, 'confirmEmail')
      .mockRejectedValue(new ApiError(422, ['O link expirou ou já foi utilizado.']));

    render(
      <MemoryRouter initialEntries={['/confirmar-email?token=expirado']}>
        <Routes>
          <Route path="/confirmar-email" element={<ConfirmEmailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'O link expirou ou já foi utilizado.',
    );

    spy.mockRestore();
  });
});
