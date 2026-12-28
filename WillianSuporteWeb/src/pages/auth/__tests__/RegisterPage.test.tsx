import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { authService } from '../../../services/authService';
import { RegisterPage } from '../RegisterPage';

describe('RegisterPage', () => {
  it('validates all-or-nothing address fields before calling API', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(authService, 'registerUser');

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/nome completo/i), 'Maria da Silva');
    await user.type(screen.getByLabelText(/e-mail/i), 'maria@example.com');
    await user.type(screen.getByLabelText(/senha/i), 'Senha1234!');
    await user.type(screen.getByLabelText(/logradouro/i), 'Rua das Flores');
    await user.click(screen.getByRole('button', { name: /criar conta/i }));

    expect(
      await screen.findByText('Informe todos os campos do endereço ou deixe todos vazios.'),
    ).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();

    spy.mockRestore();
  });

  it('submits valid registration and displays immediate login instructions', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(authService, 'registerUser').mockResolvedValue({
      name: 'Maria da Silva',
      email: 'maria@example.com',
      emailConfirmationRequired: false,
    });

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/nome completo/i), 'Maria da Silva');
    await user.type(screen.getByLabelText(/e-mail/i), 'maria@example.com');
    await user.type(screen.getByLabelText(/senha/i), 'Senha1234!');
    await user.click(screen.getByRole('button', { name: /criar conta/i }));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith({
        name: 'Maria da Silva',
        email: 'maria@example.com',
        password: 'Senha1234!',
      });
    });

    expect(await screen.findByText(/cadastro realizado/i)).toBeInTheDocument();
    expect(screen.getByText('maria@example.com')).toBeInTheDocument();
    expect(screen.getByText(/você já pode fazer login no sistema/i)).toBeInTheDocument();

    spy.mockRestore();
  });
});
