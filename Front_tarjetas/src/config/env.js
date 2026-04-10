const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

export function getApiBaseUrl() {
  if (!apiBaseUrl) {
    throw new Error('Missing VITE_API_BASE_URL environment variable.');
  }

  return apiBaseUrl.replace(/\/+$/, '');
}
