import { useMemo, useState } from 'react';
import DataTable from './DataTable.jsx';
import {
  IconCheckCircle,
  IconCube,
  IconRefresh,
  IconTrash,
  IconWarning,
} from './Icons.jsx';

const STATUS_META = {
  available: { label: 'Available', badge: 'badge-success', color: '#10b981', border: '#06b47d' },
  in_use: { label: 'In use', badge: 'badge-warning', color: '#f59e0b', border: '#d97706' },
  maintenance: { label: 'Maintenance', badge: 'badge-danger', color: '#ef4444', border: '#dc2626' },
  for_disposal: { label: 'For disposal', badge: 'badge-secondary', color: '#94a3b8', border: '#64748b' },
};

export default function DashboardPage({ assets, assetGroups, classrooms }) {
  const [hoveredSlice, setHoveredSlice] = useState(null);

  const counts = useMemo(() => {
    const total = assets.length;
    const available = assets.filter((a) => a.status === 'available').length;
    const inUse = assets.filter((a) => a.status === 'in_use').length;
    const maintenance = assets.filter((a) => a.status === 'maintenance').length;
    const forDisposal = assets.filter((a) => a.status === 'for_disposal').length;
    return { total, available, inUse, maintenance, forDisposal };
  }, [assets]);

  const terminalRows = useMemo(() => {
    const groupMap = Object.fromEntries(assetGroups.map((g) => [g.id, g.name]));
    const roomMap = Object.fromEntries(classrooms.map((c) => [c.id, c.roomNumber]));
    return assets
      .filter((a) => a.assetGroupId && a.terminalNumber)
      .map((a) => ({
        ...a,
        assetGroupName: groupMap[a.assetGroupId] ?? 'Unassigned',
        classroomRoom: roomMap[a.classroomId] ?? '—',
      }))
      .sort((a, b) => String(a.terminalNumber).localeCompare(String(b.terminalNumber)));
  }, [assets, assetGroups, classrooms]);

  const terminalColumns = [
    {
      key: 'terminalNumber',
      label: 'Terminal',
      render: (val) => <span className="badge badge-info">{val}</span>,
    },
    { key: 'assetGroupName', label: 'Asset Group' },
    { key: 'name', label: 'Asset' },
    { key: 'classroomRoom', label: 'Classroom' },
    {
      key: 'status',
      label: 'Status',
      render: (val) => {
        const meta = STATUS_META[val] ?? { label: val, badge: 'badge-info' };
        return <span className={`badge ${meta.badge}`}>{meta.label.toLowerCase()}</span>;
      },
    },
  ];

  const chartSlices = useMemo(() => {
    const items = [
      { key: 'available', label: 'Available', value: counts.available, color: '#10b981' },
      { key: 'in_use', label: 'In use', value: counts.inUse, color: '#f59e0b' },
      { key: 'maintenance', label: 'Maintenance', value: counts.maintenance, color: '#ef4444' },
      { key: 'for_disposal', label: 'For disposal', value: counts.forDisposal, color: '#94a3b8' },
    ];
    const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
    const radius = 72;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    return items.map((item) => {
      const length = (item.value / total) * circumference;
      const slice = {
        ...item,
        dashArray: `${length} ${circumference - length}`,
        dashOffset: -offset,
        pct: Math.round((item.value / total) * 100),
      };
      offset += length;
      return slice;
    });
  }, [counts]);

  const statCards = [
    {
      label: 'Total assets',
      value: counts.total,
      desc: 'All tracked assets',
      tone: 'tone-info',
      Icon: IconCube,
    },
    {
      label: 'Available',
      value: counts.available,
      desc: 'Ready for use',
      tone: 'tone-success',
      Icon: IconCheckCircle,
    },
    {
      label: 'In use',
      value: counts.inUse,
      desc: 'Currently assigned',
      tone: 'tone-warning',
      Icon: IconRefresh,
    },
    {
      label: 'Maintenance',
      value: counts.maintenance,
      desc: 'Needs attention',
      tone: 'tone-danger',
      Icon: IconWarning,
    },
    {
      label: 'For disposal',
      value: counts.forDisposal,
      desc: 'Marked for disposal',
      tone: 'tone-secondary',
      Icon: IconTrash,
    },
  ];

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <section className="stats-grid" aria-label="Asset statistics">
        {statCards.map(({ label, value, desc, tone, Icon }) => (
          <div key={label} className="card stat-card">
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
            <div className={`stat-desc ${tone}`}>
              <span>{desc}</span>
              <Icon size={16} />
            </div>
          </div>
        ))}
      </section>

      <DataTable
        heading="Group Assets per Terminal"
        rows={terminalRows}
        columns={terminalColumns}
        searchPlaceholder="Search terminals or assets..."
        emptyText="No assets"
      />

      <section className="card chart-card">
        <div className="chart-header">
          <h2 className="table-heading">Asset Status Overview</h2>
        </div>
        <div className="chart-body">
          <div className="donut-wrap">
            <svg viewBox="0 0 200 200" className="donut-svg" aria-label="Asset Status Overview chart">
              <circle cx="100" cy="100" r="72" fill="none" stroke="#e5e7eb" strokeWidth="26" />
              {chartSlices.map((slice) => (
                <circle
                  key={slice.key}
                  cx="100"
                  cy="100"
                  r="72"
                  fill="none"
                  stroke={slice.color}
                  strokeWidth={hoveredSlice === slice.key ? '30' : '26'}
                  strokeDasharray={slice.dashArray}
                  strokeDashoffset={slice.dashOffset}
                  transform="rotate(-90 100 100)"
                  style={{ cursor: 'pointer', transition: 'stroke-width 0.15s ease' }}
                  onMouseEnter={() => setHoveredSlice(slice.key)}
                  onMouseLeave={() => setHoveredSlice(null)}
                />
              ))}
              <text x="100" y="95" textAnchor="middle" className="donut-center-num">
                {hoveredSlice
                  ? chartSlices.find((s) => s.key === hoveredSlice)?.value
                  : counts.total}
              </text>
              <text x="100" y="116" textAnchor="middle" className="donut-center-label">
                {hoveredSlice
                  ? chartSlices.find((s) => s.key === hoveredSlice)?.label
                  : 'Total assets'}
              </text>
            </svg>
          </div>

          <div className="chart-legend">
            {chartSlices.map((slice) => (
              <div
                key={slice.key}
                className={`legend-row ${hoveredSlice === slice.key ? 'active' : ''}`}
                onMouseEnter={() => setHoveredSlice(slice.key)}
                onMouseLeave={() => setHoveredSlice(null)}
              >
                <span className="legend-dot" style={{ backgroundColor: slice.color }} />
                <span className="legend-name">{slice.label}</span>
                <span className="legend-val">
                  {slice.value} ({slice.pct}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
