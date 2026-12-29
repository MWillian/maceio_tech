import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../apiClient';
import * as apiClient from '../apiClient';
import { authService, extractErrorMessages } from '../authService';

describe('authService', () => {
  it('calls expected endpoints and methods for auth flows', async () => {
    const spy = vi.spyOn(apiClient, 'apiRequest').mockResolvedValue({});

    await authService.registerUser({
      name: 'Usuario Teste',
      email: 'teste@example.com',
      password: 'Password123!',
    });
    expect(spy).toHaveBeenCalledWith('/api/user', expect.objectContaining({ method: 'POST' }));

    await authService.confirmEmail('tok-1');
    expect(spy).toHaveBeenCalledWith(
      '/api/auth/confirm-email',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ token: 'tok-1' }) }),
    );

    await authService.resendEmailConfirmation('teste@example.com');
    expect(spy).toHaveBeenCalledWith(
      '/api/auth/resend-confirmation',
      expect.objectContaining({ method: 'POST' }),
    );

    await authService.forgotPassword('teste@example.com');
    expect(spy).toHaveBeenCalledWith(
      '/api/auth/forgot-password',
      expect.objectContaining({ method: 'PUT' }),
    );

    await authService.resetPassword('tok-2', 'NovaSenha123!');
    expect(spy).toHaveBeenCalledWith(
      '/api/auth/reset-password',
      expect.objectContaining({ method: 'POST' }),
    );

    await authService.confirmEmailChange('tok-3');
    expect(spy).toHaveBeenCalledWith(
      '/api/auth/confirm-email-change',
      expect.objectContaining({ method: 'POST' }),
    );

    await authService.confirmPasswordChange('tok-4');
    expect(spy).toHaveBeenCalledWith(
      '/api/auth/confirm-password-change',
      expect.objectContaining({ method: 'POST' }),
    );

    await authService.updatePasswordMe({
      currentPassword: 'Password123!',
      newPassword: 'NewPassword123!',
      confirmNewPassword: 'NewPassword123!',
    });
    expect(spy).toHaveBeenCalledWith(
      '/api/auth/update-password/me',
      expect.objectContaining({ method: 'PUT' }),
    );

    await authService.updateEmailMe({
      newEmail: 'novo@example.com',
      currentPassword: 'Password123!',
    });
    expect(spy).toHaveBeenCalledWith(
      '/api/auth/update-email/me',
      expect.objectContaining({ method: 'PUT' }),
    );

    spy.mockRestore();
  });

  it('extracts error messages from ApiError', () => {
    const err = new ApiError(400, ['Erro 1', 'Erro 2']);
    expect(extractErrorMessages(err)).toEqual(['Erro 1', 'Erro 2']);
  });
});
