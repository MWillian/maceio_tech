import { StrictMode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../services/apiClient';
import { authService } from '../../../services/authService';
import { ConfirmEmailChangePage } from '../ConfirmEmailChangePage';

describe('ConfirmEmailChangePage', () => {
  it('calls confirmEmailChange with token and displays success', async () => {
    const spy = vi.spyOn(authService, 'confirmEmailChange').mockResolvedValue(undefined);

    render(
      <StrictMode>
        <MemoryRouter initialEntries={['/confirmar-alteracao-email?token=tok-email']}>
          <Routes>
            <Route path="/confirmar-alteracao-email" element={<ConfirmEmailChangePage />} />
          </Routes>
        </MemoryRouter>
      </StrictMode>,
    );

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith('tok-email');
    });

    expect(await screen.findByText(/novo e-mail foi confirmado com sucesso/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ir para meu perfil/i })).toBeInTheDocument();

    spy.mockRestore();
  });

  it('displays conflict or validation error from API', async () => {
    const spy = vi
      .spyOn(authService, 'confirmEmailChange')
      .mockRejectedValue(new ApiError(409, ['Email já cadastrado.']));

    render(
      <MemoryRouter initialEntries={['/confirmar-alteracao-email?token=tok-conflict']}>
        <Routes>
          <Route path="/confirmar-alteracao-email" element={<ConfirmEmailChangePage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('Email já cadastrado.');

    spy.mockRestore();
  });
});
