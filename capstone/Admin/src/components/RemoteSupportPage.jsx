import { useMemo, useState } from 'react';
import { IconCheckCircle, IconColumns, IconFilter, IconSearch, IconX } from './Icons.jsx';
import Modal from './Modal.jsx';

const INITIAL_ENDPOINTS = [
  { id: 'pc-101', name: 'Lab Workstation 101', code: 'QCU-PC-0101', department: 'Information Technology', building: 'KorPhil', room: 'Room 101', floor: '1', os: 'Windows 11 Pro', agent: 'Installed · 5.4.2', online: true, compatible: true, assignedTo: 'Alex Moreno' },
  { id: 'pc-202', name: 'Library Circulation PC', code: 'QCU-PC-0202', department: 'Library Services', building: 'KorPhil', room: 'Room 202', floor: '2', os: 'Windows 10 Pro', agent: 'Installed · 5.4.2', online: false, compatible: true, assignedTo: 'Sam Rivera' },
  { id: 'pc-303', name: 'Shared Media Station', code: 'QCU-PC-0303', department: 'Media Services', building: 'Bautista Building', room: 'Room 303', floor: '3', os: 'Windows 11 Pro', agent: 'Installed · 5.4.2', online: true, compatible: true, assignedTo: 'Shared device' },
  { id: 'pc-404', name: 'Research Mac Mini', code: 'QCU-PC-0404', department: 'Research', building: 'Bautista Building', room: 'Room 404', floor: '4', os: 'macOS 15', agent: 'Not installed', online: true, compatible: false, assignedTo: 'Taylor Chen' },
  { id: 'pc-505', name: 'Engineering Lab PC 505', code: 'QCU-PC-0505', department: 'Engineering', building: 'Bautista Building', room: 'Room 505', floor: '5', os: 'Windows 11 Pro', agent: 'Installed · 5.4.2', online: true, compatible: true, assignedTo: 'Morgan Diaz' },
  { id: 'pc-606', name: 'Network Admin Workstation', code: 'QCU-PC-0606', department: 'Information Technology', building: 'KorPhil', room: 'Room 606', floor: '6', os: 'Windows 10 Enterprise', agent: 'Installed · 5.4.2', online: true, compatible: true, assignedTo: 'Priya Shah' },
  { id: 'pc-707', name: 'Finance Office PC', code: 'QCU-PC-0707', department: 'Finance', building: 'KorPhil', room: 'Room 707', floor: '7', os: 'Windows 11 Pro', agent: 'Installed · 5.4.2', online: false, compatible: true, assignedTo: 'Jamie Santos' },
  { id: 'pc-808', name: 'Admissions Desk PC', code: 'QCU-PC-0808', department: 'Admissions', building: 'KorPhil', room: 'Room 808', floor: '8', os: 'Windows 11 Pro', agent: 'Not installed', online: true, compatible: true, assignedTo: 'Riley Cruz' },
  { id: 'pc-909', name: 'Shared Server Room Console', code: 'QCU-PC-0909', department: 'Information Technology', building: 'KorPhil', room: 'Room 909', floor: '9', os: 'Windows Server 2022', agent: 'Installed · 5.4.2', online: true, compatible: true, assignedTo: 'Shared server' },
  { id: 'pc-1010', name: 'Records Office PC', code: 'QCU-PC-1010', department: 'Records', building: 'KorPhil', room: 'Room 1010', floor: '10', os: 'Windows 10 Pro', agent: 'Installed · 5.4.2', online: true, compatible: true, assignedTo: 'Casey Lim' },
  { id: 'pc-1111', name: 'Legacy Testing Workstation', code: 'QCU-PC-1111', department: 'Quality Assurance', building: 'Bautista Building', room: 'Room 1111', floor: '11', os: 'Windows 8.1', agent: 'Installed · 4.1.0', online: true, compatible: false, assignedTo: 'Drew Park' },
  { id: 'pc-1212', name: 'Shared Training Room PC', code: 'QCU-PC-1212', department: 'Human Resources', building: 'Bautista Building', room: 'Room 1212', floor: '12', os: 'Windows 11 Pro', agent: 'Installed · 5.4.2', online: true, compatible: true, assignedTo: 'Shared device' },
  { id: 'pc-1313', name: 'Library Media PC', code: 'QCU-PC-1313', department: 'Library Services', building: 'Bautista Building', room: 'Room 1313', floor: '13', os: 'Windows 11 Pro', agent: 'Installed · 5.4.2', online: false, compatible: true, assignedTo: 'Quinn Reyes' },
  { id: 'pc-1414', name: 'Registrar Office PC', code: 'QCU-PC-1414', department: 'Registrar', building: 'KorPhil', room: 'Room 1414', floor: '14', os: 'Windows 11 Pro', agent: 'Installed · 5.4.2', online: true, compatible: true, assignedTo: 'Robin Tan' },
];

const INITIAL_REQUESTS = [
  { id: 'REQ-1001', endpointId: 'pc-101', actor: 'Jordan Lee', createdAt: '2026-12-06T09:12:00', status: 'Request sent', reason: 'Investigate the application error reported by the lab.' },
  { id: 'REQ-1002', endpointId: 'pc-202', actor: 'Jordan Lee', createdAt: '2026-12-05T13:40:00', status: 'Request sent', reason: 'Troubleshoot the library circulation workstation.' },
  { id: 'REQ-1003', endpointId: 'pc-303', actor: 'Jordan Lee', createdAt: '2026-12-04T10:15:00', status: 'Request sent', reason: 'Check the shared media station.' },
];

function formatTime(value) {
  if (!value) return 'No record';
  return new Date(value).toLocaleString();
}

export default function RemoteSupportPage() {
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [showColumns, setShowColumns] = useState(false);
  const [hiddenColumns, setHiddenColumns] = useState({});
  const [selectedEndpointId, setSelectedEndpointId] = useState(null);
  const [requestEndpointId, setRequestEndpointId] = useState(null);
  const [requestReason, setRequestReason] = useState('');
  const [requestError, setRequestError] = useState('');
  const [successRequest, setSuccessRequest] = useState(null);
  const [offlineEndpoint, setOfflineEndpoint] = useState(null);

  const rooms = [...new Set(INITIAL_ENDPOINTS.map((endpoint) => endpoint.room))].sort((a, b) =>
    Number(a.replace(/\D/g, '')) - Number(b.replace(/\D/g, '')),
  );
  const buildings = [...new Set(INITIAL_ENDPOINTS.map((endpoint) => endpoint.building))];

  const lastRequestByEndpoint = useMemo(() => {
    const latest = new Map();
    requests.forEach((request) => {
      const current = latest.get(request.endpointId);
      if (!current || request.createdAt > current.createdAt) latest.set(request.endpointId, request);
    });
    return latest;
  }, [requests]);

  const visibleEndpoints = useMemo(() => {
    const query = search.trim().toLowerCase();
    return INITIAL_ENDPOINTS.filter((endpoint) => {
      const latestRequest = lastRequestByEndpoint.get(endpoint.id);
      const lastRequestDate = latestRequest?.createdAt.slice(0, 10) ?? '';
      const matchesSearch = !query || [
        endpoint.name, endpoint.code, endpoint.department, endpoint.building, endpoint.room,
        endpoint.assignedTo, endpoint.os,
      ].join(' ').toLowerCase().includes(query);
      const matchesRoom = !filters.room || endpoint.room === filters.room;
      const matchesBuilding = !filters.building || endpoint.building === filters.building;
      const matchesOnline = !filters.online || String(endpoint.online) === filters.online;
      const matchesFromDate = !filters.fromDate || (lastRequestDate && lastRequestDate >= filters.fromDate);
      const matchesToDate = !filters.toDate || (lastRequestDate && lastRequestDate <= filters.toDate);
      return matchesSearch && matchesRoom && matchesBuilding && matchesOnline && matchesFromDate && matchesToDate;
    });
  }, [filters, lastRequestByEndpoint, search]);

  const selectedEndpoint = INITIAL_ENDPOINTS.find((endpoint) => endpoint.id === selectedEndpointId);
  const selectedEndpointRequests = requests.filter((request) => request.endpointId === selectedEndpointId);
  const requestEndpoint = INITIAL_ENDPOINTS.find((endpoint) => endpoint.id === requestEndpointId);

  const pageCount = Math.max(1, Math.ceil(visibleEndpoints.length / pageSize));
  const pageEndpoints = visibleEndpoints.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const firstVisibleEndpoint = visibleEndpoints.length ? (currentPage - 1) * pageSize + 1 : 0;
  const lastVisibleEndpoint = Math.min(currentPage * pageSize, visibleEndpoints.length);

  const columns = [
    {
      key: 'device',
      label: 'Device',
      render: (endpoint) => (
        <span className="remote-device-name">
          {endpoint.name}
          <small>{endpoint.code}</small>
        </span>
      ),
    },
    {
      key: 'location',
      label: 'Location',
      render: (endpoint) => (
        <>
          {endpoint.building}
          <small>{endpoint.room} · Floor {endpoint.floor}</small>
        </>
      ),
    },
    { key: 'assignedTo', label: 'Assigned to', render: (endpoint) => endpoint.assignedTo },
    {
      key: 'availability',
      label: 'Availability',
      render: (endpoint) => (
        <span className={`remote-status ${endpoint.online ? 'remote-status-success' : 'remote-status-muted'}`}>
          {endpoint.online ? 'Online' : 'Offline'}
        </span>
      ),
    },
    {
      key: 'lastRequest',
      label: 'Last remote request',
      render: (endpoint) => formatTime(lastRequestByEndpoint.get(endpoint.id)?.createdAt),
    },
    {
      key: 'remoteAccess',
      label: 'Remote Access',
      render: (endpoint) => (
        <button
          type="button"
          className="btn btn-primary btn-sm"
          aria-label={`Request remote access for ${endpoint.name}`}
          onClick={(event) => {
            event.stopPropagation();
            if (!endpoint.online) {
              setOfflineEndpoint(endpoint);
              return;
            }
            setRequestEndpointId(endpoint.id);
            setRequestReason('');
            setRequestError('');
          }}
          onKeyDown={(event) => event.stopPropagation()}
        >
          Remote Access
        </button>
      ),
    },
  ];
  const visibleColumns = columns.filter((column) => !hiddenColumns[column.key]);
  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  function updateFilter(key, value) {
    setFilters((previous) => ({ ...previous, [key]: value }));
    setCurrentPage(1);
  }

  function resetFilters() {
    setFilters({});
    setCurrentPage(1);
  }

  function closeRequestModal() {
    setRequestEndpointId(null);
    setRequestReason('');
    setRequestError('');
  }

  function submitRemoteAccessRequest(event) {
    event.preventDefault();
    const reason = requestReason.trim();
    if (!requestEndpoint) {
      setRequestError('Select a device before sending a request.');
      return;
    }
    if (!reason) {
      setRequestError('A reason is required to send a remote access request.');
      return;
    }

    const request = {
      id: `REQ-${Date.now()}`,
      endpointId: requestEndpoint.id,
      actor: 'Jordan Lee',
      createdAt: new Date().toISOString(),
      status: 'Request sent',
      reason,
    };
    setRequests((previous) => [request, ...previous]);
    setSuccessRequest({ id: request.id, endpointName: requestEndpoint.name });
    closeRequestModal();
  }

  return (
    <div className="page-stack remote-support-page">
      <div className="page-header-row">
        <h1 className="page-title">Remote Support</h1>
      </div>

      <section className="card remote-list-card">
        <div className="table-toolbar">
          <div className="table-toolbar-right">
            <div className="search-input-wrap remote-search-input">
              <span className="search-icon"><IconSearch size={15} /></span>
              <input
                type="text"
                className="search-input"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search devices..."
                aria-label="Search computers"
              />
            </div>
            <div className="dropdown-anchor">
              <button
                type="button"
                className={`btn btn-outline btn-sm ${activeFilterCount ? 'btn-active-filter' : ''}`}
                onClick={() => {
                  setShowFilters((value) => !value);
                  setShowColumns(false);
                }}
                aria-expanded={showFilters}
                aria-controls="remote-filters-popover"
              >
                <IconFilter size={14} />
                Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}
              </button>
              {showFilters ? (
                <div className="popover-panel" id="remote-filters-popover">
                  <div className="popover-header">
                    <span>Filters</span>
                    <button type="button" className="text-link-btn" onClick={resetFilters}>Reset</button>
                  </div>
                  <div className="popover-body">
                    <label className="form-field">
                      <span className="form-label">Room</span>
                      <select className="form-control" value={filters.room ?? ''} onChange={(event) => updateFilter('room', event.target.value)}>
                        <option value="">All rooms</option>
                        {rooms.map((room) => <option key={room} value={room}>{room}</option>)}
                      </select>
                    </label>
                    <label className="form-field">
                      <span className="form-label">Building</span>
                      <select className="form-control" value={filters.building ?? ''} onChange={(event) => updateFilter('building', event.target.value)}>
                        <option value="">All buildings</option>
                        {buildings.map((building) => <option key={building} value={building}>{building}</option>)}
                      </select>
                    </label>
                    <label className="form-field">
                      <span className="form-label">Availability</span>
                      <select className="form-control" value={filters.online ?? ''} onChange={(event) => updateFilter('online', event.target.value)}>
                        <option value="">All</option>
                        <option value="true">Online</option>
                        <option value="false">Offline</option>
                      </select>
                    </label>
                    <label className="form-field">
                      <span className="form-label">Request date from</span>
                      <input className="form-control" type="date" value={filters.fromDate ?? ''} onChange={(event) => updateFilter('fromDate', event.target.value)} />
                    </label>
                    <label className="form-field">
                      <span className="form-label">Request date to</span>
                      <input className="form-control" type="date" value={filters.toDate ?? ''} onChange={(event) => updateFilter('toDate', event.target.value)} />
                    </label>
                  </div>
                </div>
              ) : null}
            </div>
            <div className="dropdown-anchor">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setShowColumns((value) => !value);
                  setShowFilters(false);
                }}
                title="Toggle columns"
                aria-label="Toggle columns"
                aria-expanded={showColumns}
                aria-controls="remote-columns-popover"
              >
                <IconColumns size={14} />
              </button>
              {showColumns ? (
                <div className="popover-panel popover-narrow" id="remote-columns-popover">
                  <div className="popover-header"><span>Columns</span></div>
                  <div className="popover-body">
                    {columns.map((column) => {
                      const visible = !hiddenColumns[column.key];
                      return (
                        <label key={column.key} className="checkbox-item">
                          <input
                            type="checkbox"
                            checked={visible}
                            disabled={visible && visibleColumns.length === 1}
                            onChange={() => setHiddenColumns((previous) => ({
                              ...previous,
                              [column.key]: !previous[column.key],
                            }))}
                          />
                          <span>{column.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>{visibleColumns.map((column) => <th key={column.key}>{column.label}</th>)}</tr>
            </thead>
            <tbody>
              {visibleEndpoints.length === 0 ? (
                <tr><td className="empty-cell" colSpan={visibleColumns.length}>No devices match these filters.</td></tr>
              ) : pageEndpoints.map((endpoint) => (
                <tr
                  key={endpoint.id}
                  className="remote-clickable-row"
                  tabIndex={0}
                  aria-label={`View details and access history for ${endpoint.name}`}
                  onClick={() => setSelectedEndpointId(endpoint.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setSelectedEndpointId(endpoint.id);
                    }
                  }}
                >
                  {visibleColumns.map((column) => <td key={column.key}>{column.render(endpoint)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="remote-pagination">
          <span className="remote-pagination-count">
            Showing {firstVisibleEndpoint}-{lastVisibleEndpoint} of {visibleEndpoints.length} devices
          </span>
          <div className="remote-pagination-controls">
            <label className="remote-page-size">
              <span>Rows per page</span>
              <select
                className="form-control"
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setCurrentPage(1);
                }}
              >
                {[2, 3, 5, 10].map((size) => <option key={size} value={size}>{size}</option>)}
              </select>
            </label>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={currentPage === 1}>
              Previous
            </button>
            <span className="remote-page-indicator" aria-live="polite">Page {currentPage} of {pageCount}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))} disabled={currentPage >= pageCount}>
              Next
            </button>
          </div>
        </div>
      </section>

      <Modal
        open={Boolean(selectedEndpoint)}
        title={selectedEndpoint?.name ?? 'Device details'}
        headerExtra={selectedEndpoint ? (
          <span className={`remote-status ${selectedEndpoint.online ? 'remote-status-success' : 'remote-status-muted'}`}>
            {selectedEndpoint.online ? 'Online' : 'Offline'}
          </span>
        ) : null}
        wide
        onClose={() => setSelectedEndpointId(null)}
      >
        {selectedEndpoint ? (
          <div className="remote-modal-content">
            <dl className="remote-detail-grid">
              <div><dt>Assigned employee</dt><dd>{selectedEndpoint.assignedTo}</dd></div>
              <div><dt>Location</dt><dd>{selectedEndpoint.building}, {selectedEndpoint.room} · Floor {selectedEndpoint.floor}</dd></div>
            </dl>
            <section className="remote-recent-requests">
              <h2 className="table-heading">Recent requests for this endpoint</h2>
              {selectedEndpointRequests.length ? (
                <div className="remote-request-list">
                  {selectedEndpointRequests.map((request) => (
                    <article className="remote-request-card" key={request.id}>
                      <div className="remote-request-heading">
                        <div>
                          <strong>{request.id} · {selectedEndpoint.name}</strong>
                          <span>{request.actor} (IT Staff)</span>
                        </div>
                        <span className="remote-status remote-status-success">{request.status}</span>
                      </div>
                      <p>{request.reason}</p>
                      <div className="remote-meta">
                        <span>Requested: {formatTime(request.createdAt)}</span>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="remote-empty">No remote access requests for this device.</div>
              )}
            </section>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(offlineEndpoint)}
        title="Error"
        alert
        onClose={() => setOfflineEndpoint(null)}
        footer={
          <button type="button" className="btn remote-alert-ok" onClick={() => setOfflineEndpoint(null)}>OK</button>
        }
      >
        <div className="remote-alert-content" role="alert">
          <span className="remote-alert-icon"><IconX size={23} /></span>
          <h3>Error</h3>
          <p>This device is offline.</p>
        </div>
      </Modal>

      <Modal
        open={Boolean(requestEndpoint)}
        title="Request Remote Access"
        headerExtra={requestEndpoint ? (
          <span className={`remote-status ${requestEndpoint.online ? 'remote-status-success' : 'remote-status-muted'}`}>
            {requestEndpoint.online ? 'Online' : 'Offline'}
          </span>
        ) : null}
        wide
        hideClose
        onClose={closeRequestModal}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={closeRequestModal}>Cancel</button>
            <button type="submit" form="remote-access-request-form" className="btn btn-primary">
              Send Remote Access Request
            </button>
          </>
        }
      >
        {requestEndpoint ? (
          <div className="remote-modal-content">
            <dl className="remote-detail-grid">
              <div><dt>Device</dt><dd>{requestEndpoint.name} · {requestEndpoint.code}</dd></div>
              <div><dt>Location</dt><dd>{requestEndpoint.building}, {requestEndpoint.room} · Floor {requestEndpoint.floor}</dd></div>
            </dl>
            <form id="remote-access-request-form" className="remote-request-form" onSubmit={submitRemoteAccessRequest}>
              <label className="form-field">
                <span className="form-label">Reason for remote access *</span>
                <textarea
                  className="form-control"
                  rows={3}
                  required
                  value={requestReason}
                  onChange={(event) => {
                    setRequestReason(event.target.value);
                    setRequestError('');
                  }}
                  placeholder="Describe why remote access is needed"
                />
              </label>
              {requestError ? <div className="remote-error" role="alert">{requestError}</div> : null}
            </form>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(successRequest)}
        title="Success"
        alert
        onClose={() => setSuccessRequest(null)}
        footer={
          <button type="button" className="btn remote-alert-ok remote-alert-ok-success" onClick={() => setSuccessRequest(null)}>OK</button>
        }
      >
        <div className="remote-alert-content" role="status">
          <span className="remote-alert-icon remote-alert-icon-success"><IconCheckCircle size={23} /></span>
          <h3>Success</h3>
          <p>Remote access request sent successfully.</p>
        </div>
      </Modal>
    </div>
  );
}
