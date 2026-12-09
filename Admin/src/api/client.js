const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.message) message = data.message;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  if (res.status === 204) return null;
  return res.json();
}

function createResourceApi(basePath) {
  return {
    list: () => request(basePath),
    create: (payload) =>
      request(basePath, { method: 'POST', body: JSON.stringify(payload) }),
    update: (id, payload) =>
      request(`${basePath}/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id) => request(`${basePath}/${id}`, { method: 'DELETE' }),
    bulkRemove: (ids) =>
      request(basePath, { method: 'DELETE', body: JSON.stringify({ ids }) }),
  };
}

export const api = {
  auth: {
    login: (payload) =>
      request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
    signup: (payload) =>
      request('/api/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  },
  assets: createResourceApi('/api/assets'),
  assetGroups: {
    list: () => request('/api/asset-groups'),
    create: (payload) =>
      request('/api/asset-groups', { method: 'POST', body: JSON.stringify(payload) }),
  },
  brands: createResourceApi('/api/brands'),
  buildings: createResourceApi('/api/buildings'),
  categories: createResourceApi('/api/categories'),
  classrooms: createResourceApi('/api/classrooms'),
  reports: createResourceApi('/api/reports'),
  messages: {
    listThreads: ({ status = 'all', search = '' } = {}) => {
      const params = new URLSearchParams();
      if (status && status !== 'all') params.set('status', status);
      if (search && search.trim()) params.set('search', search.trim());
      const query = params.toString();
      return request(`/api/prof-messages/threads${query ? `?${query}` : ''}`);
    },
    getThread: (id) => request(`/api/prof-messages/threads/${encodeURIComponent(id)}`),
    replyThread: (id, payload) =>
      request(`/api/prof-messages/threads/${encodeURIComponent(id)}/reply`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    claimThread: (id, claimedBy) =>
      request(`/api/prof-messages/threads/${encodeURIComponent(id)}/claim`, {
        method: 'PATCH',
        body: JSON.stringify({ claimedBy }),
      }),
    updateThreadStatus: (id, status) =>
      request(`/api/prof-messages/threads/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    markThreadRead: (id) =>
      request(`/api/prof-messages/threads/${encodeURIComponent(id)}/read`, {
        method: 'PATCH',
        body: JSON.stringify({ viewer: 'admin' }),
      }),
    unreadCount: () => request('/api/prof-messages/unread-count'),
    subscribeStream: (onUpdate) => {
      if (typeof EventSource === 'undefined') {
        return () => {};
      }
      const source = new EventSource(`${API_BASE}/api/prof-messages/stream?role=admin`);
      source.addEventListener('messages_updated', (event) => {
        try {
          onUpdate?.(JSON.parse(event.data));
        } catch {
          onUpdate?.({});
        }
      });
      return () => source.close();
    },
  },
  users: {
    list: () => request('/api/users'),
    create: (payload) =>
      request('/api/users', { method: 'POST', body: JSON.stringify(payload) }),
    remove: (id) => request(`/api/users/${id}`, { method: 'DELETE' }),
    createRegistrationToken: (role) =>
      request('/api/users/registration-tokens', {
        method: 'POST',
        body: JSON.stringify({ role }),
      }),
    validateRegistrationToken: (token, role) =>
      request(
        `/api/users/registration-tokens/${encodeURIComponent(token)}?role=${encodeURIComponent(role)}`,
      ),
    registerWithToken: (payload) =>
      request('/api/users/register', { method: 'POST', body: JSON.stringify(payload) }),
  },
};
