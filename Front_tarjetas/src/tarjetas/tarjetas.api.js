import { apiRequest } from '../lib/apiClient';

export function fetchTarjetas({ page = 1, limit = 100 } = {}) {
  const queryParams = new URLSearchParams({
    limit: String(limit),
    page: String(page),
  });

  return apiRequest(`/tarjetas?${queryParams.toString()}`);
}

export function createTarjeta(tarjetaData) {
  return apiRequest('/tarjetas', {
    method: 'POST',
    body: tarjetaData,
  });
}

export function fetchTarjetaById(tarjetaId) {
  return apiRequest(`/tarjetas/${tarjetaId}`);
}
