import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  Inbox,
  LogOut,
  Mail,
  Menu,
  Monitor,
  Search,
  Send,
} from 'lucide-react';
import TerminalBadge from '../components/TerminalBadge';
import { useMessaging } from '../store/messagingContext';

function getInitials(source = 'IT') {
  const parts = String(source).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'IT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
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

function getThreadResponderName(thread) {
  const messages = Array.isArray(thread?.messages) ? thread.messages : [];
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i].senderRole === 'it' && messages[i].senderName) {
      return messages[i].senderName;
    }
  }
  return 'IT Support';
}

export default function MessagesPage() {
  const {
    terminalId,
    user,
    threads,
    messageError,
    signOut,
    sendMessage,
    replyToThread,
    markAsRead,
  } = useMessaging();

  const [activeTab, setActiveTab] = useState('inbox'); // 'inbox' | 'send'
  const [readFilter, setReadFilter] = useState('all'); // 'all' | 'unread' | 'read'
  const [search, setSearch] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const [replyText, setReplyText] = useState('');
  const [replying, setReplying] = useState(false);
  const [replyError, setReplyError] = useState('');

  const chatBodyRef = useRef(null);

  const activeThreads = useMemo(
    () => threads.filter((t) => t.status !== 'resolved'),
    [threads],
  );

  const unreadCount = useMemo(
    () => activeThreads.filter((t) => t.unreadForProf).length,
    [activeThreads],
  );

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeThreads.filter((thread) => {
      if (readFilter === 'unread' && !thread.unreadForProf) return false;
      if (readFilter === 'read' && thread.unreadForProf) return false;
      if (!q) return true;

      const messageText = Array.isArray(thread.messages)
        ? thread.messages.map((m) => `${m.senderName} ${m.text}`).join(' ')
        : '';

      return `${thread.subject || ''} ${getThreadResponderName(thread)} ${messageText}`
        .toLowerCase()
        .includes(q);
    });
  }, [activeThreads, readFilter, search]);

  const selectedThread = useMemo(
    () => activeThreads.find((t) => t.id === selectedId) || null,
    [activeThreads, selectedId],
  );

  useEffect(() => {
    if (selectedId && !activeThreads.some((t) => t.id === selectedId)) {
      setSelectedId(null);
    }
  }, [activeThreads, selectedId]);

  useEffect(() => {
    const el = chatBodyRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [selectedThread?.id, selectedThread?.messages?.length]);

  useEffect(() => {
    if (activeTab === 'inbox' && selectedThread?.id && selectedThread.unreadForProf) {
      markAsRead(selectedThread.id).catch(() => {});
    }
  }, [activeTab, selectedThread?.id, selectedThread?.unreadForProf, markAsRead]);

  function openCompose() {
    setSubject('');
    setContent('');
    setSendError('');
    setActiveTab('send');
    setMobileMenuOpen(false);
  }

  async function handleSelectThread(thread) {
    setSelectedId(thread.id);
    setReplyError('');
    if (thread.unreadForProf) {
      try {
        await markAsRead(thread.id);
      } catch {
        // ignore read update failure
      }
    }
  }

  async function handleSendSubmit(e) {
    e.preventDefault();
    if (!content.trim()) {
      setSendError('Please write a message.');
      return;
    }

    setSending(true);
    setSendError('');
    try {
      const created = await sendMessage({
        subject: subject.trim(),
        content: content.trim(),
      });
      setSubject('');
      setContent('');
      setReadFilter('all');
      setSelectedId(created.id);
      setActiveTab('inbox');
    } catch (err) {
      setSendError(err.message || 'Unable to send message.');
    } finally {
      setSending(false);
    }
  }

  async function handleSendReply(e) {
    if (e) e.preventDefault();
    if (!selectedThread || replying) return;
    const trimmed = replyText.trim();
    if (!trimmed) return;

    setReplying(true);
    setReplyError('');
    try {
      await replyToThread(selectedThread.id, trimmed);
      setReplyText('');
    } catch (err) {
      setReplyError(err.message || 'Unable to send reply.');
    } finally {
      setReplying(false);
    }
  }

  function handleReplyKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendReply();
    }
  }

  const profDisplayName = user?.fullName || user?.username || 'Professor';

  return (
    <div className="flex h-dvh overflow-hidden bg-[#F8FAFC] text-slate-900">
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      ) : null}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 bg-white transition-all duration-200 md:static ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${sidebarCollapsed ? 'md:w-20' : 'w-60'}`}
      >
        {/* Brand */}
        <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-slate-200 px-4">
          <img
            src="/qcu-logo.webp"
            alt="QCU"
            className="h-8 w-8 shrink-0 rounded-full border border-slate-200 object-cover"
          />
          {!sidebarCollapsed ? (
            <span className="text-base font-bold tracking-tight text-slate-900">QCU</span>
          ) : null}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-3" aria-label="Professor navigation">
          <button
            type="button"
            onClick={() => {
              setActiveTab('inbox');
              setMobileMenuOpen(false);
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              activeTab === 'inbox'
                ? 'bg-blue-50 text-blue-600'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
            title="Inbox"
          >
            <Inbox size={18} className="shrink-0" />
            {!sidebarCollapsed ? (
              <>
                <span className="flex-1 text-left">Inbox</span>
                {unreadCount > 0 ? (
                  <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                    {unreadCount}
                  </span>
                ) : null}
              </>
            ) : null}
          </button>

          <button
            type="button"
            onClick={openCompose}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              activeTab === 'send'
                ? 'bg-blue-50 text-blue-600'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
            title="Send Message"
          >
            <Send size={18} className="shrink-0" />
            {!sidebarCollapsed ? <span className="flex-1 text-left">Send Message</span> : null}
          </button>
        </nav>

        {/* Bottom Identity & Logout */}
        <div className="shrink-0 space-y-2 border-t border-slate-200 p-3">
          {!sidebarCollapsed ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <Monitor size={12} />
                  Signed In
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-500" title="Online" />
              </div>
              <p className="mt-1.5 truncate text-xs font-semibold text-slate-800" title={profDisplayName}>
                {profDisplayName}
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="truncate text-[11px] text-slate-500" title={user?.username}>
                  @{user?.username}
                </span>
                <TerminalBadge terminalId={terminalId} size="sm" />
              </div>
            </div>
          ) : null}

          <button
            type="button"
            onClick={signOut}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            title="Logout"
          >
            <LogOut size={17} className="shrink-0" />
            {!sidebarCollapsed ? <span>Logout</span> : null}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 md:hidden"
              aria-label="Toggle menu"
            >
              <Menu size={19} />
            </button>
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              className="hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 md:inline-flex"
              aria-label="Toggle sidebar"
            >
              <Menu size={19} />
            </button>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Faculty:</span>
              <span className="text-sm font-semibold text-slate-800">{profDisplayName}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-40 sm:w-64">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
                aria-label="Search messages"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white shadow-sm hover:opacity-90"
                aria-label="Account menu"
              >
                {getInitials(profDisplayName)}
              </button>

              {userMenuOpen ? (
                <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {profDisplayName}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {user?.email || 'Professor'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      signOut();
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100"
                  >
                    <LogOut size={15} />
                    <span>Logout</span>
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-5 sm:p-6">
          <div className="mx-auto flex h-full max-w-6xl flex-col">
            {messageError ? (
              <div
                role="alert"
                className="mb-4 flex shrink-0 items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
              >
                <AlertCircle size={16} />
                <span>{messageError}</span>
              </div>
            ) : null}

            {activeTab === 'inbox' ? (
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Inbox</h1>
                    <p className="mt-0.5 text-sm text-slate-500">
                      Messages and IT support replies for{' '}
                      <span className="font-semibold text-slate-700">{profDisplayName}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={openCompose}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                  >
                    <Send size={15} />
                    <span>Send Message</span>
                  </button>
                </div>

                {/* Two-pane Inbox + Message Box (matching Admin UI) */}
                <div className="grid min-h-[520px] flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[340px_minmax(0,1fr)]">
                  {/* Left Pane: Thread List */}
                  <section
                    aria-label="Conversations"
                    className={`flex min-h-0 flex-col border-slate-200 bg-white lg:border-r ${
                      selectedThread ? 'hidden lg:flex' : 'flex'
                    }`}
                  >
                    <div className="space-y-2.5 border-b border-slate-200 p-3.5">
                      <div className="relative">
                        <Search
                          size={14}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="text"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Search subject or message..."
                          aria-label="Search conversations"
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div
                        className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1"
                        role="tablist"
                        aria-label="Filter conversations"
                      >
                        {[
                          ['all', 'All'],
                          ['unread', 'Unread'],
                          ['read', 'Read'],
                        ].map(([key, label]) => (
                          <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-selected={readFilter === key}
                            onClick={() => setReadFilter(key)}
                            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                              readFilter === key
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
                      {filteredThreads.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center px-6 py-16 text-center">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
                            <Mail size={20} />
                          </div>
                          <p className="mt-3 text-sm font-semibold text-slate-900">
                            {activeThreads.length === 0 ? 'No messages yet' : 'No matching conversations'}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {activeThreads.length === 0
                              ? 'Send a message to IT Support to start a conversation.'
                              : 'Try changing the filter or search query.'}
                          </p>
                        </div>
                      ) : (
                        filteredThreads.map((thread) => {
                          const messages = Array.isArray(thread.messages) ? thread.messages : [];
                          const lastMessage = messages[messages.length - 1] || null;
                          const isSelected = selectedThread?.id === thread.id;
                          const responderName = getThreadResponderName(thread);
                          const previewText = lastMessage
                            ? `${lastMessage.senderRole === 'professor' ? 'You: ' : ''}${lastMessage.text}`
                            : '';

                          return (
                            <button
                              key={thread.id}
                              type="button"
                              onClick={() => handleSelectThread(thread)}
                              className={`flex w-full items-start gap-3 px-3.5 py-3.5 text-left transition-colors ${
                                isSelected
                                  ? 'border-l-[3px] border-l-blue-600 bg-blue-50/90 pl-[11px]'
                                  : thread.unreadForProf
                                    ? 'bg-blue-50/40 hover:bg-blue-50/70'
                                    : 'bg-white hover:bg-slate-50'
                              }`}
                            >
                              <span
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-800"
                                aria-hidden="true"
                              >
                                {getInitials(responderName)}
                              </span>

                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className={`truncate text-sm text-slate-900 ${
                                      thread.unreadForProf ? 'font-bold' : 'font-semibold'
                                    }`}
                                  >
                                    {responderName}
                                  </span>
                                  <span className="shrink-0 text-[11px] text-slate-400">
                                    {formatRelativeTime(thread.updatedAt)}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className={`truncate text-xs ${
                                      thread.unreadForProf
                                        ? 'font-semibold text-slate-900'
                                        : 'font-medium text-slate-700'
                                    }`}
                                  >
                                    {thread.subject || 'No subject'}
                                  </span>
                                  {thread.unreadForProf ? (
                                    <span
                                      className="h-2 w-2 shrink-0 rounded-full bg-blue-600"
                                      aria-hidden="true"
                                    />
                                  ) : null}
                                </div>

                                <p className="truncate text-xs text-slate-500">{previewText}</p>
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </section>

                  {/* Right Pane: Active Message Box */}
                  <section
                    aria-label="Conversation"
                    className={`flex min-h-0 flex-col bg-slate-50/70 ${
                      selectedThread ? 'flex' : 'hidden lg:flex'
                    }`}
                  >
                    {!selectedThread ? (
                      <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 shadow-sm">
                          <Mail size={22} />
                        </div>
                        <p className="mt-3 text-sm font-medium text-slate-600">
                          Select a conversation to view messages
                        </p>
                      </div>
                    ) : (
                      <>
                        {/* Chat Header */}
                        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-3.5">
                          <div className="min-w-0 flex-1 space-y-1">
                            <button
                              type="button"
                              onClick={() => setSelectedId(null)}
                              className="mb-1 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 lg:hidden"
                            >
                              <ChevronLeft size={14} />
                              <span>Back</span>
                            </button>

                            <h2 className="truncate text-base font-bold text-slate-900">
                              {selectedThread.subject || 'No subject'}
                            </h2>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span className="font-medium text-slate-700">
                                {getThreadResponderName(selectedThread)}
                              </span>
                              <span aria-hidden="true">•</span>
                              <span>{selectedThread.professorName || profDisplayName}</span>
                              {selectedThread.employeeId ? (
                                <>
                                  <span aria-hidden="true">•</span>
                                  <span>{selectedThread.employeeId}</span>
                                </>
                              ) : null}
                            </div>
                          </div>
                        </header>

                        {/* Chat Body */}
                        <div
                          ref={chatBodyRef}
                          className="flex flex-1 flex-col gap-3 overflow-y-auto p-5"
                        >
                          {(selectedThread.messages || []).map((msg) => {
                            const isProf = msg.senderRole === 'professor';
                            return (
                              <div
                                key={msg.id}
                                className={`flex ${isProf ? 'justify-end' : 'justify-start'}`}
                              >
                                <div
                                  className={`max-w-[82%] rounded-xl px-4 py-2.5 shadow-sm sm:max-w-[72%] ${
                                    isProf
                                      ? 'rounded-br-sm bg-blue-600 text-white'
                                      : 'rounded-bl-sm border border-slate-200 bg-white text-slate-900'
                                  }`}
                                >
                                  <div
                                    className={`mb-1 flex items-center justify-between gap-4 text-[11px] ${
                                      isProf ? 'text-blue-100' : 'text-slate-400'
                                    }`}
                                  >
                                    <span className="font-semibold">
                                      {isProf ? 'You' : msg.senderName}
                                    </span>
                                    <span>{formatMessageTime(msg.timestamp)}</span>
                                  </div>
                                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                                    {msg.text}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Reply Box */}
                        <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
                          {replyError ? (
                            <p className="mb-2 text-xs font-medium text-red-600">{replyError}</p>
                          ) : null}
                          <form onSubmit={handleSendReply} className="flex items-end gap-2.5">
                            <textarea
                              rows={2}
                              maxLength={2000}
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              onKeyDown={handleReplyKeyDown}
                              placeholder="Write a reply... (Enter to send, Shift+Enter for new line)"
                              aria-label="Reply message"
                              className="max-h-36 min-h-[44px] flex-1 resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                            />
                            <button
                              type="submit"
                              disabled={!replyText.trim() || replying}
                              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50"
                            >
                              <Send size={15} />
                              <span>{replying ? 'Sending...' : 'Send'}</span>
                            </button>
                          </form>
                        </div>
                      </>
                    )}
                  </section>
                </div>
              </div>
            ) : (
              <div className="mx-auto w-full max-w-3xl">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                      Send Message
                    </h1>
                    <p className="mt-0.5 text-sm text-slate-500">
                      Start a new conversation with IT Support as{' '}
                      <span className="font-semibold text-slate-700">{profDisplayName}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('inbox')}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Back to Inbox
                  </button>
                </div>

                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  {sendError ? (
                    <div
                      role="alert"
                      className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
                    >
                      <AlertCircle size={16} />
                      <span>{sendError}</span>
                    </div>
                  ) : null}

                  <form onSubmit={handleSendSubmit} className="space-y-4">
                    <div>
                      <label
                        htmlFor="prof-subject"
                        className="mb-1.5 block text-sm font-medium text-slate-700"
                      >
                        Subject
                      </label>
                      <input
                        id="prof-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Optional subject"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="prof-message-body"
                        className="mb-1.5 block text-sm font-medium text-slate-700"
                      >
                        Message *
                      </label>
                      <textarea
                        id="prof-message-body"
                        rows={5}
                        maxLength={2000}
                        value={content}
                        onChange={(e) => {
                          setContent(e.target.value);
                          if (sendError) setSendError('');
                        }}
                        placeholder="Write your message..."
                        className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={sending}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
                      >
                        <Send size={15} />
                        <span>{sending ? 'Sending...' : 'Send Message'}</span>
                      </button>
                    </div>
                  </form>
                </section>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
