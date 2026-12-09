import React, { createContext, useContext, useState, useMemo, useRef } from 'react';
import { INITIAL_SESSIONS } from './sessions';
import { INITIAL_TICKETS } from './ticketStore';
import useNow from '../hooks/useNow';
import { MODE_TEXT, REMOTE_MODE } from '../utils/copy';
import { formatClock } from '../utils/time';

const AppContext = createContext(null);

export const MOCK_NOW_HOURS = 15;
export const MOCK_NOW_MINUTES = 18;

// Demo auto-reply constant kept in a single place per requirement E2
export const ENABLE_DEMO_AUTOREPLY = true;

const INITIAL_NOTICES = [
  {
    id: 'n1',
    type: 'help_request',
    createdAt: '2026-11-19T15:10:00',
    title: 'Help request #TK-9402 updated',
    text: 'Marcus Cole replied: “I found a display driver setting that may be the cause. If I…”',
    read: false,
    link: { to: '/employee/help-requests', state: { selectedId: 'TK-9402' } },
  },
  {
    id: 'n2',
    type: 'session',
    createdAt: '2026-11-19T11:20:00',
    title: 'Remote session ended: Maria Santos (IT Admin)',
    text: 'Maria Santos controlled your computer for 14 minutes. Session logged.',
    read: true,
  },
  {
    id: 'n3',
    type: 'permission',
    createdAt: '2026-11-19T12:00:00',
    title: 'Permission window expired',
    text: 'Pre-authorized control permission has expired.',
    read: true,
  },
  {
    id: 'n4',
    type: 'help_request',
    createdAt: '2026-11-18T14:10:00',
    title: 'Help request #TK-9120 resolved',
    text: 'Marcus Cole marked “Outlook keeps asking me to sign in” as Resolved.',
    read: true,
    link: { to: '/employee/help-requests', state: { selectedId: 'TK-9120' } },
  },
];

export function AppProvider({ children }) {
  const [clockReset, setClockReset] = useState(0);
  const now = useNow(clockReset);
  const [computerState, setComputerState] = useState('online');
  const [loadState, setLoadState] = useState('ready');
  const [draft, setDraft] = useState({ title: '', description: '' });
  const [welcomeDismissed, setWelcomeDismissed] = useState(() => {
    try {
      return localStorage.getItem('vistanet-welcome-dismissed:elena') === '1';
    } catch {
      return false;
    }
  });
  const toastTimer = useRef(null);
  // Workstation Device data
  const [device] = useState({
    name: 'Elena-Computer',
    model: 'Computer',
    specs: 'Intel Core i7 (32GB RAM)',
    hostOs: 'HOST: Windows 11 Pro',
    location: 'Sales Office',
    room: '',
    agentStatus: 'Running', // 'Running' | 'Not running'
  });

  // Session History List
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);

  // Active Session Banner state
  const [activeSession, setActiveSession] = useState({
    isActive: false,
    adminName: 'Dave',
    operatorRole: 'Admin',
    mode: REMOTE_MODE,
    authorization: 'employee_consent', // 'employee_consent' | 'admin_approval_and_employee_consent' | 'pre_authorized'
    viaWindow: false,
    initialSeconds: 878, // 00:14:38
  });

  // Active Permission Window state
  const [permissionWindow, setPermissionWindow] = useState({
    isActive: false,
    mode: REMOTE_MODE,
    endAt: '2026-11-19T17:00:00',
    author: 'Granted by you',
  });

  // Pending Access Request state
  // Technician sessions require Admin approval + employee permission (team decision, deviates from briefing section 9).
  const [pendingRequest, setPendingRequest] = useState({
    isPending: true,
    reqId: 'REQ #4819',
    requester: { name: 'IT Admin Maria', role: 'Admin' },
    mode: 'control',
    adminApproved: false,
    reason: 'Audio device driver failed during Teams meeting. Need to run diagnostic script and restart audio service.',
  });

  // Help Requests / Tickets State
  const [tickets, setTickets] = useState(INITIAL_TICKETS);

  // Transient Toast Notification
  const [sessionToast, setSessionToast] = useState(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [openPopoverId, setOpenPopoverId] = useState(null);
  const popoverTriggerRef = useRef(null);

  // Notices / Notifications
  const [notices, setNotices] = useState(INITIAL_NOTICES);

  const resetDemo = () => {
    setClockReset((value) => value + 1);
    setSessions(INITIAL_SESSIONS);
    setActiveSession({
      isActive: false, adminName: 'Dave', operatorRole: 'Admin', mode: REMOTE_MODE,
      authorization: 'employee_consent', viaWindow: false, initialSeconds: 878,
    });
    setPermissionWindow({
      isActive: false, mode: REMOTE_MODE,
      endAt: '2026-11-19T17:00:00', author: 'Granted by you',
    });
    setPendingRequest({
      isPending: true, reqId: 'REQ #4819', requester: { name: 'IT Admin Maria', role: 'Admin' },
      mode: 'control', adminApproved: false,
      reason: 'Audio device driver failed during Teams meeting. Need to run diagnostic script and restart audio service.',
    });
    setTickets(INITIAL_TICKETS);
    setNotices(INITIAL_NOTICES);
    setSessionToast(null);
    setComputerState('online');
    setLoadState('ready');
    setDraft({ title: '', description: '' });
    setWelcomeDismissed(false);
    try {
      localStorage.removeItem('vistanet-welcome-dismissed:elena');
    } catch {
      // Memory fallback is already reset.
    }
  };

  const unreadCount = useMemo(() => {
    return notices.filter((n) => !n.read).length;
  }, [notices]);

  // Derived current status for Session History per Part 6 Section B
  const currentStatus = useMemo(() => {
    if (activeSession.isActive) {
      return {
        label: 'Session in progress',
        isAmber: true,
      };
    }
    return {
      label: 'No active session',
      isAmber: false,
    };
  }, [activeSession.isActive]);

  // Actions
  const showToast = (message) => {
    setSessionToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setSessionToast(null);
    }, 4000);
  };

  const dismissToast = () => setSessionToast(null);

  const notify = ({ toast, announce, notice } = {}) => {
    if (toast) showToast(toast);
    if (announce) {
      setLiveAnnouncement('');
      window.setTimeout(() => setLiveAnnouncement(announce), 10);
    }
    if (notice) {
      const newNotice = {
        id: `notice-${now.getTime()}-${Math.random().toString(36).slice(2)}`,
        createdAt: now.toISOString(),
        read: false,
        ...notice,
      };
      setNotices((prev) => [newNotice, ...prev]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 50));
    }
  };

  const markNoticeRead = (id) => {
    setNotices((prev) => prev.map((notice) => notice.id === id ? { ...notice, read: true } : notice));
  };

  const dismissWelcome = () => {
    setWelcomeDismissed(true);
    try {
      localStorage.setItem('vistanet-welcome-dismissed:elena', '1');
    } catch {
      // Memory fallback keeps the current session dismissed.
    }
  };

  const markAllNoticesRead = () => {
    setNotices((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const openPopover = (id, trigger) => {
    popoverTriggerRef.current = trigger || popoverTriggerRef.current;
    setOpenPopoverId((current) => current === id ? null : id);
  };

  const closePopover = (returnFocus = false) => {
    setOpenPopoverId(null);
    if (returnFocus) {
      window.setTimeout(() => popoverTriggerRef.current?.focus(), 0);
    }
  };

  const endSession = (elapsedSeconds = 878) => {
    if (!activeSession.isActive) return;
    const endedOperator = activeSession.adminName;
    const operatorRole = activeSession.operatorRole || 'Admin';
    const mins = Math.max(1, Math.ceil(elapsedSeconds / 60));

    setActiveSession((prev) => ({ ...prev, isActive: false }));
    notify({
      toast: `Session ended. ${endedOperator} is disconnected.`,
      announce: `Session ended. ${endedOperator} is disconnected.`,
      notice: {
        type: 'session',
        title: `Remote session ended: ${endedOperator} (${operatorRole})`,
        text: `${endedOperator} (${operatorRole}) disconnected after ${mins} minutes.`,
      },
    });

    // Update active row in sessions list to complete per Part 6 Section G
    setSessions((prev) => {
      const activeIdx = prev.findIndex((s) => s.id === 's5' || s.isActive);
      if (activeIdx !== -1) {
        return prev.map((s, idx) =>
          idx === activeIdx
            ? {
                ...s,
                durationMinutes: mins,
                endAt: now.toISOString(),
                isActive: false,
              }
            : s
        );
      }
      return prev;
    });
  };

  const allowSingleSession = (mode = REMOTE_MODE, authorization = 'employee_consent') => {
    const requester = pendingRequest.requester || {
      name: pendingRequest.requesterName,
      role: 'Admin',
    };
    const isTechnician = requester.role === 'Technician';
    const sessionAuthorization = isTechnician
      ? 'admin_approval_and_employee_consent'
      : authorization;

    setPendingRequest((prev) => ({ ...prev, isPending: false }));
    setActiveSession({
      isActive: true,
      adminName: requester.name.replace(/^IT Admin\s+/, ''),
      operatorRole: requester.role,
      mode: mode,
      authorization: sessionAuthorization,
      viaWindow: false,
      initialSeconds: 0,
    });
    notify({
      toast: `Allowed. ${requester.name} can now ${MODE_TEXT}. A banner shows while they are connected.`,
      announce: `Session started. ${requester.name} can now ${MODE_TEXT}.`,
      notice: {
        type: 'session',
        title: isTechnician
          ? 'You allowed a session from Marcus Cole (Technician)'
          : 'Remote session started',
        text: isTechnician
          ? 'Admin approved + You allowed it.'
          : `${requester.name} connected to your computer.`,
      },
    });

    // Prepend new active row to sessions
    const timestamp = now.toISOString();
    const newSessionRow = {
      id: `s-${Date.now()}`,
      timestamp,
      name: requester.name.replace(/^IT Admin\s+/, ''),
      initials: requester.name
        .replace(/^IT Admin\s+/, '')
        .split(' ')
        .map((part) => part[0])
        .join(''),
      role: requester.role,
      roleIcon: requester.role === 'Technician' ? 'build' : 'security',
      tone: requester.role === 'Technician' ? 'tertiary' : 'primary',
      mode: mode,
      description: String(pendingRequest.reason || '').slice(0, 120),
      durationMinutes: null,
      isActive: true,
      decision: 'allowed',
      auth: isTechnician ? 'Admin approved + You allowed it' : 'You allowed it',
      authorization: sessionAuthorization,
      viaWindow: false,
      authTone: 'primary',
    };
    setSessions((prev) => [newSessionRow, ...prev]);
  };

  const denyPendingRequest = () => {
    const requester = pendingRequest.requester || { name: 'IT Admin Maria', role: 'Admin' };
    setPendingRequest((prev) => ({ ...prev, isPending: false }));
    const requestId = pendingRequest.reqId || 'request';
    setSessions((prev) => prev.some((session) => session.requestId === requestId)
      ? prev
      : [{
          id: `denied-${requestId}`,
          requestId,
          timestamp: now.toISOString(),
          name: requester.name.replace(/^IT Admin\s+/, ''),
          initials: requester.name.replace(/^IT Admin\s+/, '').split(' ').map((part) => part[0]).join(''),
          role: requester.role,
          roleIcon: requester.role === 'Technician' ? 'build' : 'security',
          tone: requester.role === 'Technician' ? 'tertiary' : 'primary',
          mode: pendingRequest.mode,
          description: String(pendingRequest.reason || '').slice(0, 120),
          durationMinutes: null,
          endAt: null,
          isActive: false,
          decision: 'denied',
          viaWindow: false,
          auth: '-',
          authorization: null,
          authTone: 'error',
        }, ...prev]);
    notify({
      toast: 'Request denied. IT has been told no session will start.',
      announce: `Request denied. ${requester.name} was told no session will start.`,
      notice: {
        type: 'permission',
        title:
        requester.role === 'Technician'
          ? `You denied a request from ${requester.name} (Technician)`
          : 'Request denied',
        text: `You denied a request from ${requester.name} (${requester.role}).`,
      },
    });
  };

  const cancelPermission = () => {
    setPermissionWindow((prev) => ({ ...prev, isActive: false }));
    notify({
      toast: 'Permission cancelled. IT Admins will ask you again before connecting.',
      announce: 'Permission cancelled. IT Admins will ask you again before connecting.',
      notice: {
        type: 'permission',
        title: 'Permission window cancelled',
        text: 'You cancelled IT remote access permission.',
      },
    });
  };

  const expirePendingRequest = () => {
    setPendingRequest((prev) => ({ ...prev, isPending: false }));
    const requester = pendingRequest.requester || { name: 'IT Admin Maria', role: 'Admin' };
    const requestId = pendingRequest.reqId || 'request';
    setSessions((prev) => prev.some((session) => session.requestId === requestId)
      ? prev
      : [{
          id: `no-answer-${requestId}`,
          requestId,
          timestamp: now.toISOString(),
          name: requester.name.replace(/^IT Admin\s+/, ''),
          initials: requester.name.replace(/^IT Admin\s+/, '').split(' ').map((part) => part[0]).join(''),
          role: requester.role,
          roleIcon: requester.role === 'Technician' ? 'build' : 'security',
          tone: requester.role === 'Technician' ? 'tertiary' : 'primary',
          mode: pendingRequest.mode,
          description: String(pendingRequest.reason || '').slice(0, 120),
          durationMinutes: null,
          endAt: null,
          isActive: false,
          decision: 'no_answer',
          viaWindow: false,
          auth: '-',
          authorization: null,
          authTone: 'outline',
        }, ...prev]);
    notify({
      toast: 'Access request expired. No session will start.',
      announce: 'Access request expired. No session will start.',
      notice: { type: 'permission', title: 'Access request expired', text: 'No session started because the request was not answered.' },
    });
  };

  const permissionWindowEnded = () => {
    setPermissionWindow((prev) => ({ ...prev, isActive: false }));
    notify({
      toast: 'Permission window ended.',
      announce: 'Permission window ended.',
      notice: { type: 'permission', title: 'Permission window ended', text: 'IT Admins will ask before connecting.' },
    });
  };

  const startSessionUnderWindow = () => {
    if (!permissionWindow.isActive) return;
    const mode = permissionWindow.mode;
    const endAt = permissionWindow.endAt;
    const endLabel = formatClock(endAt);

    setPendingRequest((prev) => ({ ...prev, isPending: false }));
    setActiveSession({
      isActive: true,
      adminName: 'Dave',
      operatorRole: 'Admin',
      mode: REMOTE_MODE,
      authorization: 'employee_consent',
      viaWindow: true,
      windowEndAt: endAt,
      initialSeconds: 0,
    });

    const timestamp = now.toISOString();
    setSessions((prev) => [{
      id: `s-${now.getTime()}`,
      timestamp,
      name: 'Dave',
      initials: 'D',
      role: 'Admin',
      roleIcon: 'security',
      tone: 'secondary',
      mode: REMOTE_MODE,
      isActive: true,
      endAt: null,
      viaWindow: true,
      windowEndAt: endAt,
      auth: 'You allowed it',
      authorization: 'employee_consent',
      authTone: 'tertiary',
    }, ...prev]);

    notify({
      toast: 'A session started under your permission window.',
      announce: `IT Admin Dave started a session under your permission window until ${endLabel}.`,
      notice: {
        type: 'session',
        title: 'IT Admin Dave started a session under your permission window',
        text: `Your window for controlling your computer ends at ${endLabel}. You can cancel it any time.`,
      },
    });
  };

  const announceNewRequest = () => {
    const requester = pendingRequest.requester || { name: 'IT Admin Maria', role: 'Admin' };
    notify({
      announce: `${requester.name} wants to ${MODE_TEXT}. 60 seconds to answer.`,
    });
  };

  // Ticket Store Actions
  const addHelpRequest = (newTicket) => {
    setTickets((prev) => [newTicket, ...prev]);
    notify({
      toast: 'Help request sent. IT has been notified.',
      announce: `Help request sent. IT has been notified.`,
      notice: {
        type: 'help_request',
        title: `Help request ${newTicket.number} sent`,
        text: `IT has been notified of your request: "${newTicket.title}"`,
        link: { to: '/employee/help-requests', state: { selectedId: newTicket.id } },
      },
    });
  };

  const addMessageToTicket = (ticketId, item) => {
    setTickets((prevTickets) =>
      prevTickets.map((t) => {
        if (t.id === ticketId) {
          return {
            ...t,
            items: [...t.items, item],
          };
        }
        return t;
      })
    );
  };

  return (
    <AppContext.Provider
      value={{
        device,
        computerState,
        setComputerState,
        loadState,
        setLoadState,
        draft,
        setDraft,
        welcomeDismissed,
        dismissWelcome,
        now,
        sessions,
        setSessions,
        activeSession,
        setActiveSession,
        permissionWindow,
        setPermissionWindow,
        pendingRequest,
        setPendingRequest,
        sessionToast,

        dismissToast,
        notify,
        liveAnnouncement,
        openPopoverId,
        openPopover,
        closePopover,
        notices,
        unreadCount,
        currentStatus,
        tickets,
        setTickets,
        addHelpRequest,
        addMessageToTicket,
        markAllNoticesRead,
        markNoticeRead,
        endSession,
        allowSingleSession,
        denyPendingRequest,
        cancelPermission,
        expirePendingRequest,
        permissionWindowEnded,
        announceNewRequest,
        startSessionUnderWindow,
        resetDemo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
