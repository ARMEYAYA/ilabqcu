import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api/client.js';
import DataTable from './DataTable.jsx';
import Modal from './Modal.jsx';
import {
  IconCheckCircle,
  IconDownload,
  IconEdit,
  IconEye,
  IconPlus,
  IconPrinter,
  IconTrash,
  IconX,
} from './Icons.jsx';

const networkLabs = {
  bautista: {
    name: 'Bautista',
    room: 'Lab 201',
    floors: [5, 6],
    roomsByFloor: { 5: ['502', '503'], 6: ['602', '603'] },
    tables: [
      { name: 'Table A', count: 10 },
      { name: 'Table B', count: 10 },
      { name: 'Table C', count: 10 },
      { name: 'Table D', count: 10 },
    ],
    statuses: { 'Table A:3': 'critical', 'Table D:2': 'critical', 'Table B:8': 'warning', 'Table C:10': 'offline' },
    alerts: [
      { table: 'Table A', pc: 3, message: 'unreachable', status: 'critical', time: '8m' },
      { table: 'Table D', pc: 2, message: 'link down', status: 'critical', time: '14m' },
      { table: 'Table B', pc: 8, message: 'latency 240 ms', status: 'warning', time: '21m' },
    ],
  },
  korphil: {
    name: 'Korphil',
    room: 'Lab 3B',
    floors: [1, 2],
    tables: Array.from({ length: 8 }, (_, index) => ({ name: `Table ${index + 1}`, count: 4 })),
    statuses: { 'Table 2:3': 'critical', 'Table 6:1': 'warning', 'Table 8:4': 'offline' },
    alerts: [
      { table: 'Table 2', pc: 3, message: 'link down', status: 'critical', time: '10:39' },
      { table: 'Table 6', pc: 1, message: 'high latency', status: 'warning', time: '10:21' },
      { table: 'Table 8', pc: 4, message: 'powered off', status: 'offline', time: '09:58' },
    ],
  },
};

const statusLabels = { online: 'Online', warning: 'Warning', critical: 'Critical', offline: 'Offline' };

function NetworkEquipmentIcon({ type }) {
  if (type === 'server') {
    return (
      <svg viewBox="0 0 40 34" aria-hidden="true">
        <rect x="9" y="3" width="22" height="28" rx="3" />
        <path d="M13 10h14M13 17h14M13 24h14" />
        <circle cx="12" cy="10" r="1" />
        <circle cx="12" cy="17" r="1" />
        <circle cx="12" cy="24" r="1" />
      </svg>
    );
  }
  if (type === 'router') {
    return (
      <svg viewBox="0 0 40 34" aria-hidden="true">
        <path d="M12 14 9 5M28 14l3-9" />
        <rect x="5" y="14" width="30" height="14" rx="3" />
        <path d="M11 21h2M18 21h2M25 21h2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 34" aria-hidden="true">
      <rect x="4" y="10" width="32" height="18" rx="3" />
      <path d="M9 16h3M16 16h3M23 16h3M30 16h1M9 22h3M16 22h3M23 22h3M30 22h1" />
    </svg>
  );
}

export function NetworkDiagramPage() {
  const [activeLab, setActiveLab] = useState('bautista');
  const [activeFloor, setActiveFloor] = useState(networkLabs.bautista.floors[0]);
  const [activeRoom, setActiveRoom] = useState(networkLabs.bautista.roomsByFloor[5][0]);
  const [selectedPc, setSelectedPc] = useState(null);
  const [networkConnections, setNetworkConnections] = useState(null);
  const floorRef = useRef(null);
  const switchRef = useRef(null);
  const lab = networkLabs[activeLab];
  const roomLabel = activeLab === 'bautista' ? `Room ${activeRoom}` : lab.room;
  const pcCount = lab.tables.reduce((total, table) => total + table.count, 0);
  const statusCounts = lab.tables.reduce((counts, table) => {
    for (let pc = 1; pc <= table.count; pc += 1) {
      const status = lab.statuses[`${table.name}:${pc}`] ?? 'online';
      counts[status] += 1;
    }
    return counts;
  }, { online: 0, warning: 0, critical: 0, offline: 0 });

  function selectPc(table, pc) {
    const tableNumber = Number(table.replace('Table ', '')) || table.charCodeAt(table.length - 1) - 64;
    setSelectedPc({ table, pc, tableNumber, status: lab.statuses[`${table}:${pc}`] ?? 'online' });
  }

  function chooseLab(key) {
    setActiveLab(key);
    const firstFloor = networkLabs[key].floors[0];
    setActiveFloor(firstFloor);
    setActiveRoom(networkLabs[key].roomsByFloor?.[firstFloor]?.[0] ?? networkLabs[key].room);
    setSelectedPc(null);
  }

  useLayoutEffect(() => {
    const floorElement = floorRef.current;
    const switchElement = switchRef.current;
    if (!floorElement || !switchElement) return undefined;

    function updateConnections() {
      const floorBounds = floorElement.getBoundingClientRect();
      const switchBounds = switchElement.getBoundingClientRect();
      const computers = Array.from(floorElement.querySelectorAll('.network-pc'));
      if (!computers.length) return;

      const targets = computers.map((computer) => {
        const bounds = computer.getBoundingClientRect();
        return {
          x: bounds.left + bounds.width / 2 - floorBounds.left,
          y: bounds.bottom - floorBounds.top,
        };
      });
      const source = {
        x: switchBounds.left + switchBounds.width / 2 - floorBounds.left,
        y: switchBounds.bottom - floorBounds.top,
      };
      const busY = Math.min(
        floorBounds.height - 48,
        Math.max(source.y + 44, ...targets.map((target) => target.y + 18)),
      );
      const rightEdge = floorBounds.width - 14;
      const busStart = Math.min(...targets.map((target) => target.x));
      const busEnd = Math.max(...targets.map((target) => target.x));

      setNetworkConnections({
        width: floorBounds.width,
        height: floorBounds.height,
        trunk: `M ${source.x} ${source.y} V ${source.y + 10} H ${rightEdge} V ${busY} H ${busStart} H ${busEnd}`,
        branches: targets.map((target) => `M ${target.x} ${target.y} V ${busY}`),
      });
    }

    updateConnections();
    const observer = new ResizeObserver(updateConnections);
    observer.observe(floorElement);
    window.addEventListener('resize', updateConnections);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateConnections);
    };
  }, [activeLab]);

  return (
    <div className="page-stack network-diagram-page">
      <div className="network-toolbar">
        <div className="network-toolbar-controls">
          <div className="network-control-row">
            <div className="network-lab-tabs" role="tablist" aria-label="Network lab">
              {Object.entries(networkLabs).map(([key, item]) => (
                <button key={key} type="button" role="tab" aria-selected={activeLab === key}
                  className={`network-tab ${activeLab === key ? 'active' : ''}`} onClick={() => chooseLab(key)}>
                  {item.name}
                </button>
              ))}
            </div>
          </div>
          <div className="network-control-row">
            <div className="network-floor-selector">
              <span className="network-floor-selector-label">Floor</span>
              <div className="network-floor-options" role="group" aria-label={`${lab.name} floors`}>
                {lab.floors.map((floor) => (
                  <button
                    key={floor}
                    type="button"
                    className={`network-tab network-floor-tab ${activeFloor === floor ? 'active' : ''}`}
                    aria-pressed={activeFloor === floor}
                    onClick={() => {
                      setActiveFloor(floor);
                      setActiveRoom(lab.roomsByFloor?.[floor]?.[0] ?? lab.room);
                      setSelectedPc(null);
                    }}
                  >
                    {floor}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {activeLab === 'bautista' ? (
            <div className="network-control-row">
              <div className="network-floor-selector">
                <span className="network-floor-selector-label">Room</span>
                <div className="network-floor-options" role="group" aria-label={`Bautista floor ${activeFloor} rooms`}>
                  {lab.roomsByFloor[activeFloor].map((room) => (
                    <button
                      key={room}
                      type="button"
                      className={`network-tab network-floor-tab ${activeRoom === room ? 'active' : ''}`}
                      aria-pressed={activeRoom === room}
                      onClick={() => {
                        setActiveRoom(room);
                        setSelectedPc(null);
                      }}
                    >
                      {room}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
        <div className="network-room-label">{lab.name} · Floor {activeFloor} · {roomLabel}</div>
      </div>

      <div className="network-dashboard">
        <section ref={floorRef} className="network-floor" aria-label={`${lab.name} floor ${activeFloor} network layout`}>
          {networkConnections ? (
            <svg
              className="network-cable-layer"
              viewBox={`0 0 ${networkConnections.width} ${networkConnections.height}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path className="network-cable" d={networkConnections.trunk} />
              {networkConnections.branches.map((path, index) => (
                <path className="network-cable network-computer-cable" d={path} key={index} />
              ))}
            </svg>
          ) : null}
          <div className="floor-edge floor-front">FRONT · Whiteboard</div>
          <div className="instructor-desk">Instructor desk</div>
          <section className="network-infrastructure" aria-label="Network equipment">
            <span className="network-infrastructure-title">NETWORK CORE</span>
            <div className="network-equipment">
              {[
                { type: 'server', label: 'Server' },
                { type: 'router', label: 'Router' },
                { type: 'switch', label: 'Switch' },
              ].map(({ type, label }, index) => (
                <div className="network-equipment-item" key={type}>
                  <div
                    ref={type === 'switch' ? switchRef : undefined}
                    className={`network-equipment-icon ${type}`}
                  >
                    <NetworkEquipmentIcon type={type} />
                  </div>
                  <span>{label}</span>
                  {index < 2 ? <i className="network-equipment-link" aria-hidden="true" /> : null}
                </div>
              ))}
            </div>
          </section>
          <div className={`network-table-grid ${activeLab}`}>
            {lab.tables.map((table) => (
              <div className="network-table" key={table.name}>
                <span className="network-table-name">{table.name}</span>
                <div className="network-pcs">
                  {Array.from({ length: table.count }, (_, index) => {
                    const pc = index + 1;
                    const status = lab.statuses[`${table.name}:${pc}`] ?? 'online';
                    return (
                      <button key={pc} type="button" className={`network-pc ${status}`}
                        aria-label={`${table.name} PC ${pc}, ${statusLabels[status]}`}
                        aria-pressed={selectedPc?.table === table.name && selectedPc?.pc === pc}
                        onClick={() => selectPc(table.name, pc)}>
                        <span className="pc-monitor"><i /></span>
                        <span className="pc-number">{pc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="network-printer"><span className="printer-icon" />Printer</div>
          {activeLab === 'korphil' && <div className="network-aisle">AISLE</div>}
          <div className="floor-edge floor-back">BACK</div>
          <div className="network-door">Door</div>
          <div className="network-legend">
            {Object.entries(statusLabels).map(([status, label]) => (
              <span key={status}><i className={`status-dot ${status}`} />{label}</span>
            ))}
          </div>
        </section>

        <aside className="network-sidebar">
          <section className="network-summary card">
            <span className="network-eyebrow">{roomLabel}</span>
            <div className="network-total">{pcCount}<span>PCs · 1 printer</span></div>
            <div className="network-status-grid">
              {Object.entries(statusLabels).map(([status, label]) => (
                <div className={`network-status-card ${status}`} key={status}>
                  <strong>{statusCounts[status]}</strong><span>{label}</span>
                </div>
              ))}
            </div>
          </section>

          {selectedPc && (
            <section className="network-selected card" aria-live="polite">
              <div className="network-selected-heading">
                <strong>{selectedPc.table} · PC {selectedPc.pc}</strong>
                <button type="button" className="network-clear-selection" onClick={() => setSelectedPc(null)} aria-label="Close computer details">×</button>
              </div>
              <span className={`network-selected-status ${selectedPc.status}`}>
                <i className={`status-dot ${selectedPc.status}`} />{statusLabels[selectedPc.status]}
              </span>
              <span className="network-ip">192.168.{activeLab === 'bautista' ? '20' : '30'}.{selectedPc.pc + selectedPc.tableNumber * 10}</span>
              <span className="network-selected-hint">Click another computer to view its status.</span>
            </section>
          )}

          <section className="network-alerts card">
            <h2>Recent alerts <span>{lab.alerts.length}</span></h2>
            {lab.alerts.map((alert) => (
              <button type="button" className="network-alert" key={`${alert.table}-${alert.pc}`}
                onClick={() => selectPc(alert.table, alert.pc)}>
                <i className={`status-dot ${alert.status}`} />
                <span className="network-alert-copy"><strong>{alert.table} · PC {alert.pc}</strong> {alert.message}</span>
                <time>{alert.time}</time>
              </button>
            ))}
          </section>
        </aside>
      </div>

    </div>
  );
}

export function BrandsPage({ brands, setBrands, assets }) {
  const [modalMode, setModalMode] = useState(null);
  const [active, setActive] = useState(null);
  const [name, setName] = useState('');
  const [toast, setToast] = useState('');

  const assetCounts = useMemo(() => {
    const map = {};
    assets.forEach((a) => {
      map[a.brandId] = (map[a.brandId] || 0) + 1;
    });
    return map;
  }, [assets]);

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  function openCreate() {
    setName('');
    setActive(null);
    setModalMode('create');
  }

  function openEdit(row) {
    setName(row.name);
    setActive(row);
    setModalMode('edit');
  }

  function openView(row) {
    setActive(row);
    setModalMode('view');
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      if (modalMode === 'create') {
        const created = await api.brands.create({ name });
        setBrands((prev) => [...prev, created]);
      } else if (modalMode === 'edit' && active) {
        const updated = await api.brands.update(active.id, { name });
        setBrands((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      }
      setModalMode(null);
    } catch (err) {
      notify(err.message || 'Failed to save brand');
    }
  }

  async function handleDelete(id) {
    try {
      await api.brands.remove(id);
      setBrands((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      notify(err.message || 'Failed to delete brand');
    }
  }

  async function handleBulkDelete(ids) {
    try {
      await api.brands.bulkRemove(ids);
      setBrands((prev) => prev.filter((b) => !ids.includes(b.id)));
    } catch (err) {
      notify(err.message || 'Failed to delete selected brands');
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <h1 className="page-title">Brands</h1>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <IconPlus size={16} /> New brand
        </button>
      </div>

      {toast ? <div className="toast-banner">{toast}</div> : null}

      <DataTable
        rows={brands}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'createdAt', label: 'Created at', defaultHidden: true },
          { key: 'updatedAt', label: 'Updated at', defaultHidden: true },
        ]}
        filters={[
          {
            key: 'hasAssets',
            label: 'Has Assets',
            options: [
              { value: 'yes', label: 'With assets' },
              { value: 'no', label: 'No assets' },
            ],
            match: (row, val) =>
              val === 'yes' ? (assetCounts[row.id] || 0) > 0 : (assetCounts[row.id] || 0) === 0,
          },
        ]}
        searchPlaceholder="Search brands..."
        selectable
        onBulkDelete={handleBulkDelete}
        renderRowActions={(row) => (
          <div className="row-actions">
            <button type="button" className="icon-btn" onClick={() => openView(row)} title="View">
              <IconEye size={15} />
            </button>
            <button type="button" className="icon-btn" onClick={() => openEdit(row)} title="Edit">
              <IconEdit size={15} />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn-danger"
              onClick={() => handleDelete(row.id)}
              title="Delete"
            >
              <IconTrash size={15} />
            </button>
          </div>
        )}
      />

      <Modal
        open={modalMode === 'create' || modalMode === 'edit'}
        title={modalMode === 'create' ? 'Create Brand' : `Edit ${active?.name}`}
        onClose={() => setModalMode(null)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalMode(null)}>Cancel</button>
            <button type="submit" form="brand-form" className="btn btn-primary">Save</button>
          </>
        }
      >
        <form id="brand-form" onSubmit={handleSave}>
          <label className="form-field">
            <span className="form-label">Name *</span>
            <input type="text" className="form-control" required value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        </form>
      </Modal>

      <Modal
        open={modalMode === 'view' && Boolean(active)}
        title="View Brand"
        onClose={() => setModalMode(null)}
        footer={<button type="button" className="btn btn-primary" onClick={() => setModalMode(null)}>Close</button>}
      >
        {active ? (
          <div className="detail-grid">
            <div><span className="detail-label">Name</span><strong>{active.name}</strong></div>
            <div><span className="detail-label">Linked Assets</span><strong>{assetCounts[active.id] || 0}</strong></div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

export function CategoriesPage({ categories, setCategories, assets }) {
  const [modalMode, setModalMode] = useState(null);
  const [active, setActive] = useState(null);
  const [name, setName] = useState('');
  const [toast, setToast] = useState('');

  const assetCounts = useMemo(() => {
    const map = {};
    assets.forEach((a) => {
      map[a.categoryId] = (map[a.categoryId] || 0) + 1;
    });
    return map;
  }, [assets]);

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  function openCreate() {
    setName('');
    setActive(null);
    setModalMode('create');
  }

  function openEdit(row) {
    setName(row.name);
    setActive(row);
    setModalMode('edit');
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      if (modalMode === 'create') {
        const created = await api.categories.create({ name });
        setCategories((prev) => [...prev, created]);
      } else if (modalMode === 'edit' && active) {
        const updated = await api.categories.update(active.id, { name });
        setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      }
      setModalMode(null);
    } catch (err) {
      notify(err.message || 'Failed to save category');
    }
  }

  async function handleDelete(id) {
    try {
      await api.categories.remove(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      notify(err.message || 'Failed to delete category');
    }
  }

  async function handleBulkDelete(ids) {
    try {
      await api.categories.bulkRemove(ids);
      setCategories((prev) => prev.filter((c) => !ids.includes(c.id)));
    } catch (err) {
      notify(err.message || 'Failed to delete selected categories');
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <h1 className="page-title">Categories</h1>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <IconPlus size={16} /> New category
        </button>
      </div>

      {toast ? <div className="toast-banner">{toast}</div> : null}

      <DataTable
        rows={categories}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'createdAt', label: 'Created at', defaultHidden: true },
          { key: 'updatedAt', label: 'Updated at', defaultHidden: true },
        ]}
        filters={[
          {
            key: 'hasAssets',
            label: 'Has Assets',
            options: [
              { value: 'yes', label: 'With assets' },
              { value: 'no', label: 'No assets' },
            ],
            match: (row, val) =>
              val === 'yes' ? (assetCounts[row.id] || 0) > 0 : (assetCounts[row.id] || 0) === 0,
          },
        ]}
        searchPlaceholder="Search categories..."
        selectable
        onBulkDelete={handleBulkDelete}
        renderRowActions={(row) => (
          <div className="row-actions">
            <button type="button" className="icon-btn" onClick={() => { setActive(row); setModalMode('view'); }} title="View">
              <IconEye size={15} />
            </button>
            <button type="button" className="icon-btn" onClick={() => openEdit(row)} title="Edit">
              <IconEdit size={15} />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn-danger"
              onClick={() => handleDelete(row.id)}
              title="Delete"
            >
              <IconTrash size={15} />
            </button>
          </div>
        )}
      />

      <Modal
        open={modalMode === 'create' || modalMode === 'edit'}
        title={modalMode === 'create' ? 'Create Category' : `Edit ${active?.name}`}
        onClose={() => setModalMode(null)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalMode(null)}>Cancel</button>
            <button type="submit" form="category-form" className="btn btn-primary">Save</button>
          </>
        }
      >
        <form id="category-form" onSubmit={handleSave}>
          <label className="form-field">
            <span className="form-label">Name *</span>
            <input type="text" className="form-control" required value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        </form>
      </Modal>

      <Modal
        open={modalMode === 'view' && Boolean(active)}
        title="View Category"
        onClose={() => setModalMode(null)}
        footer={<button type="button" className="btn btn-primary" onClick={() => setModalMode(null)}>Close</button>}
      >
        {active ? (
          <div className="detail-grid">
            <div><span className="detail-label">Name</span><strong>{active.name}</strong></div>
            <div><span className="detail-label">Linked Assets</span><strong>{assetCounts[active.id] || 0}</strong></div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

export function BuildingsPage({ buildings, setBuildings }) {
  const [modalMode, setModalMode] = useState(null);
  const [active, setActive] = useState(null);
  const [form, setForm] = useState({ name: '', code: '' });
  const [toast, setToast] = useState('');

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  function openCreate() {
    setForm({ name: '', code: '' });
    setActive(null);
    setModalMode('create');
  }

  function openEdit(row) {
    setForm({ name: row.name, code: row.code });
    setActive(row);
    setModalMode('edit');
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      if (modalMode === 'create') {
        const created = await api.buildings.create({ name: form.name, code: form.code });
        setBuildings((prev) => [...prev, created]);
      } else if (modalMode === 'edit' && active) {
        const updated = await api.buildings.update(active.id, { name: form.name, code: form.code });
        setBuildings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      }
      setModalMode(null);
    } catch (err) {
      notify(err.message || 'Failed to save building');
    }
  }

  async function handleDelete(id) {
    try {
      await api.buildings.remove(id);
      setBuildings((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      notify(err.message || 'Failed to delete building');
    }
  }

  async function handleBulkDelete(ids) {
    try {
      await api.buildings.bulkRemove(ids);
      setBuildings((prev) => prev.filter((b) => !ids.includes(b.id)));
    } catch (err) {
      notify(err.message || 'Failed to delete selected buildings');
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <h1 className="page-title">Buildings</h1>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <IconPlus size={16} /> New building
        </button>
      </div>

      {toast ? <div className="toast-banner">{toast}</div> : null}

      <DataTable
        rows={buildings.filter((b) => !b.deletedAt)}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'code', label: 'Code' },
          { key: 'createdAt', label: 'Created at' },
        ]}
        filters={[
          {
            key: 'isActive',
            label: 'Active',
            options: [
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Inactive' },
            ],
            match: (row, val) => String(row.isActive) === val,
          },
        ]}
        searchPlaceholder="Search buildings..."
        selectable
        onBulkDelete={handleBulkDelete}
        renderRowActions={(row) => (
          <div className="row-actions">
            <button type="button" className="icon-btn" onClick={() => { setActive(row); setModalMode('view'); }} title="View">
              <IconEye size={15} />
            </button>
            <button type="button" className="icon-btn" onClick={() => openEdit(row)} title="Edit">
              <IconEdit size={15} />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn-danger"
              onClick={() => handleDelete(row.id)}
              title="Delete"
            >
              <IconTrash size={15} />
            </button>
          </div>
        )}
      />

      <Modal
        open={modalMode === 'create' || modalMode === 'edit'}
        title={modalMode === 'create' ? 'Create Building' : `Edit ${active?.name}`}
        onClose={() => setModalMode(null)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalMode(null)}>Cancel</button>
            <button type="submit" form="building-form" className="btn btn-primary">Save</button>
          </>
        }
      >
        <form id="building-form" className="form-grid" onSubmit={handleSave}>
          <label className="form-field">
            <span className="form-label">Building Name *</span>
            <input
              type="text"
              className="form-control"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label className="form-field">
            <span className="form-label">Building Code *</span>
            <input
              type="text"
              className="form-control"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
            />
          </label>
        </form>
      </Modal>

      <Modal
        open={modalMode === 'view' && Boolean(active)}
        title="View Building"
        onClose={() => setModalMode(null)}
        footer={<button type="button" className="btn btn-primary" onClick={() => setModalMode(null)}>Close</button>}
      >
        {active ? (
          <div className="detail-grid">
            <div><span className="detail-label">Name</span><strong>{active.name}</strong></div>
            <div><span className="detail-label">Code</span><strong>{active.code}</strong></div>
            <div><span className="detail-label">Status</span><strong>{active.isActive ? 'Active' : 'Inactive'}</strong></div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

export function ClassroomsPage({ classrooms, setClassrooms, buildings }) {
  const [modalMode, setModalMode] = useState(null);
  const [active, setActive] = useState(null);
  const [form, setForm] = useState({ buildingId: '', roomNumber: '', code: '', floor: '1', isActive: true });
  const [toast, setToast] = useState('');

  const buildingMap = useMemo(() => Object.fromEntries(buildings.map((b) => [b.id, b])), [buildings]);

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  function openCreate() {
    const firstB = buildings[0];
    setForm({
      buildingId: String(firstB?.id ?? ''),
      roomNumber: '',
      code: firstB?.code ?? '',
      floor: '1',
      isActive: true,
    });
    setActive(null);
    setModalMode('create');
  }

  function openEdit(row) {
    setForm({
      buildingId: String(row.buildingId ?? ''),
      roomNumber: row.roomNumber,
      code: row.code,
      floor: String(row.floor),
      isActive: row.isActive,
    });
    setActive(row);
    setModalMode('edit');
  }

  async function handleSave(e) {
    e.preventDefault();
    const payload = {
      buildingId: form.buildingId,
      roomNumber: form.roomNumber,
      code: form.code,
      floor: Number(form.floor),
      isActive: form.isActive,
    };

    try {
      if (modalMode === 'create') {
        const created = await api.classrooms.create(payload);
        setClassrooms((prev) => [...prev, created]);
      } else if (modalMode === 'edit' && active) {
        const updated = await api.classrooms.update(active.id, payload);
        setClassrooms((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      }
      setModalMode(null);
    } catch (err) {
      notify(err.message || 'Failed to save classroom');
    }
  }

  async function handleDelete(id) {
    try {
      await api.classrooms.remove(id);
      setClassrooms((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      notify(err.message || 'Failed to delete classroom');
    }
  }

  async function handleBulkDelete(ids) {
    try {
      await api.classrooms.bulkRemove(ids);
      setClassrooms((prev) => prev.filter((c) => !ids.includes(c.id)));
    } catch (err) {
      notify(err.message || 'Failed to delete selected classrooms');
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <h1 className="page-title">Classrooms</h1>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <IconPlus size={16} /> New classroom
        </button>
      </div>

      {toast ? <div className="toast-banner">{toast}</div> : null}

      <DataTable
        rows={classrooms.filter((c) => !c.deletedAt)}
        columns={[
          { key: 'building', label: 'Building', accessor: (r) => buildingMap[r.buildingId]?.name ?? '—' },
          { key: 'roomNumber', label: 'Room number' },
          { key: 'code', label: 'Code' },
          { key: 'floor', label: 'Floor' },
          {
            key: 'isActive',
            label: 'Is active',
            render: (val) =>
              val ? (
                <span className="bool-icon bool-true" title="Active"><IconCheckCircle size={18} /></span>
              ) : (
                <span className="bool-icon bool-false" title="Inactive"><IconX size={18} /></span>
              ),
          },
          { key: 'createdAt', label: 'Created at', defaultHidden: true },
          { key: 'updatedAt', label: 'Updated at', defaultHidden: true },
        ]}
        filters={[
          {
            key: 'buildingId',
            label: 'Building',
            options: buildings.map((b) => ({ value: String(b.id), label: b.name })),
            match: (row, val) => String(row.buildingId) === val,
          },
          {
            key: 'isActive',
            label: 'Active',
            options: [
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Inactive' },
            ],
            match: (row, val) => String(row.isActive) === val,
          },
        ]}
        searchPlaceholder="Search classrooms..."
        selectable
        onBulkDelete={handleBulkDelete}
        renderRowActions={(row) => (
          <div className="row-actions">
            <button type="button" className="icon-btn" onClick={() => { setActive(row); setModalMode('view'); }} title="View">
              <IconEye size={15} />
            </button>
            <button type="button" className="icon-btn" onClick={() => openEdit(row)} title="Edit">
              <IconEdit size={15} />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn-danger"
              onClick={() => handleDelete(row.id)}
              title="Delete"
            >
              <IconTrash size={15} />
            </button>
          </div>
        )}
      />

      <Modal
        open={modalMode === 'create' || modalMode === 'edit'}
        title={modalMode === 'create' ? 'Create Classroom' : `Edit ${active?.roomNumber}`}
        onClose={() => setModalMode(null)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalMode(null)}>Cancel</button>
            <button type="submit" form="classroom-form" className="btn btn-primary">Save</button>
          </>
        }
      >
        <form id="classroom-form" className="form-grid" onSubmit={handleSave}>
          <label className="form-field">
            <span className="form-label">Building *</span>
            <select
              className="form-control"
              required
              value={form.buildingId}
              onChange={(e) => {
                const b = buildingMap[e.target.value];
                setForm({ ...form, buildingId: e.target.value, code: b ? b.code : form.code });
              }}
            >
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span className="form-label">Room Number *</span>
            <input
              type="text"
              className="form-control"
              required
              value={form.roomNumber}
              onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
            />
          </label>
          <label className="form-field">
            <span className="form-label">Code *</span>
            <input
              type="text"
              className="form-control"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
            />
          </label>
          <label className="form-field">
            <span className="form-label">Floor *</span>
            <input
              type="number"
              className="form-control"
              required
              value={form.floor}
              onChange={(e) => setForm({ ...form, floor: e.target.value })}
            />
          </label>
          <label className="checkbox-item">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            <span>Is active</span>
          </label>
        </form>
      </Modal>

      <Modal
        open={modalMode === 'view' && Boolean(active)}
        title="View Classroom"
        onClose={() => setModalMode(null)}
        footer={<button type="button" className="btn btn-primary" onClick={() => setModalMode(null)}>Close</button>}
      >
        {active ? (
          <div className="detail-grid">
            <div><span className="detail-label">Building</span><strong>{buildingMap[active.buildingId]?.name}</strong></div>
            <div><span className="detail-label">Room Number</span><strong>{active.roomNumber}</strong></div>
            <div><span className="detail-label">Code</span><strong>{active.code}</strong></div>
            <div><span className="detail-label">Floor</span><strong>{active.floor}</strong></div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

const REPORT_BADGES = {
  pending: { label: 'Pending', cls: 'badge-warning' },
  in_progress: { label: 'In Progress', cls: 'badge-info' },
  resolved: { label: 'Resolved', cls: 'badge-success' },
};

export function ReportsPage({ reports, setReports, assets }) {
  const [modalMode, setModalMode] = useState(null);
  const [active, setActive] = useState(null);
  const [form, setForm] = useState({ assetId: '', reporter: '', description: '', status: 'pending' });
  const [toast, setToast] = useState('');

  const assetMap = useMemo(() => Object.fromEntries(assets.map((a) => [a.id, a])), [assets]);
  const reporterOptions = useMemo(
    () =>
      [...new Set(reports.map((r) => r.reporter).filter(Boolean))].map((name) => ({
        value: name,
        label: name,
      })),
    [reports],
  );

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  function openCreate() {
    setForm({
      assetId: String(assets[0]?.id ?? ''),
      reporter: '',
      description: '',
      status: 'pending',
    });
    setActive(null);
    setModalMode('create');
  }

  function openEdit(row) {
    setForm({
      assetId: String(row.assetId ?? ''),
      reporter: row.reporter ?? '',
      description: row.description,
      status: row.status,
    });
    setActive(row);
    setModalMode('edit');
  }

  async function handleSave(e) {
    e.preventDefault();
    const payload = {
      assetId: form.assetId,
      reporter: form.reporter,
      description: form.description,
      status: form.status,
    };

    try {
      if (modalMode === 'create') {
        const created = await api.reports.create(payload);
        setReports((prev) => [created, ...prev]);
      } else if (modalMode === 'edit' && active) {
        const updated = await api.reports.update(active.id, payload);
        setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      }
      setModalMode(null);
    } catch (err) {
      notify(err.message || 'Failed to save report');
    }
  }

  async function handleDelete(id) {
    try {
      await api.reports.remove(id);
      setReports((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      notify(err.message || 'Failed to delete report');
    }
  }

  async function handleBulkDelete(ids) {
    try {
      await api.reports.bulkRemove(ids);
      setReports((prev) => prev.filter((r) => !ids.includes(r.id)));
    } catch (err) {
      notify(err.message || 'Failed to delete selected reports');
    }
  }

  function handleExportCsv() {
    const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = ['Asset', 'Asset Code', 'Reporter', 'Description', 'Status', 'Created At'];
    const rows = reports.map((r) => [
      assetMap[r.assetId]?.name ?? '',
      assetMap[r.assetId]?.assetCode ?? '',
      r.reporter ?? '',
      r.description,
      r.status,
      r.createdAt,
    ]);
    const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reports-export.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <h1 className="page-title">Reports</h1>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <IconPlus size={16} /> New report
        </button>
      </div>

      {toast ? <div className="toast-banner">{toast}</div> : null}

      <DataTable
        rows={reports}
        columns={[
          { key: 'assetName', label: 'Asset', accessor: (r) => assetMap[r.assetId]?.name ?? '—' },
          { key: 'assetCode', label: 'Asset Code', accessor: (r) => assetMap[r.assetId]?.assetCode ?? '—' },
          { key: 'reporter', label: 'Reporter', accessor: (r) => r.reporter ?? '—' },
          { key: 'description', label: 'Description' },
          {
            key: 'status',
            label: 'Status',
            render: (val) => {
              const meta = REPORT_BADGES[val] ?? { label: val, cls: 'badge-secondary' };
              return <span className={`badge ${meta.cls}`}>{meta.label}</span>;
            },
          },
          { key: 'createdAt', label: 'Created at', defaultHidden: true },
        ]}
        filters={[
          {
            key: 'status',
            label: 'Status',
            options: [
              { value: 'pending', label: 'Pending' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'resolved', label: 'Resolved' },
            ],
            match: (row, val) => row.status === val,
          },
          {
            key: 'assetId',
            label: 'Asset',
            options: assets.map((a) => ({ value: String(a.id), label: a.name })),
            match: (row, val) => String(row.assetId) === val,
          },
          {
            key: 'reporter',
            label: 'Reporter',
            options: reporterOptions,
            match: (row, val) => row.reporter === val,
          },
        ]}
        searchPlaceholder="Search reports..."
        selectable
        onBulkDelete={handleBulkDelete}
        toolbarActions={
          <div className="toolbar-btn-group">
            <button type="button" className="btn btn-info btn-sm" onClick={handleExportCsv}>
              <IconDownload size={14} /> Export CSV
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
              <IconPrinter size={14} /> Print
            </button>
          </div>
        }
        renderRowActions={(row) => (
          <div className="row-actions">
            <button type="button" className="icon-btn" onClick={() => openEdit(row)} title="Edit">
              <IconEdit size={15} />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn-danger"
              onClick={() => handleDelete(row.id)}
              title="Delete"
            >
              <IconTrash size={15} />
            </button>
          </div>
        )}
      />

      <Modal
        open={modalMode === 'create' || modalMode === 'edit'}
        title={modalMode === 'create' ? 'Create Report' : 'Edit Report'}
        onClose={() => setModalMode(null)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalMode(null)}>Cancel</button>
            <button type="submit" form="report-form" className="btn btn-primary">Save</button>
          </>
        }
      >
        <form id="report-form" className="form-grid" onSubmit={handleSave}>
          <label className="form-field">
            <span className="form-label">Asset *</span>
            <select
              className="form-control"
              required
              value={form.assetId}
              onChange={(e) => setForm({ ...form, assetId: e.target.value })}
            >
              {assets.map((a) => (
                <option key={a.id} value={a.id}>{a.name} ({a.assetCode})</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span className="form-label">Reporter *</span>
            <input
              type="text"
              className="form-control"
              required
              placeholder="e.g. Maria Santos"
              value={form.reporter}
              onChange={(e) => setForm({ ...form, reporter: e.target.value })}
            />
          </label>
          <label className="form-field form-field-full">
            <span className="form-label">Description *</span>
            <textarea
              className="form-control"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>
          <label className="form-field">
            <span className="form-label">Status *</span>
            <select
              className="form-control"
              required
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </label>
        </form>
      </Modal>
    </div>
  );
}
