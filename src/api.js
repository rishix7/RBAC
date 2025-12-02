const API_BASE = 'http://localhost:5000/api';

export function getAccessToken() {
  return localStorage.getItem('accessToken');
}

export function getRefreshToken() {
  return localStorage.getItem('refreshToken');
}

export function setTokens({ accessToken, refreshToken }) {
  if (accessToken) localStorage.setItem('accessToken', accessToken);
  if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
}

export function clearTokens() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
}

// Internal helper to refresh access token
async function refreshAccessToken() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new Error('No refresh token');

  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || 'Failed to refresh token');
  }

  setTokens({ accessToken: data.accessToken });
  return data.accessToken;
}

// apiFetch with auto-refresh on "Token expired"
export async function apiFetch(path, options = {}) {
  let accessToken = getAccessToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const makeRequest = async () => {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const msg = data.message || 'Request failed';
      const error = new Error(msg);
      error.status = res.status;
      throw error;
    }

    return data;
  };

  try {
    return await makeRequest();
  } catch (err) {
    // If token expired, try refresh once
    if (err.status === 401 && err.message === 'Token expired') {
      try {
        const newAccess = await refreshAccessToken();
        headers['Authorization'] = `Bearer ${newAccess}`;
        return await makeRequest(); // retry once
      } catch (refreshErr) {
        clearTokens();
        throw refreshErr;
      }
    }

    throw err;
  }
}
