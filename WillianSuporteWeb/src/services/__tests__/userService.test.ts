import { describe, expect, it, vi } from 'vitest';
import * as apiClient from '../apiClient';
import { profileFromUpdateResponse, userService } from '../userService';

describe('userService', () => {
  it('getMe normalizes PhoneNumber and Cpf value objects from API', async () => {
    const spy = vi.spyOn(apiClient, 'apiRequest').mockResolvedValue({
      id: 'user-1',
      name: 'Carlos Silva',
      email: 'carlos@example.com',
      phoneNumber: { number: '11999998888' },
      cpf: { number: '12345678909' },
      address: {
        logradouro: 'Rua A',
        numero: '10',
        bairro: 'Centro',
        cidade: 'São Paulo',
        estado: 'SP',
        cep: '01001000',
      },
    });

    const profile = await userService.getMe();

    expect(spy).toHaveBeenCalledWith('/api/user/me', { method: 'GET' });
    expect(profile).toEqual({
      id: 'user-1',
      name: 'Carlos Silva',
      email: 'carlos@example.com',
      phoneNumber: '11999998888',
      cpf: '12345678909',
      isActive: true,
      address: {
        logradouro: 'Rua A',
        numero: '10',
        bairro: 'Centro',
        cidade: 'São Paulo',
        estado: 'SP',
        cep: '01001000',
      },
    });

    spy.mockRestore();
  });

  it('updateMe and deactivateMe call expected endpoints', async () => {
    const spy = vi.spyOn(apiClient, 'apiRequest').mockResolvedValue({});

    await userService.updateMe({ name: 'Carlos Atualizado', clearCpf: true });
    expect(spy).toHaveBeenCalledWith('/api/user/me', {
      method: 'PUT',
      body: JSON.stringify({ name: 'Carlos Atualizado', clearCpf: true }),
    });

    await userService.deactivateMe();
    expect(spy).toHaveBeenCalledWith('/api/user/me', { method: 'DELETE' });

    spy.mockRestore();
  });

  it('profileFromUpdateResponse maps flat update response back to UserProfile', () => {
    const profile = profileFromUpdateResponse('user-1', {
      name: 'Carlos',
      email: 'carlos@example.com',
      phoneNumber: null,
      cpf: '12345678909',
      logradouro: null,
      numero: null,
      bairro: null,
      cidade: null,
      estado: null,
      cep: null,
    });

    expect(profile).toEqual({
      id: 'user-1',
      name: 'Carlos',
      email: 'carlos@example.com',
      phoneNumber: null,
      cpf: '12345678909',
      address: null,
    });
  });
});
