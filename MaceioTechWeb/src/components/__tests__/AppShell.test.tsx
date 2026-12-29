import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../contexts/AuthContext';
import { AccessLevels, UserRoles } from '../../types/enums';
import { AppShell } from '../AppShell';

vi.mock('../../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('AppShell', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 'u-1',
        name: 'Carlos Cliente',
        role: UserRoles.Cliente,
        accessLevel: AccessLevels.Comum,
      },
      accessToken: 'token',
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
    });
  });

  it('toggles mobile navigation menu on click', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<div>Conteúdo</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.queryByRole('navigation', { name: /menu mobile/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /abrir menu/i }));
    expect(screen.getByRole('navigation', { name: /menu mobile/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /fechar menu/i }));
    expect(screen.queryByRole('navigation', { name: /menu mobile/i })).not.toBeInTheDocument();
  });
});
