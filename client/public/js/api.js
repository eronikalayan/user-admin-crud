// HTTP client for the users API. The only file in the frontend that calls fetch().

const USERS_ENDPOINT = '/api/users';

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json' },
  });

  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

const usersApi = {
  list: () => request(USERS_ENDPOINT),
  create: (user) => request(USERS_ENDPOINT, { method: 'POST', body: JSON.stringify(user) }),
  update: (id, user) => request(`${USERS_ENDPOINT}/${id}`, { method: 'PUT', body: JSON.stringify(user) }),
  remove: (id) => request(`${USERS_ENDPOINT}/${id}`, { method: 'DELETE' }),
};
