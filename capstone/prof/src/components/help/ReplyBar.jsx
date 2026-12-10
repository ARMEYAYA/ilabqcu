import React, { useEffect, useRef, useState } from 'react';
import Icon from '../Icon';
import { useApp } from '../../store/appContext';
import { getQuickReplies } from '../../config/quickReplies';

export default function ReplyBar({
  onSendReply,
  assignedTo,
  status = 'In progress',
  isAssigned = true,
  ticketId,
  items = [],
}) {
  const [replyText, setReplyText] = useState('');
  const inputRef = useRef(null);
  const announcedKeyRef = useRef('');
  const { notify } = useApp();

  const isClosed = status === 'Closed';
  const effectiveAssigned = isAssigned && !!assignedTo && status !== 'New';

  const placeholderText = isClosed
    ? 'This help request is closed.'
    : effectiveAssigned
    ? `Reply to ${assignedTo}...`
    : 'Write a message to IT...';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isClosed) return;
    const trimmed = replyText.trim();
    if (!trimmed) return;
    onSendReply(trimmed);
    setReplyText('');
  };

  const isSendDisabled = isClosed || replyText.trim().length === 0;
  const quickReplies = replyText.length === 0
    ? getQuickReplies({ status, items })
    : [];

  useEffect(() => {
    setReplyText('');
  }, [ticketId]);

  useEffect(() => {
    if (quickReplies.length === 0) return;
    const lastMessage = [...items].reverse().find((item) => item.type === 'message');
    const key = `${ticketId}:${lastMessage?.id || ''}:${status}`;
    if (announcedKeyRef.current === key) return;
    announcedKeyRef.current = key;
    notify({ announce: 'Suggested replies available' });
  }, [ticketId, status, items, quickReplies.length, notify]);

  const handleQuickReply = (text) => {
    setReplyText(text.slice(0, 1000));
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      const length = Math.min(text.length, 1000);
      inputRef.current?.setSelectionRange(length, length);
    });
  };

  return (
    <div className="p-space-md bg-surface-container-high border-t border-outline-variant/30 flex flex-col gap-space-xs">
      {quickReplies.length > 0 && (
        <div
          role="group"
          aria-label="Suggested replies"
          className="flex flex-wrap gap-space-sm"
        >
          <span className="flex items-center gap-1 text-label-caps uppercase text-on-surface-variant">
            <Icon name="bolt" size={14} />
            Suggested replies
          </span>
          {quickReplies.map((reply) => (
            <button
              key={reply}
              type="button"
              onClick={() => handleQuickReply(reply)}
              className="px-space-md py-1.5 rounded-lg bg-surface-container-lowest text-on-surface-variant text-body-sm break-words max-w-full min-h-11 md:min-h-0 hover:text-on-surface hover:bg-surface-container-highest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/80 transition-colors"
            >
              {reply}
            </button>
          ))}
        </div>
      )}

      {/* Form Input + Send Button */}
      <form onSubmit={handleSubmit} className="flex items-center gap-space-sm">
        <input
          ref={inputRef}
          type="text"
          disabled={isClosed}
          maxLength={1000}
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder={placeholderText}
          className={`flex-1 min-h-11 px-space-md bg-surface-container-lowest text-on-surface rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-primary/80 placeholder:text-outline text-body-default ${
            isClosed ? 'opacity-60 cursor-not-allowed bg-surface-container' : ''
          }`}
        />
        <button
          type="submit"
          disabled={isSendDisabled}
          className={`h-11 px-space-lg rounded-lg text-on-primary text-headline-sm font-semibold flex items-center justify-center gap-space-xs transition-all shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/80 ${
            isSendDisabled
              ? 'bg-primary/50 cursor-not-allowed opacity-60'
              : 'bg-primary hover:opacity-95 active:scale-[0.98]'
          }`}
        >
          <Icon name="send" size={18} className="text-on-primary" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>

      {/* Footer Info Row */}
      <div className="flex justify-between items-center pt-space-xs px-1 text-body-sm select-none">
        <span className="text-outline text-body-sm">
          Direct employee thread - messages are visible to IT only
        </span>
        {effectiveAssigned && (
          <span className="text-tertiary text-label-caps font-semibold uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-tertiary shrink-0" />
            <span>{assignedTo} is online</span>
          </span>
        )}
      </div>
    </div>
  );
}
