import { useEffect, useState } from 'react';
import {
  IconBuilding,
  IconChat,
  IconClassroom,
  IconCube,
  IconFolder,
  IconHome,
  IconMenu,
  IconMonitor,
  IconReport,
  IconSearch,
  IconTag,
  IconUsers,
} from './Icons.jsx';
import { getUnreadCount, subscribe } from '../data/messagesService.js';

const navItems = [
  { key: 'dashboard', label: 'Dashboard', Icon: IconHome },
  { key: 'assets', label: 'Assets', Icon: IconCube },
  { key: 'brands', label: 'Brands', Icon: IconTag },
  { key: 'buildings', label: 'Buildings', Icon: IconBuilding },
  { key: 'categories', label: 'Categories', Icon: IconFolder },
  { key: 'classrooms', label: 'Classrooms', Icon: IconClassroom },
  { key: 'users', label: 'Users', Icon: IconUsers },
  { key: 'messages', label: 'Messages', Icon: IconChat },
  { key: 'reports', label: 'Reports', Icon: IconReport },
  { key: 'remote-support', label: 'Remote Support', Icon: IconMonitor },
  { key: 'network-diagram', label: 'Network Diagram', Icon: IconFolder },
];

export default function AdminLayout({
  activePage,
  onNavigate,
  onBackToLanding,
  globalSearch,
  onGlobalSearchChange,
  children,
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function refreshUnread() {
      const count = await getUnreadCount();
      if (active) {
        setUnreadCount(count);
      }
    }

    refreshUnread();
    const unsubscribe = subscribe(refreshUnread);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return (
    <div className={`admin-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {mobileMenuOpen ? (
        <div className="mobile-backdrop" onClick={() => setMobileMenuOpen(false)} />
      ) : null}

      <aside className={`admin-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <button
            type="button"
            className="sidebar-brand-btn"
            onClick={() => onNavigate('dashboard')}
            title="QCU Dashboard"
          >
            <img src="/images/cropped-logo.webp" alt="QCU" className="sidebar-logo" />
            {!sidebarCollapsed ? <span className="sidebar-brand-text">QCU</span> : null}
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Sidebar navigation">
          {navItems.map(({ key, label, Icon }) => {
            const active = activePage === key;
            return (
              <button
                key={key}
                type="button"
                className={`sidebar-nav-item ${active ? 'active' : ''}`}
                onClick={() => {
                  onNavigate(key);
                  setMobileMenuOpen(false);
                }}
                title={label}
              >
                <span className="sidebar-nav-icon">
                  <Icon size={20} />
                </span>
                {!sidebarCollapsed ? (
                  <span className="sidebar-nav-label">{label}</span>
                ) : null}
                {key === 'messages' && unreadCount > 0 ? (
                  <span
                    className={`sidebar-unread-badge ${sidebarCollapsed ? 'sidebar-unread-badge-compact' : ''}`}
                    aria-label={`${unreadCount} unread messages`}
                  >
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn mobile-only-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle mobile menu"
            >
              <IconMenu size={20} />
            </button>
            <button
              type="button"
              className="icon-btn desktop-only-btn"
              onClick={() => setSidebarCollapsed((v) => !v)}
              aria-label="Collapse sidebar"
            >
              <IconMenu size={20} />
            </button>
          </div>

          <div className="topbar-right">
            <div className="topbar-search">
              <span className="search-icon">
                <IconSearch size={15} />
              </span>
              <input
                type="text"
                placeholder="Search"
                value={globalSearch}
                onChange={(e) => onGlobalSearchChange(e.target.value)}
                aria-label="Global search"
              />
            </div>

            <div className="dropdown-anchor">
              <button
                type="button"
                className="avatar-btn"
                onClick={() => setUserMenuOpen((v) => !v)}
                aria-label="User menu"
                title="Test User"
              >
                TU
              </button>
              {userMenuOpen ? (
                <div className="popover-panel popover-narrow">
                  <div className="user-menu-info">
                    <strong>Test User</strong>
                    <span>test@example.com</span>
                  </div>
                  <div className="user-menu-actions">
                    <button
                      type="button"
                      className="menu-item-btn"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onBackToLanding();
                      }}
                    >
                      Back to Landing Page
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
