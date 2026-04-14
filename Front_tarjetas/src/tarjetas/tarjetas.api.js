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

export function updateTarjeta(tarjetaId, tarjetaData) {
  return apiRequest(`/tarjetas/${tarjetaId}`, {
    method: 'PATCH',
    body: tarjetaData,
  });
}

export function fetchTarjetasKpiSummary(filters = {}) {
  const queryParams = new URLSearchParams();

  if (filters.fechaDesde?.trim()) {
    queryParams.set('fechaDesde', filters.fechaDesde.trim());
  }

  if (filters.fechaHasta?.trim()) {
    queryParams.set('fechaHasta', filters.fechaHasta.trim());
  }

  if (filters.sector?.trim()) {
    queryParams.set('sector', filters.sector.trim());
  }

  if (filters.tipoAccidente?.trim()) {
    queryParams.set('tipoAccidente', filters.tipoAccidente.trim());
  }

  const queryString = queryParams.toString();
  const endpoint = queryString
    ? `/tarjetas/kpis/summary?${queryString}`
    : '/tarjetas/kpis/summary';

  return apiRequest(endpoint);
}

