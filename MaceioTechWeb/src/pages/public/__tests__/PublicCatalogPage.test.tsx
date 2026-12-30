import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { PublicCatalogPage } from '../PublicCatalogPage';

describe('PublicCatalogPage', () => {
  it('renders descriptive services for desktops and notebooks with image placeholders', () => {
    render(
      <MemoryRouter>
        <PublicCatalogPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /serviços para desktops e notebooks/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Manutenção Preventiva' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Manutenção Corretiva' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Troca de Peças e Upgrades' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Montagem de Desktops' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Diagnóstico Técnico' })).toBeInTheDocument();
    expect(screen.getAllByText(/espaço para imagem:/i)).toHaveLength(5);
    expect(screen.getAllByRole('link', { name: /solicitar atendimento/i })[0]).toHaveAttribute(
      'href',
      '/cadastro',
    );
  });
});
