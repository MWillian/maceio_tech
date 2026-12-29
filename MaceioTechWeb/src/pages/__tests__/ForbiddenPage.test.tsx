import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ForbiddenPage } from '../ForbiddenPage';

describe('ForbiddenPage', () => {
  it('renders 403 message and link back to home', () => {
    render(
      <MemoryRouter>
        <ForbiddenPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/erro 403/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /acesso negado/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /voltar para o início/i })).toHaveAttribute('href', '/');
  });
});
