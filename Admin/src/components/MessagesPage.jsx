import { useCallback, useEffect, useRef, useState } from 'react';
import {
  IconCheckCircle,
  IconChevronLeft,
  IconRefresh,
  IconSearch,
  IconSend,
} from './Icons.jsx';
import {
  claimThread,
  getThread,
  getThreads,
  markAsRead,
  sendReply,
  subscribe,
  updateStatus,
} from '../data/messagesService.js';

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'claimed', label: 'Claimed' },
  { key: 'resolved', label: 'Resolved' },
];

const AVATAR_TONES = [
  { bg: '#e0e7ff', text: '#3730a3' },
  { bg: '#dbeafe', text: '#1e40af' },
  { bg: '#d1fae5', text: '#065f46' },
  { bg: '#fef3c7', text: '#92400e' },
  { bg: '#fce7f3', text: '#9d174d' },
  { bg: '#ede9fe', text: '#5b21b6' },
];

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getAvatarTone(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const ts = new Date(isoString).getTime();
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} ${diffHr === 1 ? 'hour' : 'hours'} ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatMessageTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const timePart = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  if (sameDay) {
    return timePart;
  }
  const datePart = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  return `${datePart}, ${timePart}`;
}

function StatusBadge({ status }) {
  if (status === 'resolved') {
    return (
      <span className="badge badge-success status-badge--resolved">
        Resolved
      </span>
    );
  }
  if (status === 'claimed') {
    return (
      <span className="badge badge-info status-badge--claimed">
        Claimed
      </span>
    );
  }
  return (
    <span className="badge badge-warning status-badge--pending">
      Pending
    </span>
  );
}

function ProfessorAvatar({ name }) {
  const tone = getAvatarTone(name);
  return (
    <span
      className="user-avatar messages-avatar"
      style={{ backgroundColor: tone.bg, color: tone.text }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}

export default function MessagesPage({ globalSearch = '', currentUser = null }) {
  const [threads, setThreads] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedThread, setSelectedThread] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const chatBodyRef = useRef(null);

  // Role & logged-in user lookup: only "it" and "admin" roles can reply.
  const currentRole = currentUser?.role ?? 'it';
  const canReply = currentRole === 'it' || currentRole === 'admin';
  const senderName = currentUser?.fullName || currentUser?.name || 'IT Staff';
  const senderUsername = currentUser?.username || 'it-staff';

  const effectiveSearch = (search || globalSearch).trim();
  const safeTab =
    activeTab === 'pending' || activeTab === 'claimed' || activeTab === 'resolved'
      ? activeTab
      : 'all';

  useEffect(() => {
    if (activeTab !== safeTab) {
      setActiveTab('all');
    }
  }, [activeTab, safeTab]);

  const loadData = useCallback(async () => {
    try {
      const list = await getThreads({ status: safeTab, search: effectiveSearch });
      setThreads(list);
      setErrorMsg('');
      if (selectedId) {
        const current = await getThread(selectedId);
        if (current && current.unread) {
          const marked = await markAsRead(current.id);
          setSelectedThread(marked ?? { ...current, unread: false });
        } else {
          setSelectedThread(current);
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Unable to load messages.');
    }
  }, [safeTab, effectiveSearch, selectedId]);

  useEffect(() => {
    loadData();
    const unsubscribe = subscribe(loadData);
    return unsubscribe;
  }, [loadData]);

  useEffect(() => {
    const el = chatBodyRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [selectedThread?.id, selectedThread?.messages?.length]);

  async function handleSelectThread(thread) {
    setSelectedId(thread.id);
    if (thread.unread) {
      const optimisticThread = { ...thread, unread: false };
      setSelectedThread(optimisticThread);
      setThreads((prev) =>
        prev.map((item) => (item.id === thread.id ? { ...item, unread: false } : item)),
      );
      const updated = await markAsRead(thread.id);
      if (updated) {
        setSelectedThread(updated);
      }
    } else {
      setSelectedThread(thread);
      const fresh = await getThread(thread.id);
      if (fresh) {
        setSelectedThread(fresh);
      }
    }
  }

  async function handleSendReply(e) {
    if (e) e.preventDefault();
    if (
      !canReply ||
      !selectedThread ||
      sending ||
      selectedThread.status === 'pending' ||
      selectedThread.status === 'resolved'
    ) {
      return;
    }
    const trimmed = replyText.trim();
    if (!trimmed) return;

    setSending(true);
    setErrorMsg('');
    try {
      const updated = await sendReply(selectedThread.id, trimmed, senderName, senderUsername);
      setSelectedThread(updated);
      setReplyText('');
    } catch (err) {
      setErrorMsg(err.message || 'Unable to send reply.');
    } finally {
      setSending(false);
    }
  }

  function handleReplyKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendReply();
    }
  }

  async function handleClaimIssue() {
    if (!canReply || !selectedThread || updatingStatus) return;
    setUpdatingStatus(true);
    setErrorMsg('');
    try {
      const updated = await claimThread(selectedThread.id, senderName);
      setSelectedThread(updated);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to claim issue.');
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleToggleStatus() {
    if (!selectedThread || updatingStatus) return;
    const nextStatus =
      selectedThread.status === 'resolved'
        ? selectedThread.claimedBy
          ? 'claimed'
          : 'pending'
        : 'resolved';
    setUpdatingStatus(true);
    setErrorMsg('');
    try {
      const updated = await updateStatus(selectedThread.id, nextStatus);
      setSelectedThread(updated);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to update status.');
    } finally {
      setUpdatingStatus(false);
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Messages</h1>
          <p className="page-subtitle">
            Read inquiries from professors and reply directly from IT support.
          </p>
        </div>
      </div>

      {errorMsg ? <div className="toast-banner">{errorMsg}</div> : null}

      <div className={`card messages-inbox ${selectedThread ? 'has-selection' : ''}`}>
        {/* Left panel: conversation list */}
        <section className="messages-list-pane" aria-label="Conversations">
          <div className="messages-list-controls">
            <div className="search-input-wrap messages-search-wrap">
              <span className="search-icon">
                <IconSearch size={15} />
              </span>
              <input
                type="text"
                className="search-input messages-search-input"
                placeholder="Search professor or subject..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search conversations"
              />
            </div>

            <div className="messages-tabs" role="tablist" aria-label="Filter conversations">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={safeTab === tab.key}
                  className={`messages-tab-btn ${safeTab === tab.key ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="messages-thread-list">
            {threads.length === 0 ? (
              <div className="messages-empty-list">No conversations found</div>
            ) : (
              threads.map((thread) => {
                const lastMessage =
                  thread.messages?.[thread.messages.length - 1] ?? null;
                const isSelected = selectedThread?.id === thread.id;
                const previewText = lastMessage
                  ? `${lastMessage.sender === 'it' ? 'You: ' : ''}${lastMessage.text}`
                  : '';

                return (
                  <button
                    key={thread.id}
                    type="button"
                    className={`messages-thread-item ${isSelected ? 'selected' : ''} ${thread.unread ? 'thread-item--unread' : ''}`}
                    onClick={() => handleSelectThread(thread)}
                  >
                    <ProfessorAvatar name={thread.professorName} />

                    <div className="messages-thread-content">
                      <div className="messages-thread-top">
                        <span className="messages-thread-name">
                          {thread.professorName}
                        </span>
                        <span className="messages-thread-time">
                          {formatRelativeTime(thread.updatedAt)}
                        </span>
                      </div>

                      <div className="messages-thread-subject-row">
                        <span className="messages-thread-subject">{thread.subject}</span>
                        {thread.unread ? (
                          <span className="messages-unread-dot" aria-hidden="true" />
                        ) : null}
                      </div>

                      <div className="messages-thread-bottom">
                        <span className="messages-thread-preview">{previewText}</span>
                        <StatusBadge status={thread.status} />
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right panel: active conversation */}
        <section className="messages-thread-pane" aria-label="Conversation">
          {!selectedThread ? (
            <div className="messages-empty-thread">
              <p>Select a conversation to view messages</p>
            </div>
          ) : (
            <>
              <header className="messages-chat-header">
                <div className="messages-chat-header-main">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm messages-back-btn"
                    onClick={() => {
                      setSelectedId(null);
                      setSelectedThread(null);
                    }}
                  >
                    <IconChevronLeft size={16} /> Back
                  </button>

                  <div className="messages-chat-identity">
                    <div className="messages-chat-title-row">
                      <h2 className="messages-chat-professor">
                        {selectedThread.professorName}
                      </h2>
                      <StatusBadge status={selectedThread.status} />
                    </div>
                    <div className="messages-chat-meta">
                      <span>{selectedThread.terminal || 'TCP-01'}</span>
                      <span aria-hidden="true">•</span>
                      <span>{selectedThread.employeeId}</span>
                      <span aria-hidden="true">•</span>
                      <span>{selectedThread.department}</span>
                      {selectedThread.claimedBy && selectedThread.status !== 'pending' ? (
                        <>
                          <span aria-hidden="true">•</span>
                          <span className="messages-claimed-by">
                            Claimed by {selectedThread.claimedBy}
                          </span>
                        </>
                      ) : null}
                    </div>
                    <div className="messages-chat-subject">{selectedThread.subject}</div>
                  </div>
                </div>

                <div className="messages-chat-header-actions">
                  {selectedThread.status === 'pending' ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={handleClaimIssue}
                      disabled={updatingStatus || !canReply}
                    >
                      <IconCheckCircle size={14} /> Claim Issue
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        selectedThread.status === 'resolved'
                          ? 'btn-outline'
                          : 'btn-primary'
                      }`}
                      onClick={handleToggleStatus}
                      disabled={updatingStatus}
                    >
                      {selectedThread.status === 'resolved' ? (
                        <>
                          <IconRefresh size={14} /> Reopen
                        </>
                      ) : (
                        <>
                          <IconCheckCircle size={14} /> Mark as Resolved
                        </>
                      )}
                    </button>
                  )}
                </div>
              </header>

              <div className="messages-chat-body" ref={chatBodyRef}>
                {selectedThread.messages.map((msg) => {
                  const isIt = msg.sender === 'it';
                  const displaySenderName = isIt ? senderName : msg.senderName;
                  return (
                    <div
                      key={msg.id}
                      className={`messages-bubble-row ${isIt ? 'is-it' : 'is-professor'}`}
                    >
                      <div className={`messages-bubble ${isIt ? 'bubble-it' : 'bubble-professor'}`}>
                        <div className="messages-bubble-meta">
                          <span className="messages-bubble-sender">{displaySenderName}</span>
                          <span className="messages-bubble-time">
                            {formatMessageTime(msg.timestamp)}
                          </span>
                        </div>
                        <p className="messages-bubble-text">{msg.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form className="messages-reply-box" onSubmit={handleSendReply}>
                {!canReply ? (
                  <div className="messages-role-notice">
                    Only IT and Admin staff can reply to professor messages.
                  </div>
                ) : selectedThread.status === 'pending' ? (
                  <div className="messages-role-notice">
                    Claim this issue first to reply to the professor.
                  </div>
                ) : selectedThread.status === 'resolved' ? (
                  <div className="messages-role-notice">
                    This issue is resolved. Chat is disabled unless reopened.
                  </div>
                ) : (
                  <>
                    <textarea
                      className="form-control messages-reply-input"
                      rows={2}
                      placeholder="Write a reply... (Enter to send, Shift+Enter for new line)"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyDown={handleReplyKeyDown}
                      aria-label="Reply message"
                    />
                    <button
                      type="submit"
                      className="btn btn-primary messages-send-btn"
                      disabled={!replyText.trim() || sending}
                    >
                      <IconSend size={15} /> Send
                    </button>
                  </>
                )}
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
