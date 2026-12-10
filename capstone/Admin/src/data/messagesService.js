import { api } from '../api/client.js';

const listeners = new Set();
let pollTimer = null;
let closeStream = null;
let visibilityAttached = false;

function mapThread(thread) {
  if (!thread) return null;
  return {
    id: thread.id,
    terminal: thread.terminal || 'TCP-01',
    professorName: thread.professorName || thread.professorUsername || 'Professor',
    professorUsername: thread.professorUsername || '',
    employeeId: thread.employeeId || '—',
    department: thread.department || 'Faculty',
    subject: thread.subject || '(No subject)',
    status: thread.status || 'pending',
    claimedBy: thread.claimedBy || null,
    claimedAt: thread.claimedAt || null,
    unread: Boolean(thread.unreadForAdmin),
    updatedAt: thread.updatedAt,
    messages: Array.isArray(thread.messages)
      ? thread.messages.map((m) => ({
          id: m.id,
          sender: m.senderRole || m.sender || 'professor',
          senderUsername: m.senderUsername || '',
          senderName: m.senderName || 'User',
          text: m.text || '',
          timestamp: m.timestamp,
        }))
      : [],
  };
}

function notifyListeners() {
  listeners.forEach((callback) => {
    try {
      callback();
    } catch {
      // ignore subscriber errors
    }
  });
}

function handleVisibilityChange() {
  if (document.visibilityState === 'visible') {
    notifyListeners();
  }
}

function ensureLiveSync() {
  if (typeof window === 'undefined') {
    return;
  }
  if (!closeStream) {
    closeStream = api.messages.subscribeStream(() => {
      notifyListeners();
    });
  }
  if (pollTimer === null) {
    pollTimer = window.setInterval(() => {
      notifyListeners();
    }, 15000);
  }
  if (!visibilityAttached) {
    document.addEventListener('visibilitychange', handleVisibilityChange);
    visibilityAttached = true;
  }
}

function stopLiveSyncIfUnused() {
  if (listeners.size > 0 || typeof window === 'undefined') {
    return;
  }
  if (closeStream) {
    closeStream();
    closeStream = null;
  }
  if (pollTimer !== null) {
    window.clearInterval(pollTimer);
    pollTimer = null;
  }
  if (visibilityAttached) {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    visibilityAttached = false;
  }
}

export async function getThreads({ status = 'all', search = '' } = {}) {
  const list = await api.messages.listThreads({ status, search });
  return Array.isArray(list) ? list.map(mapThread) : [];
}

export async function getThread(id) {
  if (!id) return null;
  try {
    const thread = await api.messages.getThread(id);
    return mapThread(thread);
  } catch {
    return null;
  }
}

export async function sendReply(
  threadId,
  text,
  senderName = 'IT Staff',
  senderUsername = 'it-staff',
) {
  const trimmed = String(text ?? '').trim();
  if (!trimmed) {
    throw new Error('Reply text cannot be empty.');
  }

  const resolvedSenderName =
    senderName && String(senderName).trim() ? String(senderName).trim() : 'IT Staff';

  const updated = await api.messages.replyThread(threadId, {
    senderRole: 'it',
    senderUsername,
    senderName: resolvedSenderName,
    text: trimmed,
  });
  notifyListeners();
  return mapThread(updated);
}

export async function claimThread(threadId, claimerName = 'IT Staff') {
  const resolvedClaimer =
    claimerName && String(claimerName).trim() ? String(claimerName).trim() : 'IT Staff';
  const updated = await api.messages.claimThread(threadId, resolvedClaimer);
  notifyListeners();
  return mapThread(updated);
}

export async function updateStatus(threadId, status) {
  if (status !== 'pending' && status !== 'claimed' && status !== 'resolved') {
    throw new Error('Invalid status. Expected "pending", "claimed", or "resolved".');
  }
  const updated = await api.messages.updateThreadStatus(threadId, status);
  notifyListeners();
  return mapThread(updated);
}

export async function markAsRead(threadId) {
  if (!threadId) return null;
  const updated = await api.messages.markThreadRead(threadId);
  notifyListeners();
  return mapThread(updated);
}

export async function getUnreadCount() {
  try {
    const data = await api.messages.unreadCount();
    return Number(data?.count) || 0;
  } catch {
    return 0;
  }
}

export function subscribe(callback) {
  listeners.add(callback);
  ensureLiveSync();
  return () => {
    listeners.delete(callback);
    stopLiveSyncIfUnused();
  };
}
