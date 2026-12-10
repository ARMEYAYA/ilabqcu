import { REGISTRABLE_ROLES } from '../constants/roles.js';

export const REGISTRATION_TOKENS_KEY = 'registrationTokens';
export const USERS_STORAGE_KEY = 'ilabqcu_users';
export const QR_EXPIRY_MS = 10 * 60 * 1000;

const LEGACY_IT_ROLES = new Set([
  ['it', 'admin'].join('_'),
  ['it', 'admin'].join(''),
]);

export function isRegistrableRole(role) {
  return REGISTRABLE_ROLES.includes(role);
}

function normalizeRole(role) {
  return LEGACY_IT_ROLES.has(role) ? 'it' : role;
}

function readTokenStore() {
  try {
    const raw = window.localStorage.getItem(REGISTRATION_TOKENS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    let migrated = false;
    const normalized = {};
    Object.entries(parsed).forEach(([key, entry]) => {
      if (!entry || typeof entry !== 'object') return;
      if (LEGACY_IT_ROLES.has(entry.role)) {
        migrated = true;
        normalized[key] = { ...entry, role: 'it' };
      } else {
        normalized[key] = entry;
      }
    });

    if (migrated) {
      writeTokenStore(normalized);
    }
    return normalized;
  } catch {
    return {};
  }
}

function writeTokenStore(store) {
  window.localStorage.setItem(REGISTRATION_TOKENS_KEY, JSON.stringify(store));
}

export function createRegistrationToken(role) {
  if (!isRegistrableRole(role)) {
    throw new Error(`Role "${role}" cannot be registered via QR.`);
  }

  const token =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  const expiresAt = Date.now() + QR_EXPIRY_MS;
  const now = Date.now();
  const current = readTokenStore();
  const pruned = {};

  Object.entries(current).forEach(([key, entry]) => {
    if (entry && !entry.used && entry.expiresAt > now) {
      pruned[key] = entry;
    }
  });

  pruned[token] = { token, role, expiresAt, used: false };
  writeTokenStore(pruned);
  return { token, role, expiresAt };
}

export function validateRegistrationToken(token, role) {
  if (!token || !isRegistrableRole(role)) {
    return false;
  }
  const store = readTokenStore();
  const entry = store[token];
  if (!entry || entry.used || entry.role !== role) {
    return false;
  }
  return typeof entry.expiresAt === 'number' && Date.now() < entry.expiresAt;
}

export function consumeRegistrationToken(token) {
  if (!token) return;
  const store = readTokenStore();
  if (store[token]) {
    store[token] = { ...store[token], used: true };
    writeTokenStore(store);
  }
}

export function loadStoredUsers(fallbackUsers) {
  // Run token migration once alongside user loading so both stores are clean
  readTokenStore();

  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(fallbackUsers));
      return fallbackUsers;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return fallbackUsers;
    }

    let migrated = false;
    const normalizedUsers = parsed.map((user) => {
      if (user && LEGACY_IT_ROLES.has(user.role)) {
        migrated = true;
        return { ...user, role: normalizeRole(user.role) };
      }
      return user;
    });

    const existingIds = new Set(normalizedUsers.map((u) => u.id));
    const missingSeedAdmins = fallbackUsers.filter(
      (u) => u.role === 'admin' && !existingIds.has(u.id),
    );
    const finalUsers =
      missingSeedAdmins.length > 0 ? [...missingSeedAdmins, ...normalizedUsers] : normalizedUsers;

    if (migrated || missingSeedAdmins.length > 0) {
      saveStoredUsers(finalUsers);
    }
    return finalUsers;
  } catch {
    return fallbackUsers;
  }
}

export function saveStoredUsers(users) {
  try {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
}

export function appendStoredUser(userPayload, fallbackUsers) {
  if (!userPayload || userPayload.role === 'admin' || !isRegistrableRole(userPayload.role)) {
    throw new Error('Admin accounts cannot be registered through the application.');
  }
  const current = loadStoredUsers(fallbackUsers);
  const nextId = (current.reduce((maxId, u) => Math.max(maxId, u.id), 0) || 0) + 1;
  const updated = [{ id: nextId, ...userPayload }, ...current];
  saveStoredUsers(updated);
  return updated;
}
