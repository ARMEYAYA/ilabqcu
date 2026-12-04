import { useMemo, useState } from 'react';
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

export function BrandsPage({ brands, setBrands, assets }) {
  const [modalMode, setModalMode] = useState(null);
  const [active, setActive] = useState(null);
  const [name, setName] = useState('');

  const assetCounts = useMemo(() => {
    const map = {};
    assets.forEach((a) => {
      map[a.brandId] = (map[a.brandId] || 0) + 1;
    });
    return map;
  }, [assets]);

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

  function handleSave(e) {
    e.preventDefault();
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    if (modalMode === 'create') {
      const nextId = (brands.reduce((m, b) => Math.max(m, b.id), 0) || 0) + 1;
      setBrands((prev) => [...prev, { id: nextId, name, createdAt: now, updatedAt: now }]);
    } else if (modalMode === 'edit' && active) {
      setBrands((prev) =>
        prev.map((b) => (b.id === active.id ? { ...b, name, updatedAt: now } : b)),
      );
    }
    setModalMode(null);
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <h1 className="page-title">Brands</h1>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <IconPlus size={16} /> New brand
        </button>
      </div>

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
        onBulkDelete={(ids) => setBrands((prev) => prev.filter((b) => !ids.includes(b.id)))}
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
              onClick={() => setBrands((prev) => prev.filter((b) => b.id !== row.id))}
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

  const assetCounts = useMemo(() => {
    const map = {};
    assets.forEach((a) => {
      map[a.categoryId] = (map[a.categoryId] || 0) + 1;
    });
    return map;
  }, [assets]);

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

  function handleSave(e) {
    e.preventDefault();
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    if (modalMode === 'create') {
      const nextId = (categories.reduce((m, c) => Math.max(m, c.id), 0) || 0) + 1;
      setCategories((prev) => [...prev, { id: nextId, name, createdAt: now, updatedAt: now }]);
    } else if (modalMode === 'edit' && active) {
      setCategories((prev) =>
        prev.map((c) => (c.id === active.id ? { ...c, name, updatedAt: now } : c)),
      );
    }
    setModalMode(null);
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <h1 className="page-title">Categories</h1>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <IconPlus size={16} /> New category
        </button>
      </div>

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
        onBulkDelete={(ids) => setCategories((prev) => prev.filter((c) => !ids.includes(c.id)))}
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
              onClick={() => setCategories((prev) => prev.filter((c) => c.id !== row.id))}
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

  function handleSave(e) {
    e.preventDefault();
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    if (modalMode === 'create') {
      const nextId = (buildings.reduce((m, b) => Math.max(m, b.id), 0) || 0) + 1;
      setBuildings((prev) => [
        ...prev,
        { id: nextId, name: form.name, code: form.code, isActive: true, deletedAt: null, createdAt: now },
      ]);
    } else if (modalMode === 'edit' && active) {
      setBuildings((prev) =>
        prev.map((b) => (b.id === active.id ? { ...b, name: form.name, code: form.code } : b)),
      );
    }
    setModalMode(null);
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <h1 className="page-title">Buildings</h1>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <IconPlus size={16} /> New building
        </button>
      </div>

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
        onBulkDelete={(ids) => setBuildings((prev) => prev.filter((b) => !ids.includes(b.id)))}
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
              onClick={() => setBuildings((prev) => prev.filter((b) => b.id !== row.id))}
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

  const buildingMap = useMemo(() => Object.fromEntries(buildings.map((b) => [b.id, b])), [buildings]);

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
      buildingId: String(row.buildingId),
      roomNumber: row.roomNumber,
      code: row.code,
      floor: String(row.floor),
      isActive: row.isActive,
    });
    setActive(row);
    setModalMode('edit');
  }

  function handleSave(e) {
    e.preventDefault();
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    if (modalMode === 'create') {
      const nextId = (classrooms.reduce((m, c) => Math.max(m, c.id), 0) || 0) + 1;
      setClassrooms((prev) => [
        ...prev,
        {
          id: nextId,
          buildingId: Number(form.buildingId),
          roomNumber: form.roomNumber,
          code: form.code,
          floor: Number(form.floor),
          isActive: form.isActive,
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
        },
      ]);
    } else if (modalMode === 'edit' && active) {
      setClassrooms((prev) =>
        prev.map((c) =>
          c.id === active.id
            ? {
                ...c,
                buildingId: Number(form.buildingId),
                roomNumber: form.roomNumber,
                code: form.code,
                floor: Number(form.floor),
                isActive: form.isActive,
                updatedAt: now,
              }
            : c,
        ),
      );
    }
    setModalMode(null);
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <h1 className="page-title">Classrooms</h1>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <IconPlus size={16} /> New classroom
        </button>
      </div>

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
        onBulkDelete={(ids) => setClassrooms((prev) => prev.filter((c) => !ids.includes(c.id)))}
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
              onClick={() => setClassrooms((prev) => prev.filter((c) => c.id !== row.id))}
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
                const b = buildingMap[Number(e.target.value)];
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

export function ReportsPage({ reports, setReports, assets, reporters }) {
  const [modalMode, setModalMode] = useState(null);
  const [active, setActive] = useState(null);
  const [form, setForm] = useState({ assetId: '', reporterId: '', description: '', status: 'pending' });

  const assetMap = useMemo(() => Object.fromEntries(assets.map((a) => [a.id, a])), [assets]);
  const reporterMap = useMemo(() => Object.fromEntries(reporters.map((r) => [r.id, r.name])), [reporters]);

  function openCreate() {
    setForm({
      assetId: String(assets[0]?.id ?? ''),
      reporterId: String(reporters[0]?.id ?? ''),
      description: '',
      status: 'pending',
    });
    setActive(null);
    setModalMode('create');
  }

  function openEdit(row) {
    setForm({
      assetId: String(row.assetId),
      reporterId: String(row.reporterId),
      description: row.description,
      status: row.status,
    });
    setActive(row);
    setModalMode('edit');
  }

  function handleSave(e) {
    e.preventDefault();
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    if (modalMode === 'create') {
      const nextId = (reports.reduce((m, r) => Math.max(m, r.id), 0) || 0) + 1;
      setReports((prev) => [
        {
          id: nextId,
          assetId: Number(form.assetId),
          reporterId: Number(form.reporterId),
          description: form.description,
          status: form.status,
          createdAt: now,
        },
        ...prev,
      ]);
    } else if (modalMode === 'edit' && active) {
      setReports((prev) =>
        prev.map((r) =>
          r.id === active.id
            ? {
                ...r,
                assetId: Number(form.assetId),
                reporterId: Number(form.reporterId),
                description: form.description,
                status: form.status,
              }
            : r,
        ),
      );
    }
    setModalMode(null);
  }

  function handleExportCsv() {
    const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = ['Asset', 'Asset Code', 'Reporter', 'Description', 'Status', 'Created At'];
    const rows = reports.map((r) => [
      assetMap[r.assetId]?.name ?? '',
      assetMap[r.assetId]?.assetCode ?? '',
      reporterMap[r.reporterId] ?? '',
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

      <DataTable
        rows={reports}
        columns={[
          { key: 'assetName', label: 'Asset', accessor: (r) => assetMap[r.assetId]?.name ?? '—' },
          { key: 'assetCode', label: 'Asset Code', accessor: (r) => assetMap[r.assetId]?.assetCode ?? '—' },
          { key: 'reporter', label: 'Reporter', accessor: (r) => reporterMap[r.reporterId] ?? '—' },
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
            key: 'reporterId',
            label: 'Reporter',
            options: reporters.map((rep) => ({ value: String(rep.id), label: rep.name })),
            match: (row, val) => String(row.reporterId) === val,
          },
        ]}
        searchPlaceholder="Search reports..."
        selectable
        onBulkDelete={(ids) => setReports((prev) => prev.filter((r) => !ids.includes(r.id)))}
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
            <select
              className="form-control"
              required
              value={form.reporterId}
              onChange={(e) => setForm({ ...form, reporterId: e.target.value })}
            >
              {reporters.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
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
