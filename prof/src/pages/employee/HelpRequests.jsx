// Chat kept by team decision (deviates from briefing section 4).
import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import PageActionBar from '../../components/help/PageActionBar';
import NewRequestDrawer from '../../components/help/NewRequestDrawer';
import TicketList from '../../components/help/TicketList';
import TicketThread from '../../components/help/TicketThread';
import { useApp, ENABLE_DEMO_AUTOREPLY } from '../../store/appContext';
import { notifyIT } from '../../services/helpRequestService';
import Icon from '../../components/Icon';

export default function HelpRequests() {
  const location = useLocation();
  const { tickets, addHelpRequest, addMessageToTicket, notify, setDraft, now } = useApp();

  const [selectedTicketId, setSelectedTicketId] = useState(
    location.state?.selectedTicketId || location.state?.selectedId || 'TK-9402'
  );

  // CLOSED by default per requirement C1. Opens if route state has openDrawer: true
  const [isDrawerOpen, setIsDrawerOpen] = useState(
    Boolean(location.state?.openDrawer)
  );
  const [listFilter, setListFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (location.state?.openDrawer !== undefined) {
      setIsDrawerOpen(location.state.openDrawer);
    }
    const incomingId = location.state?.selectedTicketId || location.state?.selectedId;
    if (incomingId) {
      setSelectedTicketId(incomingId);
    }
  }, [location.state]);

  // Active selected ticket
  const visibleTickets = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return tickets.filter((ticket) => {
      const filterMatch = listFilter === 'all'
        || (listFilter === 'open' && ['New', 'In progress'].includes(ticket.status))
        || (listFilter === 'resolved' && ['Resolved', 'Closed'].includes(ticket.status));
      const searchMatch = !needle || `${ticket.title} ${ticket.id}`.toLowerCase().includes(needle);
      return filterMatch && searchMatch;
    });
  }, [tickets, listFilter, search]);

  const activeTicket = visibleTickets.find((ticket) => ticket.id === selectedTicketId) || null;

  useEffect(() => {
    if (visibleTickets.length > 0 && !visibleTickets.some((ticket) => ticket.id === selectedTicketId)) {
      setSelectedTicketId(visibleTickets[0].id);
    }
  }, [visibleTickets, selectedTicketId]);

  const handleToggleDrawer = () => {
    setIsDrawerOpen((prev) => !prev);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };

  const handleCreateRequest = (newRequestData) => {
    const nextNum = 9431 + (tickets.length - 3);
    const newId = `TK-${nextNum}`;
    const newTicket = {
      id: newId,
      number: `#${newId}`,
      status: 'New',
      title: newRequestData.title,
      subtitleMeta: null,
      assignedTo: null,
      assignedRole: null,
      items: [
        {
          id: `e-${now.getTime()}`,
          type: 'event',
          icon: 'check_circle',
          colorClass: 'text-tertiary',
          text: 'Help request sent by Elena Vance',
          created_at: now.toISOString(),
        },
        {
          id: `m-${now.getTime()}`,
          type: 'message',
          help_request_id: newId,
          sender: 'employee',
          author_id: 'elena',
          author: 'Elena Vance',
          initials: 'EV',
          text: newRequestData.description,
          visible_to_employee: true,
          created_at: now.toISOString(),
        },
      ],
    };

    addHelpRequest(newTicket);
    setSelectedTicketId(newId);
    setIsDrawerOpen(false);

    // Toast notification per requirement C5 (bottom-right card, 4s duration)
    // addHelpRequest is the centralized notify call for this action.
  };

  const handleSendReply = (replyText) => {
    if (!activeTicket) return;

    const userMsg = {
      id: `m-${now.getTime()}`,
      type: 'message',
      help_request_id: activeTicket.id,
      sender: 'employee',
      author_id: 'elena',
      author: 'Elena Vance',
      initials: 'EV',
      text: replyText,
      visible_to_employee: true,
      created_at: now.toISOString(),
    };

    // Store in shared store
    addMessageToTicket(activeTicket.id, userMsg);

    // Call placeholder IT notification service per requirement E1
    notifyIT(activeTicket.number);

    // Simulated IT auto-reply (only if assigned) per requirement E2
    if (ENABLE_DEMO_AUTOREPLY && activeTicket.assignedTo && activeTicket.status !== 'New') {
      const assignedName = activeTicket.assignedTo;
      const assignedRole = activeTicket.assignedRole || 'Technician';
      const initials = assignedName
        .split(' ')
        .map((n) => n[0])
        .join('');

      setTimeout(() => {
        const itReply = {
          id: `m-tech-${now.getTime()}`,
          type: 'message',
          help_request_id: activeTicket.id,
          sender: 'technician',
          author_id: assignedName.toLowerCase().split(' ')[0],
          author: assignedName,
          role: assignedRole,
          initials: initials,
          text: 'Thanks Elena, I received your message. I will update you here shortly.',
          visible_to_employee: true,
          created_at: now.toISOString(),
        };

        addMessageToTicket(activeTicket.id, itReply);

        // Prepend notice if employee is looking at another thread
        if (selectedTicketId !== activeTicket.id) {
          notify({
            toast: 'IT replied to your help request.',
            announce: `${assignedName} replied to help request ${activeTicket.number}.`,
            notice: {
              type: 'help_request',
              title: `${assignedName} replied on help request ${activeTicket.number}`,
              text: 'Thanks Elena, I received your message. I will update you here shortly.',
              link: { to: '/employee/help-requests', state: { selectedId: activeTicket.id } },
            },
          });
        }
      }, 1400);
    }
  };

  return (
    <div className="max-w-[1020px] mx-auto w-full flex flex-col gap-space-xl relative">
      {/* C1. Action Bar */}
      <PageActionBar onToggleDrawer={handleToggleDrawer} />

      {/* C2. New Request Drawer (Closed by default) */}
      <NewRequestDrawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        onCancel={() => { setDraft({ title: '', description: '' }); handleCloseDrawer(); }}
        onSubmit={handleCreateRequest}
      />

      {/* C3. Two-Column Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl">
        {/* Left Column: Tickets List */}
        <div className="lg:col-span-5">
          <div className="mb-space-md rounded-lg bg-surface-container-lowest p-space-xs flex gap-space-xs">
            {[['all', 'All'], ['open', 'Open'], ['resolved', 'Resolved']].map(([value, label]) => (
              <button key={value} type="button" aria-pressed={listFilter === value} onClick={() => setListFilter(value)} className={`flex-1 rounded-md py-space-xs text-body-sm ${listFilter === value ? 'bg-surface-container-high text-on-surface' : 'text-on-surface-variant'}`}>{label}</button>
            ))}
          </div>
          <div className="relative mb-space-md">
            <Icon name="search" size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by concern or #TK number..." className="w-full h-9 pl-10 pr-9 rounded-lg bg-surface-container-lowest border-none text-body-sm" />
            {search && <button type="button" aria-label="Clear filters" onClick={() => setSearch('')} className="absolute right-1 top-0 min-h-9 min-w-9"><Icon name="close" size={16} /></button>}
          </div>
          <TicketList
            tickets={visibleTickets}
            selectedTicketId={selectedTicketId}
            onSelectTicket={setSelectedTicketId}
          />
          {visibleTickets.length === 0 && <div className="text-center text-body-sm text-on-surface-variant mt-space-md">No help requests match. <button type="button" onClick={() => { setSearch(''); setListFilter('all'); }} className="text-primary">Clear filters</button></div>}
        </div>

        {/* Right Column: Ticket Thread */}
        <div className="lg:col-span-7">
          <TicketThread
            ticket={activeTicket}
            onSendReply={handleSendReply}
          />
        </div>
      </div>
    </div>
  );
}
