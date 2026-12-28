import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { authService } from '../../../services/authService';
import { ForgotPasswordPage } from '../ForgotPasswordPage';

describe('ForgotPasswordPage', () => {
  it('validates invalid email format before calling API', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(authService, 'forgotPassword');

    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/e-mail/i), 'email-invalido');
    await user.click(screen.getByRole('button', { name: /enviar link de recuperação/i }));

    expect(await screen.findByText('Informe um e-mail válido.')).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();

    spy.mockRestore();
  });

  it('calls forgotPassword and renders neutral message', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(authService, 'forgotPassword').mockResolvedValue({
      message: 'Se o e-mail estiver cadastrado, você receberá um link de redefinição em breve.',
    });

    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/e-mail/i), 'cliente@example.com');
    await user.click(screen.getByRole('button', { name: /enviar link de recuperação/i }));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith('cliente@example.com');
    });

    expect(
      await screen.findByText(/se o e-mail estiver cadastrado, você receberá um link/i),
    ).toBeInTheDocument();

    spy.mockRestore();
  });
});
