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

describe('ProfileSecurityPage - email change', () => {
  it('validates email format and required current password before submitting', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(authService, 'updateEmailMe');

    render(
      <MemoryRouter>
        <ProfileSecurityPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/novo e-mail/i), 'invalido');
    await user.click(screen.getByRole('button', { name: /solicitar alteração de e-mail/i }));

    expect(await screen.findByText('Informe um e-mail válido.')).toBeInTheDocument();
    expect(screen.getByText('Informe sua senha atual.')).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();

    spy.mockRestore();
  });

  it('submits valid email change request and displays confirmation message', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(authService, 'updateEmailMe').mockResolvedValue({
      message: 'Enviamos um link de confirmação para o novo e-mail.',
    });

    render(
      <MemoryRouter>
        <ProfileSecurityPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/novo e-mail/i), 'novo@example.com');
    await user.type(screen.getByLabelText(/senha atual para confirmação/i), 'SenhaAtual123');
    await user.click(screen.getByRole('button', { name: /solicitar alteração de e-mail/i }));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith({
        newEmail: 'novo@example.com',
        currentPassword: 'SenhaAtual123',
      });
    });

    expect(
      await screen.findByText('Enviamos um link de confirmação para o novo e-mail.'),
    ).toBeInTheDocument();

    spy.mockRestore();
  });

  it('displays conflict error (409) when new email is already registered', async () => {
    const user = userEvent.setup();
    const spy = vi
      .spyOn(authService, 'updateEmailMe')
      .mockRejectedValue(new ApiError(409, ['Email já cadastrado.']));

    render(
      <MemoryRouter>
        <ProfileSecurityPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/novo e-mail/i), 'usado@example.com');
    await user.type(screen.getByLabelText(/senha atual para confirmação/i), 'SenhaAtual123');
    await user.click(screen.getByRole('button', { name: /solicitar alteração de e-mail/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email já cadastrado.');

    spy.mockRestore();
  });
});
