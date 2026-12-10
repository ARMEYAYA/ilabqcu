import React, { useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import Icon from './Icon';
import { useApp } from '../store/appContext';
import useTheme from '../hooks/useTheme';
import { REMOTE_SUPPORT_COPY } from './constants/remoteSupportCopy';
import { formatRelative, groupLabel } from '../utils/time';
import usePopover from '../hooks/usePopover';

export default function Navbar() {
  const navigate = useNavigate();
  const { notices, unreadCount, markAllNoticesRead, markNoticeRead, resetDemo, now, device, computerState } = useApp();
  const { preference, setTheme } = useTheme();

  const bellRef = useRef(null);
  const avatarRef = useRef(null);
  const helpRef = useRef(null);
  const menuRef = useRef(null);
  const bellContentRef = useRef(null);
  const avatarContentRef = useRef(null);
  const helpContentRef = useRef(null);
  const menuContentRef = useRef(null);
  const bellPopover = usePopover('bell', bellRef, bellContentRef);
  const avatarPopover = usePopover('avatar', avatarRef, avatarContentRef);
  const helpPopover = usePopover('help', helpRef, helpContentRef);
  const menuPopover = usePopover('mobile-menu', menuRef, menuContentRef);
  const isBellOpen = bellPopover.isOpen;
  const isAvatarOpen = avatarPopover.isOpen;
  const isHelpOpen = helpPopover.isOpen;
  const isMenuOpen = menuPopover.isOpen;

  const navItems = [
    { name: 'Home', path: '/employee/home' },
    { name: 'My Help Requests', path: '/employee/help-requests' },
    { name: 'My Remote Session History', path: '/employee/session-history' },
  ];

  const handleNotificationClick = (notice) => {
    bellPopover.close();
    markNoticeRead(notice.id);
    if (notice.link) {
      navigate(notice.link.to, { state: notice.link.state });
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface/90 backdrop-blur-md shadow-header">
      <div className="h-14 max-w-7xl mx-auto px-margin flex items-center justify-between">
        {/* Left: Brand + Nav */}
        <div className="flex items-center gap-space-xl">
          {/* Brand */}
          <NavLink
            to="/employee/home"
            className="flex flex-col select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
          >
            <span className="text-headline-sm text-primary tracking-wide leading-none font-semibold">
              VISTA-NET
            </span>
            <span className="text-label-caps text-on-surface-variant uppercase mt-space-xs leading-none">
              Victoria Sports Tower
            </span>
          </NavLink>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-space-sm p-space-xs rounded-xl bg-surface-container-lowest/60">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `px-space-md py-space-xs rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isActive
                      ? 'bg-surface-container-high text-on-surface text-body-medium'
                      : 'text-body-default text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>
          <button ref={menuRef} type="button" aria-label="Open menu" aria-expanded={isMenuOpen} aria-controls="mobile-navigation" onClick={menuPopover.toggle} className="md:hidden p-space-xs rounded-lg text-on-surface-variant hover:bg-surface-container-high">
            <Icon name={isMenuOpen ? 'close' : 'menu'} size={20} />
          </button>
        </div>

        {/* Right: Notification, Role Chip, Avatar */}
        <div className="flex items-center gap-space-lg">
          <ThemeQuickToggle />
          <div className="relative">
            <button ref={helpRef} type="button" aria-label="How remote support works" aria-expanded={isHelpOpen} aria-controls="remote-support-help" onClick={helpPopover.toggle} className="min-h-11 min-w-11 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high">
              <Icon name="help" size={20} />
            </button>
            {isHelpOpen && (
              <div ref={helpContentRef} id="remote-support-help" className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-surface-container-high rounded-xl shadow-xl ring-1 ring-outline-variant/40 p-space-lg z-50">
                <h2 className="text-headline-sm font-semibold">How remote support works</h2>
                <div className="mt-space-md space-y-space-sm">
                  {REMOTE_SUPPORT_COPY.map((line) => <p key={line} className="text-body-sm text-on-surface-variant"><Icon name="check_circle" size={16} className="text-tertiary inline mr-2" />{line}</p>)}
                </div>
              </div>
            )}
          </div>
          {/* Bell Container */}
          <div className="relative">
            <button ref={bellRef}
              type="button"
              aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
              aria-expanded={isBellOpen}
              aria-controls="notifications-dropdown"
              onClick={bellPopover.toggle}
              className="relative p-space-xs rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Icon name="notifications" size={20} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" />
              )}
            </button>

            {/* Notifications Dropdown */}
            {isBellOpen && (
              <div ref={bellContentRef} id="notifications-dropdown" className="absolute right-0 mt-2 w-80 bg-surface-container-high border border-outline-variant/30 rounded-xl shadow-xl z-50 p-space-md flex flex-col gap-space-sm">
                {/* Header */}
                <div className="flex items-center justify-between pb-space-xs border-b border-outline-variant/30 select-none">
                  <span className="text-headline-sm font-semibold text-on-surface">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNoticesRead}
                      className="text-primary text-body-sm hover:underline font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                {/* Notices List */}
                <div className="flex flex-col gap-space-xs max-h-72 overflow-y-auto pr-1">
                  {notices.length > 0 ? (
                    <>
                      {['Today', 'Earlier'].map((group) => {
                        const items = notices.slice(0, 10).filter((notice) => groupLabel(notice.createdAt, now) === group);
                        if (!items.length) return null;
                        return (
                          <div key={group} className="flex flex-col gap-space-xs">
                            <div className="sticky top-0 z-10 bg-surface-container-high px-1 py-1 text-label-caps uppercase text-on-surface-variant">{group}</div>
                            {items.map((n) => {
                              const style = n.type === 'help_request'
                                ? { icon: 'support_agent', tile: 'bg-primary/10 text-primary' }
                                : n.type === 'permission'
                                ? { icon: 'verified_user', tile: 'bg-tertiary/10 text-tertiary' }
                                : { icon: 'desktop_windows', tile: 'bg-secondary/10 text-secondary' };
                              return (
                                <div
                                  key={n.id}
                                  role={n.link ? 'link' : undefined}
                                  onClick={() => { handleNotificationClick(n); }}
                                  className={`p-space-sm rounded-lg flex items-start gap-space-sm transition-colors cursor-pointer hover:bg-surface-container-highest ${
                                    !n.read ? 'bg-surface-container/60' : ''
                                  }`}
                                >
                                  <div className={`w-7 h-7 rounded-lg ${style.tile} flex items-center justify-center shrink-0 mt-0.5 select-none`}>
                                    <Icon name={style.icon} size={16} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-1">
                                      <span className={!n.read ? 'text-body-sm font-medium text-on-surface truncate' : 'text-body-sm text-on-surface truncate'}>
                                        {n.title}
                                      </span>
                                      {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />}
                                    </div>
                                    <p className="text-body-sm text-on-surface-variant truncate mt-0.5">{n.text}</p>
                                    <span className="text-code-sm text-outline font-code mt-0.5 block">{formatRelative(n.createdAt, now)}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })}
                      {notices.length > 10 && (
                        <div className="text-body-sm text-on-surface-variant text-center pt-space-xs">Showing your latest 10 updates.</div>
                      )}
                    </>
                  ) : (
                    <div className="py-space-md text-center text-body-sm text-on-surface-variant">No updates yet.</div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Employee Chip */}
          <span className="employee-chip text-label-caps text-secondary bg-secondary-container/30 px-space-sm py-0.5 rounded-full select-none font-semibold uppercase tracking-wider">
            Employee
          </span>

          {/* Avatar Container */}
          <div className="relative" ref={avatarRef}>
            <button
              type="button"
              aria-label="User profile menu"
              aria-expanded={isAvatarOpen}
              aria-controls="avatar-dropdown"
              onClick={avatarPopover.toggle}
              className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary select-none shadow-sm cursor-pointer hover:opacity-95 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Icon name="person" size={18} className="text-on-primary" />
            </button>

            {/* Avatar Dropdown */}
            {isAvatarOpen && (
              <div ref={avatarContentRef} id="avatar-dropdown" className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] bg-surface-container-high border border-outline-variant/30 rounded-xl shadow-xl z-50 p-space-sm flex flex-col gap-space-xs select-none">
                <div className="px-space-sm py-1.5 flex flex-col">
                  <span className="text-body-medium font-semibold text-on-surface">
                    Elena Vance
                  </span>
                  <span className="text-label-caps text-on-surface-variant uppercase tracking-wider mt-0.5">
                    Employee
                  </span>
                </div>

                <div className="h-px w-full bg-outline-variant/30 my-0.5" />

                {computerState === 'unlinked' ? (
                  <div className="px-space-sm py-space-sm flex items-start gap-space-sm">
                    <Icon name="laptop_mac" size={20} className="text-primary shrink-0" />
                    <div>
                      <p className="text-body-default font-semibold text-on-surface">No computer assigned</p>
                      <p className="text-body-sm text-on-surface-variant mt-0.5">Ask IT to link your computer to your account.</p>
                    </div>
                  </div>
                ) : (
                  <div className="px-space-sm py-space-sm flex flex-col gap-space-xs">
                    <div className="flex items-center justify-between gap-space-sm">
                      <span className="text-label-caps text-on-surface-variant uppercase">My Computer</span>
                      <span className={`inline-flex items-center gap-1 text-label-caps ${computerState === 'online' ? 'text-tertiary' : 'text-on-surface-variant'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${computerState === 'online' ? 'bg-tertiary' : 'bg-outline'}`} />
                        {computerState === 'online' ? 'Online' : 'Offline'}
                      </span>
                    </div>
                    <div>
                      <p className="text-headline-sm font-semibold text-on-surface">{device.name}</p>
                      <p className="text-body-sm text-on-surface-variant">{device.model} • {device.specs}</p>
                    </div>
                    <p className="text-code-sm text-outline font-code">{device.hostOs}</p>
                    <div className="flex items-center gap-1.5 text-body-sm text-on-surface-variant">
                      <Icon name="location_on" size={16} className="text-primary shrink-0" />
                      <span>{device.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-code-sm text-tertiary font-code">
                      <Icon name="verified_user" size={16} />
                      <span>Remote support agent: {device.agentStatus}</span>
                    </div>
                  </div>
                )}

                <div className="h-px w-full bg-outline-variant/30 my-0.5" />

                <div className="px-space-sm py-space-xs">
                  <span className="text-label-caps text-on-surface-variant uppercase">Theme</span>
                  <div className="mt-space-xs flex items-center gap-space-xs rounded-lg bg-surface-container-lowest p-space-xs">
                    {[
                      ['light', 'light_mode'],
                      ['dark', 'dark_mode'],
                      ['system', 'desktop_windows'],
                    ].map(([value, icon]) => (
                      <button key={value} type="button" aria-pressed={preference === value} onClick={() => setTheme(value)} className={`flex-1 rounded-md p-space-xs text-on-surface-variant ${preference === value ? 'bg-surface-container-high text-on-surface' : ''}`}>
                        <Icon name={icon} size={16} />
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>
      </div>
      {isMenuOpen && (
        <nav ref={menuContentRef} id="mobile-navigation" className="md:hidden mx-4 mb-2 p-space-xs rounded-xl bg-surface-container-high shadow-xl flex flex-col gap-space-xs">
          {navItems.map((item) => (
            <NavLink key={item.name} to={item.path} onClick={() => menuPopover.close()} className={({ isActive }) => `px-space-md py-space-sm rounded-lg text-body-default ${isActive ? 'bg-surface-container-highest text-on-surface' : 'text-on-surface-variant'}`}>
              {item.name}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

function ThemeQuickToggle() {
  const { effectiveTheme, toggleTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';
  return (
    <button type="button" aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggleTheme} className="theme-quick-toggle p-space-xs rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/80">
      <Icon name={isDark ? 'light_mode' : 'dark_mode'} size={20} />
    </button>
  );
}
