import { ApiError, apiRequest } from './apiClient';

export interface RegisterUserRequest {
  name: string;
  email: string;
  password: string;
  phoneNumber?: string;
  cpf?: string;
  logradouro?: string;
  numero?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
  cep?: string;
}

export interface RegisterUserResponse {
  name: string;
  email: string;
  emailConfirmationRequired: boolean;
}

export interface MessageResponse {
  message: string;
}

export interface UpdatePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface UpdateEmailRequest {
  newEmail: string;
  currentPassword: string;
}

export function extractErrorMessages(error: unknown): string[] {
  if (error instanceof ApiError) {
    return error.messages;
  }
  if (error instanceof Error && error.message) {
    return [error.message];
  }
  return ['Ocorreu um erro inesperado. Tente novamente.'];
}

export const authService = {
  registerUser(payload: RegisterUserRequest) {
    return apiRequest<RegisterUserResponse>('/api/user', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuthRefresh: true,
    });
  },

  confirmEmail(token: string) {
    return apiRequest<void>('/api/auth/confirm-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
      skipAuthRefresh: true,
    });
  },

  resendEmailConfirmation(email: string) {
    return apiRequest<MessageResponse>('/api/auth/resend-confirmation', {
      method: 'POST',
      body: JSON.stringify({ email }),
      skipAuthRefresh: true,
    });
  },

  forgotPassword(email: string) {
    return apiRequest<MessageResponse>('/api/auth/forgot-password', {
      method: 'PUT',
      body: JSON.stringify({ email }),
      skipAuthRefresh: true,
    });
  },

  resetPassword(token: string, newPassword: string) {
    return apiRequest<MessageResponse>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
      skipAuthRefresh: true,
    });
  },

  confirmEmailChange(token: string) {
    return apiRequest<void>('/api/auth/confirm-email-change', {
      method: 'POST',
      body: JSON.stringify({ token }),
      skipAuthRefresh: true,
    });
  },

  confirmPasswordChange(token: string) {
    return apiRequest<void>('/api/auth/confirm-password-change', {
      method: 'POST',
      body: JSON.stringify({ token }),
      skipAuthRefresh: true,
    });
  },

  updatePasswordMe(payload: UpdatePasswordRequest) {
    return apiRequest<MessageResponse>('/api/auth/update-password/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  updateEmailMe(payload: UpdateEmailRequest) {
    return apiRequest<MessageResponse>('/api/auth/update-email/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
};
