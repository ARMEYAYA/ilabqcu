const TOKEN_STORAGE_KEY = 'qcu-auth-token';
const TERMINAL_OVERRIDE_KEY = 'qcu-terminal-override';
const PROF_USER_STORAGE_KEY = 'qcu-prof-user';

export function getStoredProfUser() {
  try {
    const raw = sessionStorage.getItem(PROF_USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function setStoredProfUser(user) {
  try {
    if (user) {
      sessionStorage.setItem(PROF_USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      sessionStorage.removeItem(PROF_USER_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function getStoredToken() {
  return sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
}

export function setStoredToken(token) {
  if (token) {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function getTerminalOverride() {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('terminal') || params.get('pc');
  if (fromUrl && /^TCP-\d{1,3}$/i.test(fromUrl.trim())) {
    const normalized = `TCP-${fromUrl.trim().split('-')[1].padStart(2, '0')}`;
    sessionStorage.setItem(TERMINAL_OVERRIDE_KEY, normalized);
    return normalized;
  }
  return sessionStorage.getItem(TERMINAL_OVERRIDE_KEY) || '';
}

async function apiRequest(url, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.message || data.error || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }
  return data;
}

export function profLogin({ username, password }) {
  return apiRequest('/api/auth/prof-login', {
    method: 'POST',
    body: { username, password },
  });
}

export function fetchProfThreads(username) {
  return apiRequest(`/api/prof-messages/threads?username=${encodeURIComponent(username)}`);
}

export function createProfThread(payload) {
  return apiRequest('/api/prof-messages/threads', {
    method: 'POST',
    body: payload,
  });
}

export function replyToProfThread(threadId, payload) {
  return apiRequest(`/api/prof-messages/threads/${encodeURIComponent(threadId)}/reply`, {
    method: 'POST',
    body: payload,
  });
}

export function markProfThreadRead(threadId) {
  return apiRequest(`/api/prof-messages/threads/${encodeURIComponent(threadId)}/read`, {
    method: 'PATCH',
    body: { viewer: 'professor' },
  });
}

export function subscribeProfMessageEvents(username, onUpdate) {
  if (typeof EventSource === 'undefined' || !username) {
    return () => {};
  }
  const url = `/api/prof-messages/stream?role=professor&username=${encodeURIComponent(username)}`;
  const source = new EventSource(url);
  source.addEventListener('messages_updated', (event) => {
    try {
      onUpdate?.(JSON.parse(event.data));
    } catch {
      onUpdate?.({});
    }
  });
  return () => source.close();
}

export function fetchReceivedMessages(terminalId) {
  return apiRequest(`/api/prof-messages/received?terminal=${encodeURIComponent(terminalId)}`);
}

export function fetchSentMessages(terminalId, sender) {
  const params = new URLSearchParams({ terminal: terminalId });
  if (sender) params.set('sender', sender);
  return apiRequest(`/api/prof-messages/sent?${params.toString()}`);
}

export function sendTerminalMessage(payload) {
  return apiRequest('/api/prof-messages', {
    method: 'POST',
    body: payload,
  });
}

export function markTerminalMessageRead(messageId) {
  return apiRequest(`/api/prof-messages/${encodeURIComponent(messageId)}/read`, {
    method: 'PATCH',
  });
}

export function identifyTerminal() {
  const override = getTerminalOverride();
  const query = override ? `?terminal=${encodeURIComponent(override)}` : '';
  return apiRequest(`/api/terminal/identify${query}`);
}

export function login({ username, password, terminalId }) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: { username, password, terminalId },
  });
}

export function logout(token) {
  return apiRequest('/api/auth/logout', {
    method: 'POST',
    token,
  });
}

export function getSession(token) {
  return apiRequest('/api/auth/session', { token });
}

export function fetchConversations(token) {
  return apiRequest('/api/conversations', { token });
}

export function createConversation(token, content) {
  return apiRequest('/api/conversations', {
    method: 'POST',
    token,
    body: { content },
  });
}

export function sendConversationMessage(token, conversationId, content) {
  return apiRequest(`/api/conversations/${encodeURIComponent(conversationId)}/messages`, {
    method: 'POST',
    token,
    body: { content },
  });
}

export function markConversationRead(token, conversationId) {
  return apiRequest(`/api/conversations/${encodeURIComponent(conversationId)}/read`, {
    method: 'PATCH',
    token,
  });
}

export function updateConversationStatus(token, conversationId, status) {
  return apiRequest(`/api/conversations/${encodeURIComponent(conversationId)}/status`, {
    method: 'PATCH',
    token,
    body: { status },
  });
}

export function fetchTerminals() {
  return apiRequest('/api/terminals');
}

export function fetchInbox(token, terminalId) {
  const query = terminalId ? `?terminal=${encodeURIComponent(terminalId)}` : '';
  return apiRequest(`/api/messages${query}`, { token });
}

export function sendMessage(token, { toTerminal, content }) {
  return apiRequest('/api/messages', {
    method: 'POST',
    token,
    body: { toTerminal, content },
  });
}

export function markMessageRead(token, messageId) {
  return apiRequest(`/api/messages/${encodeURIComponent(messageId)}/read`, {
    method: 'PATCH',
    token,
  });
}

export function markAllMessagesRead(token) {
  return apiRequest('/api/messages/read-all', {
    method: 'PATCH',
    token,
  });
}

export function subscribeToEvents(token, terminalId, handlers) {
  const url = `/api/events?terminal=${encodeURIComponent(terminalId)}&token=${encodeURIComponent(token)}`;
  const source = new EventSource(url);

  source.addEventListener('connected', () => handlers.onConnected?.());
  source.addEventListener('new_message', (event) => {
    try {
      handlers.onNewMessage?.(JSON.parse(event.data));
    } catch {
      // Ignore malformed SSE payload
    }
  });
  source.addEventListener('message_read', (event) => {
    try {
      handlers.onMessageRead?.(JSON.parse(event.data));
    } catch {
      // Ignore malformed SSE payload
    }
  });
  source.addEventListener('messages_read_all', () => handlers.onMessagesReadAll?.());
  source.addEventListener('conversation_updated', (event) => {
    try {
      handlers.onConversationUpdated?.(JSON.parse(event.data));
    } catch {
      // Ignore malformed SSE payload
    }
  });
  source.addEventListener('terminals_updated', (event) => {
    try {
      handlers.onTerminalsUpdated?.(JSON.parse(event.data));
    } catch {
      // Ignore malformed SSE payload
    }
  });

  source.onerror = () => {
    handlers.onError?.();
  };

  return () => source.close();
}
