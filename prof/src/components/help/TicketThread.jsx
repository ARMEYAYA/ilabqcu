import React, { useRef, useEffect } from 'react';
import ThreadHeader from './ThreadHeader';
import EventPill from './EventPill';
import MessageBubble from './MessageBubble';
import ReplyBar from './ReplyBar';
import Icon from '../Icon';

export default function TicketThread({ ticket, onSendReply }) {
  const streamRef = useRef(null);

  // Scroll to bottom whenever ticket loads, changes, or message appends per requirement C & D2
  useEffect(() => {
    const scrollToBottom = () => {
      if (streamRef.current) {
        streamRef.current.scrollTop = streamRef.current.scrollHeight;
      }
    };

    scrollToBottom();
    const timer = setTimeout(scrollToBottom, 60);
    return () => clearTimeout(timer);
  }, [ticket?.id, ticket?.items]);

  if (!ticket) return (
    <section className="min-h-[560px] rounded-xl bg-surface-container flex flex-col items-center justify-center text-center p-space-lg">
      <Icon name="forum" size={28} className="text-outline" />
      <p className="text-body-default text-on-surface-variant mt-space-sm">Select a help request to see its replies.</p>
    </section>
  );

  // Filter notes to only those visible to the employee per requirement D4
  const visibleItems = (ticket.items || []).filter((item) => {
    if (item.type === 'message') {
      return item.visible_to_employee !== false;
    }
    return true;
  });

  return (
    <section className="flex flex-col bg-surface-container rounded-xl overflow-hidden shadow-xl min-h-[560px]">
      {/* Header */}
      <ThreadHeader ticket={ticket} />

      {/* Message Stream */}
      <div
        ref={streamRef}
        className="flex-1 p-space-lg flex flex-col gap-space-lg overflow-y-auto max-h-[460px] bg-surface-container"
      >
        {visibleItems.map((item) => {
          if (item.type === 'event') {
            return (
              <EventPill
                key={item.id}
                icon={item.icon}
                colorClass={item.colorClass}
                text={item.text}
                createdAt={item.created_at}
              />
            );
          }
          return <MessageBubble key={item.id} message={item} />;
        })}
      </div>

      {/* Reply Bar */}
      <ReplyBar
        assignedTo={ticket.assignedTo}
        status={ticket.status}
        isAssigned={!!ticket.assignedTo && ticket.status !== 'New'}
        ticketId={ticket.id}
        items={ticket.items}
        onSendReply={onSendReply}
      />
    </section>
  );
}
