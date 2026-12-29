import { apiRequest } from './apiClient';

export interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export interface ContactResponse {
  message: string;
}

export const contactService = {
  send(payload: ContactPayload) {
    return apiRequest<ContactResponse>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuthRefresh: true,
    });
  },
};
