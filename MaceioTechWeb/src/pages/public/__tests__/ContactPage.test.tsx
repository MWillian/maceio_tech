import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { contactService } from '../../../services/contactService';
import { ContactPage } from '../ContactPage';

vi.mock('../../../services/contactService', () => ({
  contactService: {
    send: vi.fn(),
  },
}));

describe('ContactPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates fields and submits contact message', async () => {
    const user = userEvent.setup();
    vi.mocked(contactService.send).mockResolvedValueOnce({
      message: 'Mensagem enviada com sucesso.',
    });

    render(
      <MemoryRouter>
        <ContactPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Matheus Willian do Nascimento Oliveira/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /enviar mensagem/i }));
    expect(await screen.findByText(/informe seu nome/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/nome completo/i), 'Maria Souza');
    await user.type(screen.getByLabelText(/e-mail/i), 'maria@example.com');
    await user.type(screen.getByLabelText(/telefone/i), '(82) 99999-1111');
    await user.type(screen.getByLabelText(/assunto/i), 'Notebook lento');
    await user.type(
      screen.getByLabelText(/mensagem/i),
      'Gostaria de saber o prazo para troca de SSD.',
    );

    await user.click(screen.getByRole('button', { name: /enviar mensagem/i }));

    await waitFor(() => {
      expect(contactService.send).toHaveBeenCalledWith({
        name: 'Maria Souza',
        email: 'maria@example.com',
        phone: '(82) 99999-1111',
        subject: 'Notebook lento',
        message: 'Gostaria de saber o prazo para troca de SSD.',
      });
    });

    expect(await screen.findByRole('status')).toHaveTextContent('Mensagem enviada com sucesso.');
  });
});
