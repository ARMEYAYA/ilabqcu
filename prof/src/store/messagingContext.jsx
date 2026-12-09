import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createProfThread,
  fetchProfThreads,
  getStoredProfUser,
  markProfThreadRead,
  profLogin,
  replyToProfThread,
  setStoredProfUser,
  subscribeProfMessageEvents,
} from '../services/messagingApi';

const MessagingContext = createContext(null);

export function MessagingProvider({ children }) {
  const [terminalId] = useState('TCP-01');
  const [terminalLoading] = useState(false);
  const [user, setUser] = useState(() => getStoredProfUser());
  const [authChecking] = useState(false);
  const [threads, setThreads] = useState([]);
  const [messageError, setMessageError] = useState('');

  useEffect(() => {
    document.title = 'QCU — Inbox';
  }, []);

  const refreshMessages = useCallback(async () => {
    if (!user?.username) return;
    try {
      const data = await fetchProfThreads(user.username);
      setThreads(Array.isArray(data) ? data : []);
      setMessageError('');
    } catch (error) {
      setMessageError(error.message || 'Unable to load messages.');
    }
  }, [user]);

  useEffect(() => {
    if (!user?.username) {
      setThreads([]);
      return undefined;
    }

    refreshMessages();
    const closeStream = subscribeProfMessageEvents(user.username, () => {
      refreshMessages();
    });
    const interval = window.setInterval(refreshMessages, 15000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshMessages();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      closeStream();
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [user, refreshMessages]);

  const signIn = useCallback(async (username, password) => {
    const loggedInUser = await profLogin({ username, password });
    if (loggedInUser?.role !== 'professor') {
      throw new Error('Only Professor accounts can sign in here.');
    }
    setStoredProfUser(loggedInUser);
    setUser(loggedInUser);
    setMessageError('');
    return loggedInUser;
  }, []);

  const signOut = useCallback(async () => {
    setStoredProfUser(null);
    setUser(null);
    setThreads([]);
    setMessageError('');
  }, []);

  const sendMessage = useCallback(
    async ({ subject, content }) => {
      if (!user) throw new Error('You must be signed in.');
      const created = await createProfThread({
        terminal: terminalId,
        senderUsername: user.username,
        senderName: user.fullName || user.username,
        employeeId: user.employeeId || '',
        department: user.department || '',
        subject,
        content,
      });
      setThreads((prev) => [created, ...prev]);
      return created;
    },
    [terminalId, user],
  );

  const replyToThread = useCallback(
    async (threadId, text) => {
      if (!user) throw new Error('You must be signed in.');
      const updated = await replyToProfThread(threadId, {
        terminal: terminalId,
        senderRole: 'professor',
        senderUsername: user.username,
        senderName: user.fullName || user.username,
        text,
      });
      setThreads((prev) => {
        const rest = prev.filter((t) => t.id !== updated.id);
        return [updated, ...rest];
      });
      return updated;
    },
    [terminalId, user],
  );

  const markAsRead = useCallback(async (threadId) => {
    const updated = await markProfThreadRead(threadId);
    setThreads((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    return updated;
  }, []);

  return (
    <MessagingContext.Provider
      value={{
        terminalId,
        terminalLoading,
        user,
        authChecking,
        threads,
        messageError,
        signIn,
        signOut,
        refreshMessages,
        sendMessage,
        replyToThread,
        markAsRead,
      }}
    >
      {children}
    </MessagingContext.Provider>
  );
}

export function useMessaging() {
  const context = useContext(MessagingContext);
  if (!context) throw new Error('useMessaging must be used within MessagingProvider');
  return context;
}
