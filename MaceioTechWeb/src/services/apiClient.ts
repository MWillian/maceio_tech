import type { ResponseError } from '../types/api';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export class ApiError extends Error {
  status: number;
  messages: string[];

  constructor(status: number, messages: string[]) {
    super(messages[0] ?? `Erro HTTP ${status}`);
    this.status = status;
    this.messages = messages;
  }
}

let getAccessToken: () => string | null = () => null;
let refreshAccessToken: () => Promise<string | null> = async () => null;

export function configureApiAuth(
  tokenGetter: () => string | null,
  tokenRefresher: () => Promise<string | null>,
) {
  getAccessToken = tokenGetter;
  refreshAccessToken = tokenRefresher;
}

async function fetchWithAuth(
  path: string,
  options: RequestInit & { skipAuthRefresh?: boolean } = {},
): Promise<Response> {
  const { skipAuthRefresh, headers, ...rest } = options;

  const execute = async (token: string | null) => {
    const requestHeaders = new Headers(headers);
    if (!requestHeaders.has('Content-Type') && rest.body && !(rest.body instanceof FormData)) {
      requestHeaders.set('Content-Type', 'application/json');
    }
    if (token) {
      requestHeaders.set('Authorization', `Bearer ${token}`);
    }

    return fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: requestHeaders,
      credentials: 'include',
    });
  };

  let response = await execute(getAccessToken());

  if (response.status === 401 && !skipAuthRefresh) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      response = await execute(newToken);
    }
  }

  if (!response.ok) {
    let messages = [`Erro na requisição (${response.status}).`];
    try {
      const errorBody = (await response.json()) as Partial<ResponseError> & { message?: string };
      if (Array.isArray(errorBody.errorsMessages) && errorBody.errorsMessages.length > 0) {
        messages = errorBody.errorsMessages;
      } else if (errorBody.message) {
        messages = [errorBody.message];
      }
    } catch {
      // keep default error message when response body is not JSON
    }
    throw new ApiError(response.status, messages);
  }

  return response;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipAuthRefresh?: boolean } = {},
): Promise<T> {
  const response = await fetchWithAuth(path, options);

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function apiRequestBlob(
  path: string,
  options: RequestInit & { skipAuthRefresh?: boolean } = {},
): Promise<Blob> {
  const response = await fetchWithAuth(path, options);
  return response.blob();
}
