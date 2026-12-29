import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../services/apiClient';
import { authService } from '../../../services/authService';
import { ResendConfirmationPage } from '../ResendConfirmationPage';

describe('ResendConfirmationPage', () => {
  it('submits valid email and displays neutral confirmation message', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(authService, 'resendEmailConfirmation').mockResolvedValue({
      message: 'Se houver uma conta pendente para esse e-mail, enviaremos um novo link de confirmação.',
    });

    render(
      <MemoryRouter>
        <ResendConfirmationPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/e-mail/i), 'pendente@example.com');
    await user.click(screen.getByRole('button', { name: /reenviar link/i }));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith('pendente@example.com');
    });

    expect(
      await screen.findByText(/se houver uma conta pendente para esse e-mail/i),
    ).toBeInTheDocument();

    spy.mockRestore();
  });

  it('displays rate limit error message (429)', async () => {
    const user = userEvent.setup();
    const spy = vi
      .spyOn(authService, 'resendEmailConfirmation')
      .mockRejectedValue(
        new ApiError(429, ['Você atingiu o limite de requisições permitidas. Tente novamente mais tarde.']),
      );

    render(
      <MemoryRouter>
        <ResendConfirmationPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/e-mail/i), 'pendente@example.com');
    await user.click(screen.getByRole('button', { name: /reenviar link/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/limite de requisições/i);

    spy.mockRestore();
  });
});
