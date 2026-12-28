import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../services/apiClient';
import { authService } from '../../../services/authService';
import { ProfileSecurityPage } from '../ProfileSecurityPage';

describe('ProfileSecurityPage - password change', () => {
  it('validates that new password differs from current and matches confirmation', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(authService, 'updatePasswordMe');

    render(
      <MemoryRouter>
        <ProfileSecurityPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/^senha atual$/i), 'SenhaAtual123');
    await user.type(screen.getByLabelText(/^nova senha$/i), 'SenhaAtual123');
    await user.type(screen.getByLabelText(/confirmar nova senha/i), 'OutraSenha123');
    await user.click(screen.getByRole('button', { name: /solicitar alteração de senha/i }));

    expect(
      await screen.findByText('A nova senha deve ser diferente da senha atual.'),
    ).toBeInTheDocument();
    expect(screen.getByText('A nova senha e a confirmação não coincidem.')).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();

    spy.mockRestore();
  });

  it('submits valid password update and shows confirmation notice', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(authService, 'updatePasswordMe').mockResolvedValue({
      message: 'Enviamos um link de confirmação para o e-mail cadastrado.',
    });

    render(
      <MemoryRouter>
        <ProfileSecurityPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/^senha atual$/i), 'SenhaAtual123');
    await user.type(screen.getByLabelText(/^nova senha$/i), 'NovaSenha123!');
    await user.type(screen.getByLabelText(/confirmar nova senha/i), 'NovaSenha123!');
    await user.click(screen.getByRole('button', { name: /solicitar alteração de senha/i }));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith({
        currentPassword: 'SenhaAtual123',
        newPassword: 'NovaSenha123!',
        confirmNewPassword: 'NovaSenha123!',
      });
    });

    expect(
      await screen.findByText('Enviamos um link de confirmação para o e-mail cadastrado.'),
    ).toBeInTheDocument();

    spy.mockRestore();
  });

  it('shows API error when current password is wrong (401)', async () => {
    const user = userEvent.setup();
    const spy = vi
      .spyOn(authService, 'updatePasswordMe')
      .mockRejectedValue(new ApiError(401, ['Senha incorreta.']));

    render(
      <MemoryRouter>
        <ProfileSecurityPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/^senha atual$/i), 'SenhaErrada1');
    await user.type(screen.getByLabelText(/^nova senha$/i), 'NovaSenha123!');
    await user.type(screen.getByLabelText(/confirmar nova senha/i), 'NovaSenha123!');
    await user.click(screen.getByRole('button', { name: /solicitar alteração de senha/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Senha incorreta.');

    spy.mockRestore();
  });
});
