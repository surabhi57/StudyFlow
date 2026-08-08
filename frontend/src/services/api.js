const API_BASE = '/api';

export async function apiFetch(endpoint, method = 'GET', data = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = { method, headers };
  if (data) {
    options.body = JSON.stringify(data);
  }

  const res = await fetch(`${API_BASE}${endpoint}`, options);
  const json = await res.json();

  if (!res.ok) {
    throw new Error(json.error || 'API Request Error');
  }

  return json;
}
