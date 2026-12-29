import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../services/apiClient';
import { authService } from '../../../services/authService';
import { ConfirmPasswordChangePage } from '../ConfirmPasswordChangePage';

describe('ConfirmPasswordChangePage', () => {
  it('calls confirmPasswordChange with token and displays session revocation info', async () => {
    const spy = vi.spyOn(authService, 'confirmPasswordChange').mockResolvedValue(undefined);

    render(
      <MemoryRouter initialEntries={['/confirmar-alteracao-senha?token=tok-pwd']}>
        <Routes>
          <Route path="/confirmar-alteracao-senha" element={<ConfirmPasswordChangePage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith('tok-pwd');
    });

    expect(
      await screen.findByText(/sessões anteriores foram encerradas/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /entrar novamente/i })).toBeInTheDocument();

    spy.mockRestore();
  });

  it('displays API error when password change token is expired', async () => {
    const spy = vi
      .spyOn(authService, 'confirmPasswordChange')
      .mockRejectedValue(new ApiError(422, ['O link expirou ou já foi utilizado.']));

    render(
      <MemoryRouter initialEntries={['/confirmar-alteracao-senha?token=tok-exp']}>
        <Routes>
          <Route path="/confirmar-alteracao-senha" element={<ConfirmPasswordChangePage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'O link expirou ou já foi utilizado.',
    );

    spy.mockRestore();
  });
});
