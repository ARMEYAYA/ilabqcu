import { useMemo, useState } from 'react';
import Modal from './Modal.jsx';
import {
  IconCheckCircle,
  IconDownload,
  IconEdit,
  IconLock,
  IconPlus,
  IconSearch,
  IconTrash,
  IconWarning,
} from './Icons.jsx';

const SAMPLE_SITES = [
  {
    id: 'site-1',
    domain: 'example-games.com',
    category: 'Games',
    scope: 'All classrooms',
    schedule: 'Always',
    status: 'Active',
    addedBy: 'Admin',
    dateAdded: 'Dec 08, 2026',
  },
  {
    id: 'site-2',
    domain: 'video-example.net',
    category: 'Streaming',
    scope: 'Main Building',
    schedule: 'Mon-Fri 8:00-12:00',
    status: 'Active',
    addedBy: 'IT Staff',
    dateAdded: 'Dec 07, 2026',
  },
  {
    id: 'site-3',
    domain: 'social-sample.test',
    category: 'Social media',
    scope: 'Room 502',
    schedule: 'Mon-Fri 8:00-16:00',
    status: 'Paused',
    addedBy: 'Admin',
    dateAdded: 'Dec 05, 2026',
  },
  {
    id: 'site-4',
    domain: 'arcade-demo.example',
    category: 'Games',
    scope: 'Selected terminals',
    schedule: 'Always',
    status: 'Active',
    addedBy: 'IT Staff',
    dateAdded: 'Dec 04, 2026',
  },
  {
    id: 'site-5',
    domain: 'streaming-sample.test',
    category: 'Streaming',
    scope: 'Science Building',
    schedule: 'Mon-Fri 13:00-17:00',
    status: 'Active',
    addedBy: 'Admin',
    dateAdded: 'Dec 02, 2026',
  },
  {
    id: 'site-6',
    domain: 'chat-demo.example',
    category: 'Social media',
    scope: 'All classrooms',
    schedule: 'Always',
    status: 'Paused',
    addedBy: 'IT Staff',
    dateAdded: 'Nov 29, 2026',
  },
  {
    id: 'site-7',
    domain: 'downloads-sample.test',
    category: 'Downloads',
    scope: 'Room 301',
    schedule: 'Mon-Fri 8:00-16:00',
    status: 'Active',
    addedBy: 'Admin',
    dateAdded: 'Nov 27, 2026',
  },
  {
    id: 'site-8',
    domain: 'video-games.example',
    category: 'Games',
    scope: 'Selected terminals',
    schedule: 'Always',
    status: 'Active',
    addedBy: 'IT Staff',
    dateAdded: 'Nov 25, 2026',
  },
];

const RECENT_ATTEMPTS = [
  { terminal: 'TCP-01', domain: 'example-games.com', time: 'Today, 10:42 AM' },
  { terminal: 'TCP-04', domain: 'video-example.net', time: 'Today, 10:18 AM' },
  { terminal: 'TCP-08', domain: 'arcade-demo.example', time: 'Today, 9:56 AM' },
  { terminal: 'TCP-02', domain: 'social-sample.test', time: 'Today, 9:31 AM' },
  { terminal: 'TCP-11', domain: 'streaming-sample.test', time: 'Today, 8:47 AM' },
];

const SUMMARY_CARDS = [
  { label: 'Total Blocked Sites', value: '8', detail: 'Across all scopes', Icon: IconLock, tone: 'tone-info' },
  { label: 'Active Rules', value: '6', detail: 'Currently enabled', Icon: IconCheckCircle, tone: 'tone-success' },
  { label: 'Blocked Attempts Today', value: '136', detail: 'Across lab terminals', Icon: IconWarning, tone: 'tone-warning' },
  { label: 'Scheduled Rules', value: '4', detail: 'Run at set times', Icon: IconDownload, tone: 'tone-info' },
];

function StatusBadge({ status }) {
  return (
    <span className={`badge ${status === 'Active' ? 'badge-success' : 'badge-secondary'}`}>
      {status}
    </span>
  );
}

export default function BlockedSitesPage() {
  const [sites] = useState(SAMPLE_SITES);
  const [search, setSearch] = useState('');
  const [scopeFilter, setScopeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState(['site-2']);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const filteredSites = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sites.filter((site) => {
      const matchesSearch =
        !query ||
        [site.domain, site.category, site.scope, site.addedBy]
          .join(' ')
          .toLowerCase()
          .includes(query);
      const matchesScope = scopeFilter === 'all' || site.scope === scopeFilter;
      const matchesStatus = statusFilter === 'all' || site.status === statusFilter;
      const matchesCategory = categoryFilter === 'all' || site.category === categoryFilter;
      return matchesSearch && matchesScope && matchesStatus && matchesCategory;
    });
  }, [sites, search, scopeFilter, statusFilter, categoryFilter]);

  function toggleSelected(id) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((selectedId) => selectedId !== id) : [...current, id],
    );
  }

  function toggleAllVisible() {
    const visibleIds = filteredSites.map((site) => site.id);
    const allVisibleSelected = visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])],
    );
  }

  const allVisibleSelected =
    filteredSites.length > 0 && filteredSites.every((site) => selectedIds.includes(site.id));

  return (
    <div className="page-stack blocked-sites-page">
      <style>{`
        .blocked-sites-page .blocked-header {
          align-items: flex-start;
        }
        .blocked-sites-page .blocked-header-copy {
          min-width: 240px;
        }
        .blocked-sites-page .blocked-header-copy .page-subtitle {
          margin: 6px 0 0;
        }
        .blocked-sites-page .blocked-summary .stat-card {
          min-height: 126px;
        }
        .blocked-sites-page .blocked-stat-icon {
          float: right;
          color: #64748b;
        }
        .blocked-sites-page .blocked-toolbar {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          padding: 16px 20px;
          border-bottom: 1px solid var(--admin-border);
        }
        .blocked-sites-page .blocked-search {
          flex: 1 1 240px;
          min-width: 190px;
        }
        .blocked-sites-page .blocked-toolbar .form-control {
          width: auto;
          min-width: 130px;
        }
        .blocked-sites-page .blocked-toolbar-actions {
          display: flex;
          gap: 8px;
          margin-left: auto;
        }
        .blocked-sites-page .blocked-selected-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          padding: 11px 20px;
          background: #eff6ff;
          border-bottom: 1px solid #bfdbfe;
          color: #1e40af;
          font-size: 0.875rem;
        }
        .blocked-sites-page .blocked-selected-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .blocked-sites-page .blocked-table-wrap {
          overflow-x: auto;
        }
        .blocked-sites-page .blocked-table {
          min-width: 1120px;
        }
        .blocked-sites-page .blocked-table th,
        .blocked-sites-page .blocked-table td {
          white-space: nowrap;
        }
        .blocked-sites-page .blocked-table .domain-cell {
          color: #1d4ed8;
          font-weight: 600;
        }
        .blocked-sites-page .blocked-table .row-actions {
          gap: 5px;
        }
        .blocked-sites-page .blocked-table .btn-sm {
          padding: 5px 8px;
        }
        .blocked-sites-page .blocked-bottom-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(300px, 0.85fr);
          gap: 16px;
          align-items: start;
        }
        .blocked-sites-page .blocked-panel {
          padding: 20px;
        }
        .blocked-sites-page .blocked-panel h2 {
          margin: 0;
          color: var(--admin-text);
          font-size: 1rem;
        }
        .blocked-sites-page .blocked-panel-description {
          margin: 5px 0 16px;
          color: var(--admin-muted);
          font-size: 0.85rem;
        }
        .blocked-sites-page .url-test-row {
          display: flex;
          gap: 8px;
        }
        .blocked-sites-page .url-test-row .form-control {
          min-width: 0;
          flex: 1;
        }
        .blocked-sites-page .url-test-results {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          margin-top: 14px;
        }
        .blocked-sites-page .url-test-result {
          padding: 11px 12px;
          border: 1px solid var(--admin-border);
          border-radius: 8px;
          font-size: 0.82rem;
        }
        .blocked-sites-page .url-test-result strong,
        .blocked-sites-page .url-test-result span {
          display: block;
        }
        .blocked-sites-page .url-test-result span {
          margin-top: 4px;
          color: var(--admin-muted);
        }
        .blocked-sites-page .url-test-result.is-blocked {
          border-color: #fecaca;
          background: #fef2f2;
          color: #b91c1c;
        }
        .blocked-sites-page .url-test-result.is-allowed {
          border-color: #a7f3d0;
          background: #ecfdf5;
          color: #047857;
        }
        .blocked-sites-page .attempt-list {
          display: grid;
        }
        .blocked-sites-page .attempt-row {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 0;
          border-bottom: 1px solid #f1f5f9;
          font-size: 0.85rem;
        }
        .blocked-sites-page .attempt-row:last-child {
          border-bottom: 0;
          padding-bottom: 0;
        }
        .blocked-sites-page .attempt-domain {
          display: block;
          margin-top: 3px;
          color: var(--admin-muted);
          font-size: 0.78rem;
        }
        .blocked-sites-page .attempt-time {
          color: var(--admin-muted);
          text-align: right;
          white-space: nowrap;
        }
        .blocked-sites-page .blocked-note {
          margin: 0;
          color: var(--admin-muted);
          font-size: 0.82rem;
        }
        .blocked-sites-page .blocked-empty {
          padding: 36px 20px;
          color: var(--admin-muted);
          text-align: center;
        }
        .blocked-sites-page .blocked-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          padding: 12px 20px;
          border-top: 1px solid var(--admin-border);
          color: var(--admin-muted);
          font-size: 0.82rem;
        }
        .blocked-sites-page .blocked-pagination-pages {
          display: flex;
          gap: 4px;
        }
        .blocked-sites-page .blocked-modal-hint {
          margin: -6px 0 0;
          color: var(--admin-muted);
          font-size: 0.78rem;
        }
        .blocked-sites-page .blocked-form-stack {
          display: grid;
          gap: 14px;
        }
        .blocked-sites-page button:focus-visible,
        .blocked-sites-page input:focus-visible,
        .blocked-sites-page select:focus-visible,
        .blocked-sites-page textarea:focus-visible {
          outline: 3px solid rgba(37, 99, 235, 0.35);
          outline-offset: 2px;
        }
        @media (max-width: 800px) {
          .blocked-sites-page .blocked-bottom-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 560px) {
          .blocked-sites-page .url-test-results {
            grid-template-columns: 1fr;
          }
          .blocked-sites-page .blocked-panel {
            padding: 16px;
          }
          .blocked-sites-page .blocked-toolbar-actions {
            margin-left: 0;
          }
        }
      `}</style>

      <div className="page-header-row blocked-header">
        <div className="blocked-header-copy">
          <h1 className="page-title">Blocked Sites</h1>
          <p className="page-subtitle">Manage websites blocked on lab computers by domain name</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => setAddModalOpen(true)}>
            <IconPlus size={16} /> Add Site
          </button>
        </div>
      </div>

      <section className="stats-grid blocked-summary" aria-label="Blocked sites summary">
        {SUMMARY_CARDS.map(({ label, value, detail, Icon, tone }) => (
          <div className="card stat-card" key={label}>
            <span className="blocked-stat-icon"><Icon size={18} /></span>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
            <div className={`stat-desc ${tone}`}><span>{detail}</span></div>
          </div>
        ))}
      </section>

      <section className="card" aria-label="Blocked sites list">
        <div className="blocked-toolbar">
          <div className="search-input-wrap blocked-search">
            <span className="search-icon"><IconSearch size={15} /></span>
            <input
              type="search"
              className="search-input"
              placeholder="Search domains..."
              aria-label="Search blocked sites"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select
            className="form-control"
            aria-label="Filter by scope"
            value={scopeFilter}
            onChange={(event) => setScopeFilter(event.target.value)}
          >
            <option value="all">All scopes</option>
            <option>All classrooms</option>
            <option>Main Building</option>
            <option>Science Building</option>
            <option>Room 502</option>
            <option>Room 301</option>
            <option>Selected terminals</option>
          </select>
          <select
            className="form-control"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">All statuses</option>
            <option>Active</option>
            <option>Paused</option>
          </select>
          <select
            className="form-control"
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="all">All categories</option>
            <option>Games</option>
            <option>Streaming</option>
            <option>Social media</option>
            <option>Downloads</option>
          </select>
          <div className="blocked-toolbar-actions">
            <button type="button" className="btn btn-outline btn-sm">
              <IconPlus size={14} /> Import
            </button>
            <button type="button" className="btn btn-info btn-sm">
              <IconDownload size={14} /> Export
            </button>
          </div>
        </div>

        {selectedIds.length > 0 ? (
          <div className="blocked-selected-bar">
            <span>{selectedIds.length} site selected</span>
            <div className="blocked-selected-actions">
              <button type="button" className="btn btn-outline btn-sm">Pause selected</button>
              <button type="button" className="btn btn-danger btn-sm">Delete selected</button>
              <button type="button" className="text-link-btn" onClick={() => setSelectedIds([])}>
                Clear selection
              </button>
            </div>
          </div>
        ) : null}

        {filteredSites.length === 0 ? (
          <div className="blocked-empty">
            <IconLock size={24} />
            <p>No blocked sites match your search or filters.</p>
          </div>
        ) : (
          <div className="blocked-table-wrap">
            <table className="data-table blocked-table">
              <thead>
                <tr>
                  <th className="col-checkbox">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleAllVisible}
                      aria-label="Select all visible sites"
                    />
                  </th>
                  <th>Domain</th>
                  <th>Category</th>
                  <th>Scope</th>
                  <th>Schedule</th>
                  <th>Status</th>
                  <th>Added by</th>
                  <th>Date added</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSites.map((site) => (
                  <tr key={site.id}>
                    <td className="col-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(site.id)}
                        onChange={() => toggleSelected(site.id)}
                        aria-label={`Select ${site.domain}`}
                      />
                    </td>
                    <td className="domain-cell">{site.domain}</td>
                    <td>{site.category}</td>
                    <td>{site.scope}</td>
                    <td>{site.schedule}</td>
                    <td><StatusBadge status={site.status} /></td>
                    <td>{site.addedBy}</td>
                    <td>{site.dateAdded}</td>
                    <td className="col-actions">
                      <div className="row-actions">
                        <button type="button" className="btn btn-outline btn-sm" aria-label={`Edit ${site.domain}`}>
                          <IconEdit size={14} /> Edit
                        </button>
                        <button type="button" className="btn btn-outline btn-sm">
                          {site.status === 'Active' ? 'Pause' : 'Resume'}
                        </button>
                        <button type="button" className="icon-btn icon-btn-danger" aria-label={`Delete ${site.domain}`}>
                          <IconTrash size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="blocked-pagination">
          <span>Showing {filteredSites.length ? `1-${filteredSites.length}` : '0'} of {filteredSites.length} sites</span>
          <div className="blocked-pagination-pages" aria-label="Pagination">
            <button type="button" className="page-btn active" aria-current="page">1</button>
            <button type="button" className="page-btn" disabled aria-label="Next page">›</button>
          </div>
        </div>
      </section>

      <div className="blocked-bottom-grid">
        <section className="card blocked-panel" aria-labelledby="test-url-title">
          <h2 id="test-url-title">Test a URL</h2>
          <p className="blocked-panel-description">Check how a sample URL matches the current rules.</p>
          <div className="url-test-row">
            <input
              type="url"
              className="form-control"
              aria-label="URL to test"
              placeholder="https://example.com"
            />
            <button type="button" className="btn btn-primary">Check</button>
          </div>
          <div className="url-test-results">
            <div className="url-test-result is-blocked">
              <strong>Blocked · example-games.com</strong>
              <span>Matches an active Games rule for all classrooms.</span>
            </div>
            <div className="url-test-result is-allowed">
              <strong>Allowed · library.example.edu</strong>
              <span>No matching blocked-site rule found.</span>
            </div>
          </div>
        </section>

        <section className="card blocked-panel" aria-labelledby="recent-attempts-title">
          <h2 id="recent-attempts-title">Recent Block Attempts</h2>
          <p className="blocked-panel-description">Latest sample requests from lab terminals.</p>
          <div className="attempt-list">
            {RECENT_ATTEMPTS.map((attempt) => (
              <div className="attempt-row" key={`${attempt.terminal}-${attempt.time}`}>
                <div>
                  <strong>{attempt.terminal}</strong>
                  <span className="attempt-domain">{attempt.domain}</span>
                </div>
                <span className="attempt-time">{attempt.time}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <p className="blocked-note">Blocking works by domain, not by individual page.</p>

      <Modal
        open={addModalOpen}
        title="Add blocked site"
        onClose={() => setAddModalOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setAddModalOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setAddModalOpen(false)}>
              Save
            </button>
          </>
        }
      >
        <form className="blocked-form-stack" onSubmit={(event) => event.preventDefault()}>
          <label className="form-field">
            <span className="form-label">Domain *</span>
            <input className="form-control" type="text" placeholder="example-games.com" />
            <span className="blocked-modal-hint">Blocks the whole site, including subdomains</span>
          </label>
          <div className="form-grid">
            <label className="form-field">
              <span className="form-label">Category</span>
              <select className="form-control" defaultValue="Games">
                <option>Games</option>
                <option>Streaming</option>
                <option>Social media</option>
                <option>Downloads</option>
                <option>Other</option>
              </select>
            </label>
            <label className="form-field">
              <span className="form-label">Scope</span>
              <select className="form-control" defaultValue="All classrooms">
                <option>All classrooms</option>
                <option>Main Building</option>
                <option>Science Building</option>
                <option>Room 502</option>
                <option>Selected terminals</option>
              </select>
            </label>
          </div>
          <label className="form-field">
            <span className="form-label">Schedule</span>
            <select className="form-control" defaultValue="Always">
              <option>Always</option>
              <option>Mon-Fri 8:00-12:00</option>
              <option>Mon-Fri 8:00-16:00</option>
              <option>Mon-Fri 13:00-17:00</option>
            </select>
          </label>
          <label className="form-field">
            <span className="form-label">Reason (optional)</span>
            <textarea className="form-control" rows="3" placeholder="Add a short reason for this rule" />
          </label>
        </form>
      </Modal>
    </div>
  );
}
