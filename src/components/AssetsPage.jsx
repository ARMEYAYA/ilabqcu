import { useMemo, useState } from 'react';
import DataTable from './DataTable.jsx';
import Modal from './Modal.jsx';
import { IconDownload, IconEdit, IconEye, IconPlus, IconTrash } from './Icons.jsx';

const STATUS_OPTIONS = [
  { value: 'available', label: 'Available' },
  { value: 'in_use', label: 'In Use' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'for_disposal', label: 'For Disposal' },
];

const STATUS_BADGE = {
  available: 'badge-success',
  in_use: 'badge-warning',
  maintenance: 'badge-danger',
  for_disposal: 'badge-secondary',
};

function downloadCsv(filename, headers, rows) {
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AssetsPage({
  assets,
  setAssets,
  brands,
  categories,
  buildings,
  classrooms,
  assetGroups,
  setAssetGroups,
  setReports,
}) {
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | 'view' | 'group'
  const [activeAsset, setActiveAsset] = useState(null);
  const [form, setForm] = useState({});
  const [groupForm, setGroupForm] = useState({});
  const [toast, setToast] = useState('');

  const brandMap = useMemo(() => Object.fromEntries(brands.map((b) => [b.id, b.name])), [brands]);
  const categoryMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c.name])), [categories]);
  const buildingMap = useMemo(() => Object.fromEntries(buildings.map((b) => [b.id, b.name])), [buildings]);
  const classroomMap = useMemo(() => Object.fromEntries(classrooms.map((c) => [c.id, c.roomNumber])), [classrooms]);
  const groupMap = useMemo(() => Object.fromEntries(assetGroups.map((g) => [g.id, g])), [assetGroups]);

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  function openCreate() {
    setForm({
      categoryId: String(categories[0]?.id ?? ''),
      brandId: String(brands[0]?.id ?? ''),
      name: '',
      serialNumber: '',
      terminalNumber: '',
      expiryDate: '',
      classroomId: String(classrooms[0]?.id ?? ''),
      buildingId: String(buildings[0]?.id ?? ''),
      status: 'available',
    });
    setActiveAsset(null);
    setModalMode('create');
  }

  function openEdit(row) {
    setForm({
      categoryId: String(row.categoryId),
      brandId: String(row.brandId),
      name: row.name,
      serialNumber: row.serialNumber,
      terminalNumber: row.terminalNumber ?? '',
      assetCode: row.assetCode,
      expiryDate: row.expiryDate ?? '',
      classroomId: String(row.classroomId),
      buildingId: String(row.buildingId),
      status: row.status,
    });
    setActiveAsset(row);
    setModalMode('edit');
  }

  function openView(row) {
    setActiveAsset(row);
    setModalMode('view');
  }

  function openCreateGroup() {
    const compKeys = ['monitor', 'system_unit', 'keyboard', 'mouse', 'ups'];
    const initialComponents = {};
    compKeys.forEach((k) => {
      initialComponents[k] = {
        categoryId: String(categories[0]?.id ?? ''),
        brandId: String(brands[0]?.id ?? ''),
        serialNumber: '',
        terminalNumber: '',
        expiryDate: '',
      };
    });
    setGroupForm({
      name: '',
      classroomId: String(classrooms[0]?.id ?? ''),
      components: initialComponents,
    });
    setModalMode('group');
  }

  function handleSaveAsset(e) {
    e.preventDefault();
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    if (modalMode === 'create') {
      const nextId = (assets.reduce((m, a) => Math.max(m, a.id), 0) || 0) + 1;
      const newAsset = {
        id: nextId,
        assetCode: `AST-${String(nextId).padStart(4, '0')}`,
        categoryId: Number(form.categoryId),
        brandId: Number(form.brandId),
        name: form.name,
        assetGroupId: null,
        serialNumber: form.serialNumber,
        terminalNumber: form.terminalNumber || null,
        classroomId: Number(form.classroomId),
        buildingId: Number(form.buildingId),
        status: form.status,
        expiryDate: form.expiryDate || null,
        createdAt: now,
        updatedAt: now,
      };
      setAssets((prev) => [newAsset, ...prev]);
      if (newAsset.status === 'maintenance' && setReports) {
        setReports((prev) => [
          {
            id: (prev.reduce((m, r) => Math.max(m, r.id), 0) || 0) + 1,
            assetId: newAsset.id,
            reporterId: 1,
            description: `Asset ${newAsset.assetCode} (${newAsset.name}) requires maintenance.`,
            status: 'pending',
            createdAt: now,
          },
          ...prev,
        ]);
      }
      notify(`Created ${newAsset.name}`);
    } else if (modalMode === 'edit' && activeAsset) {
      setAssets((prev) =>
        prev.map((a) =>
          a.id === activeAsset.id
            ? {
                ...a,
                categoryId: Number(form.categoryId),
                brandId: Number(form.brandId),
                name: form.name,
                serialNumber: form.serialNumber,
                terminalNumber: form.terminalNumber || null,
                classroomId: Number(form.classroomId),
                buildingId: Number(form.buildingId),
                status: form.status,
                expiryDate: form.expiryDate || null,
                updatedAt: now,
              }
            : a,
        ),
      );
      notify(`Updated ${form.name}`);
    }
    setModalMode(null);
  }

  function handleSaveGroup(e) {
    e.preventDefault();
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const classroom = classrooms.find((c) => c.id === Number(groupForm.classroomId));
    const nextGroupId = (assetGroups.reduce((m, g) => Math.max(m, g.id), 0) || 0) + 1;
    const newGroup = {
      id: nextGroupId,
      name: groupForm.name,
      code: `GRP-${String(nextGroupId).padStart(3, '0')}`,
      classroomId: Number(groupForm.classroomId),
    };
    setAssetGroups((prev) => [...prev, newGroup]);

    const labels = {
      monitor: 'Monitor',
      system_unit: 'System Unit',
      keyboard: 'Keyboard',
      mouse: 'Mouse',
      ups: 'UPS',
    };
    let maxAssetId = assets.reduce((m, a) => Math.max(m, a.id), 0) || 0;
    const createdAssets = Object.entries(labels).map(([key, label]) => {
      maxAssetId += 1;
      const comp = groupForm.components[key];
      return {
        id: maxAssetId,
        assetCode: `AST-${String(maxAssetId).padStart(4, '0')}`,
        categoryId: Number(comp.categoryId),
        brandId: Number(comp.brandId),
        name: label,
        assetGroupId: nextGroupId,
        serialNumber: comp.serialNumber || `SN-GRP-${maxAssetId}`,
        terminalNumber: comp.terminalNumber || null,
        classroomId: Number(groupForm.classroomId),
        buildingId: classroom?.buildingId ?? 1,
        status: 'available',
        expiryDate: comp.expiryDate || null,
        createdAt: now,
        updatedAt: now,
      };
    });
    setAssets((prev) => [...createdAssets, ...prev]);
    notify(`Created asset group ${newGroup.name} (5 assets)`);
    setModalMode(null);
  }

  function handleDelete(row) {
    setAssets((prev) => prev.filter((a) => a.id !== row.id));
    notify(`Deleted ${row.name}`);
  }

  function handleBulkDelete(ids) {
    setAssets((prev) => prev.filter((a) => !ids.includes(a.id)));
    notify(`Deleted ${ids.length} assets`);
  }

  function handleExport() {
    downloadCsv(
      'assets-export.csv',
      ['Asset Code', 'Category', 'Brand', 'Name', 'Asset Group', 'Serial Number', 'Terminal', 'Classroom', 'Building', 'Status', 'Expiry Date'],
      assets.map((a) => [
        a.assetCode,
        categoryMap[a.categoryId],
        brandMap[a.brandId],
        a.name,
        groupMap[a.assetGroupId]?.name ?? '',
        a.serialNumber,
        a.terminalNumber ?? '',
        classroomMap[a.classroomId],
        buildingMap[a.buildingId],
        a.status,
        a.expiryDate ?? '',
      ]),
    );
    notify('Exported assets CSV');
  }

  const columns = [
    {
      key: 'assetCode',
      label: 'Asset code',
      render: (val) => <span className="badge badge-info">{val}</span>,
    },
    { key: 'category', label: 'Category', accessor: (r) => categoryMap[r.categoryId] ?? '—' },
    { key: 'brand', label: 'Brand', accessor: (r) => brandMap[r.brandId] ?? '—' },
    { key: 'name', label: 'Name' },
    {
      key: 'assetGroup',
      label: 'Asset Group',
      accessor: (r) => groupMap[r.assetGroupId]?.name ?? '—',
    },
    {
      key: 'groupCode',
      label: 'Group Code',
      accessor: (r) => groupMap[r.assetGroupId]?.code ?? '',
      render: (val) => (val ? <span className="badge badge-info">{val}</span> : '—'),
    },
    { key: 'serialNumber', label: 'Serial number' },
    { key: 'terminalNumber', label: 'Terminal number' },
    { key: 'classroom', label: 'Classroom', accessor: (r) => classroomMap[r.classroomId] ?? '—' },
    { key: 'building', label: 'Building', accessor: (r) => buildingMap[r.buildingId] ?? '—' },
    {
      key: 'status',
      label: 'Status',
      render: (val) => <span className={`badge ${STATUS_BADGE[val] ?? 'badge-info'}`}>{val}</span>,
    },
    { key: 'expiryDate', label: 'Expiry date' },
    { key: 'createdAt', label: 'Created at', defaultHidden: true },
    { key: 'updatedAt', label: 'Updated at', defaultHidden: true },
  ];

  const filters = [
    {
      key: 'categoryId',
      label: 'Category',
      options: categories.map((c) => ({ value: String(c.id), label: c.name })),
      match: (row, val) => String(row.categoryId) === val,
    },
    {
      key: 'brandId',
      label: 'Brand',
      options: brands.map((b) => ({ value: String(b.id), label: b.name })),
      match: (row, val) => String(row.brandId) === val,
    },
    {
      key: 'classroomId',
      label: 'Classroom',
      options: classrooms.map((c) => ({ value: String(c.id), label: c.roomNumber })),
      match: (row, val) => String(row.classroomId) === val,
    },
    {
      key: 'buildingId',
      label: 'Building',
      options: buildings.map((b) => ({ value: String(b.id), label: b.name })),
      match: (row, val) => String(row.buildingId) === val,
    },
    {
      key: 'status',
      label: 'Status',
      options: STATUS_OPTIONS,
      match: (row, val) => row.status === val,
    },
  ];

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <h1 className="page-title">Assets</h1>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <IconPlus size={16} /> New asset
          </button>
          <button type="button" className="btn btn-outline" onClick={openCreateGroup}>
            <IconPlus size={16} /> Create Asset Group
          </button>
        </div>
      </div>

      {toast ? <div className="toast-banner">{toast}</div> : null}

      <DataTable
        rows={assets}
        columns={columns}
        filters={filters}
        searchPlaceholder="Search assets..."
        selectable
        onBulkDelete={handleBulkDelete}
        toolbarActions={
          <button type="button" className="btn btn-info btn-sm" onClick={handleExport}>
            <IconDownload size={14} /> Export CSV
          </button>
        }
        renderRowActions={(row) => (
          <div className="row-actions">
            <button type="button" className="icon-btn" onClick={() => openView(row)} title="View">
              <IconEye size={15} />
            </button>
            <button type="button" className="icon-btn" onClick={() => openEdit(row)} title="Edit">
              <IconEdit size={15} />
            </button>
            <button type="button" className="icon-btn icon-btn-danger" onClick={() => handleDelete(row)} title="Delete">
              <IconTrash size={15} />
            </button>
          </div>
        )}
      />

      <Modal
        open={modalMode === 'create' || modalMode === 'edit'}
        title={modalMode === 'create' ? 'Create Asset' : `Edit ${activeAsset?.name ?? 'Asset'}`}
        onClose={() => setModalMode(null)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalMode(null)}>
              Cancel
            </button>
            <button type="submit" form="asset-form" className="btn btn-primary">
              {modalMode === 'create' ? 'Create' : 'Save changes'}
            </button>
          </>
        }
      >
        <form id="asset-form" className="form-grid" onSubmit={handleSaveAsset}>
          <label className="form-field">
            <span className="form-label">Category *</span>
            <select
              className="form-control"
              required
              value={form.categoryId ?? ''}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span className="form-label">Brand *</span>
            <select
              className="form-control"
              required
              value={form.brandId ?? ''}
              onChange={(e) => setForm({ ...form, brandId: e.target.value })}
            >
              {brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span className="form-label">Name *</span>
            <input
              type="text"
              className="form-control"
              required
              value={form.name ?? ''}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label className="form-field">
            <span className="form-label">Serial Number *</span>
            <input
              type="text"
              className="form-control"
              required
              value={form.serialNumber ?? ''}
              onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
            />
          </label>
          {modalMode === 'edit' ? (
            <label className="form-field">
              <span className="form-label">Asset Code</span>
              <input type="text" className="form-control" disabled value={form.assetCode ?? ''} />
            </label>
          ) : null}
          <label className="form-field">
            <span className="form-label">Terminal Number</span>
            <input
              type="text"
              className="form-control"
              value={form.terminalNumber ?? ''}
              onChange={(e) => setForm({ ...form, terminalNumber: e.target.value })}
            />
          </label>
          <label className="form-field">
            <span className="form-label">Classroom *</span>
            <select
              className="form-control"
              required
              value={form.classroomId ?? ''}
              onChange={(e) => setForm({ ...form, classroomId: e.target.value })}
            >
              {classrooms.map((c) => (
                <option key={c.id} value={c.id}>{c.roomNumber}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span className="form-label">Building *</span>
            <select
              className="form-control"
              required
              value={form.buildingId ?? ''}
              onChange={(e) => setForm({ ...form, buildingId: e.target.value })}
            >
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span className="form-label">Status *</span>
            <select
              className="form-control"
              required
              value={form.status ?? 'available'}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span className="form-label">Expiry Date</span>
            <input
              type="date"
              className="form-control"
              value={(form.expiryDate ?? '').slice(0, 10)}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            />
          </label>
        </form>
      </Modal>

      <Modal
        open={modalMode === 'view' && Boolean(activeAsset)}
        title={activeAsset?.name ?? 'Asset Details'}
        onClose={() => setModalMode(null)}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setModalMode(null)}>
            Close
          </button>
        }
      >
        {activeAsset ? (
          <div className="detail-grid">
            <div><span className="detail-label">Asset Code</span><strong>{activeAsset.assetCode}</strong></div>
            <div><span className="detail-label">Status</span><strong>{activeAsset.status}</strong></div>
            <div><span className="detail-label">Category</span><strong>{categoryMap[activeAsset.categoryId]}</strong></div>
            <div><span className="detail-label">Brand</span><strong>{brandMap[activeAsset.brandId]}</strong></div>
            <div><span className="detail-label">Serial Number</span><strong>{activeAsset.serialNumber}</strong></div>
            <div><span className="detail-label">Terminal Number</span><strong>{activeAsset.terminalNumber ?? '—'}</strong></div>
            <div><span className="detail-label">Classroom</span><strong>{classroomMap[activeAsset.classroomId]}</strong></div>
            <div><span className="detail-label">Building</span><strong>{buildingMap[activeAsset.buildingId]}</strong></div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={modalMode === 'group'}
        title="Create Asset Group"
        wide
        onClose={() => setModalMode(null)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalMode(null)}>
              Cancel
            </button>
            <button type="submit" form="group-form" className="btn btn-primary">
              Create Group
            </button>
          </>
        }
      >
        <form id="group-form" onSubmit={handleSaveGroup}>
          <div className="form-grid" style={{ marginBottom: '16px' }}>
            <label className="form-field">
              <span className="form-label">Group Name *</span>
              <input
                type="text"
                className="form-control"
                required
                placeholder="e.g. Lab Station 11"
                value={groupForm.name ?? ''}
                onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
              />
            </label>
            <label className="form-field">
              <span className="form-label">Classroom *</span>
              <select
                className="form-control"
                required
                value={groupForm.classroomId ?? ''}
                onChange={(e) => setGroupForm({ ...groupForm, classroomId: e.target.value })}
              >
                {classrooms.map((c) => (
                  <option key={c.id} value={c.id}>{c.roomNumber}</option>
                ))}
              </select>
            </label>
          </div>
          {[
            ['monitor', 'Monitor'],
            ['system_unit', 'System Unit'],
            ['keyboard', 'Keyboard'],
            ['mouse', 'Mouse'],
            ['ups', 'UPS'],
          ].map(([key, label]) => {
            const comp = groupForm.components?.[key] ?? {};
            const updateComp = (field, value) =>
              setGroupForm((prev) => ({
                ...prev,
                components: {
                  ...prev.components,
                  [key]: { ...prev.components[key], [field]: value },
                },
              }));
            return (
              <div key={key} className="group-section">
                <h4 className="group-section-title">{label}</h4>
                <div className="form-grid">
                  <label className="form-field">
                    <span className="form-label">Category</span>
                    <select
                      className="form-control"
                      value={comp.categoryId ?? ''}
                      onChange={(e) => updateComp('categoryId', e.target.value)}
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="form-field">
                    <span className="form-label">Brand</span>
                    <select
                      className="form-control"
                      value={comp.brandId ?? ''}
                      onChange={(e) => updateComp('brandId', e.target.value)}
                    >
                      {brands.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="form-field">
                    <span className="form-label">Serial Number</span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder={`SN-${key.toUpperCase()}`}
                      value={comp.serialNumber ?? ''}
                      onChange={(e) => updateComp('serialNumber', e.target.value)}
                    />
                  </label>
                  <label className="form-field">
                    <span className="form-label">Terminal Number</span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="TN-11"
                      value={comp.terminalNumber ?? ''}
                      onChange={(e) => updateComp('terminalNumber', e.target.value)}
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </form>
      </Modal>
    </div>
  );
}
