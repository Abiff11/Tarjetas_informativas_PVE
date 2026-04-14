import { apiRequest } from '../lib/apiClient';

export function fetchTarjetas({ page = 1, limit = 100, search } = {}) {
  const queryParams = new URLSearchParams({
    limit: String(limit),
    page: String(page),
  });

  if (search?.trim()) {
    queryParams.set("search", search.trim());
  }

  return apiRequest(`/tarjetas?${queryParams.toString()}`);
}

export function createTarjeta(tarjetaData) {
  return apiRequest('/tarjetas', {
    method: 'POST',
    body: tarjetaData,
  });
}

export function reverseGeocodeTarjetaLocation(lat, lng, { signal } = {}) {
  const queryParams = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
  });

  return apiRequest(`/tarjetas/geocoding/reverse?${queryParams.toString()}`, {
    signal,
  });
}

export function fetchTarjetaById(tarjetaId) {
  return apiRequest(`/tarjetas/${tarjetaId}`);
}
