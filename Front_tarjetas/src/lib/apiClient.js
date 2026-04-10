import { getApiBaseUrl } from '../config/env';

let authToken = null;
let unauthorizedHandler = null;

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export function setAuthToken(token) {
  authToken = token ?? null;
}

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

function buildRequestUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalizedPath}`;
}

function extractErrorMessage(data) {
  if (!data) {
    return null;
  }

  if (typeof data === 'string') {
    return data;
  }

  if (typeof data.message === 'string') {
    return data.message;
  }

  if (Array.isArray(data.message)) {
    return data.message.join(' ');
  }

  return null;
}

async function parseResponse(response) {
  const rawResponse = await response.text();

  if (!rawResponse) {
    return null;
  }

  try {
    return JSON.parse(rawResponse);
  } catch (error) {
    return rawResponse;
  }
}

export async function apiRequest(
  path,
  {
    method = 'GET',
    body,
    headers = {},
    requiresAuth = true,
    signal,
  } = {},
) {
  const requestHeaders = new Headers(headers);

  if (body !== undefined && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  if (requiresAuth && authToken) {
    requestHeaders.set('Authorization', `Bearer ${authToken}`);
  }

  const response = await fetch(buildRequestUrl(path), {
    body: body !== undefined ? JSON.stringify(body) : undefined,
    headers: requestHeaders,
    method,
    signal,
  });

  const data = await parseResponse(response);

  if (response.status === 401 && requiresAuth) {
    unauthorizedHandler?.();

    throw new ApiError(
      extractErrorMessage(data) ?? 'La sesion ya no es valida.',
      response.status,
      data,
    );
  }

  if (!response.ok) {
    throw new ApiError(
      extractErrorMessage(data) ??
        `La solicitud fallo con status ${response.status}.`,
      response.status,
      data,
    );
  }

  return data;
}
