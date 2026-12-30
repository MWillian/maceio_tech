import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { PublicHomePage } from '../PublicHomePage';

describe('PublicHomePage', () => {
  it('renders landing sections, experiences, education, and desktop/notebook focus', () => {
    render(
      <MemoryRouter>
        <PublicHomePage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/atendimentos em maceió-al/i)).toBeInTheDocument();
    expect(screen.getByText(/Matheus Willian do Nascimento Oliveira/i)).toBeInTheDocument();
    expect(screen.getByText(/Operador Helpdesk/i)).toBeInTheDocument();
    expect(screen.getByText(/Instituto da Visão/i)).toBeInTheDocument();
    expect(screen.getByText(/Secretaria de Segurança Pública do Estado de Alagoas/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /como funciona/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /equipamentos atendidos/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Desktops' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Notebooks' })).toBeInTheDocument();
  });
});
