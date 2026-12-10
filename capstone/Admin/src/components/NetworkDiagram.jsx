import { useLayoutEffect, useRef, useState } from 'react';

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
    statuses: {
      'Table A:3': 'critical',
      'Table D:2': 'critical',
      'Table B:8': 'warning',
      'Table C:10': 'offline',
    },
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
    tables: Array.from({ length: 8 }, (_, index) => ({
      name: `Table ${index + 1}`,
      count: 4,
    })),
    statuses: {
      'Table 2:3': 'critical',
      'Table 6:1': 'warning',
      'Table 8:4': 'offline',
    },
    alerts: [
      { table: 'Table 2', pc: 3, message: 'link down', status: 'critical', time: '10:39' },
      { table: 'Table 6', pc: 1, message: 'high latency', status: 'warning', time: '10:21' },
      { table: 'Table 8', pc: 4, message: 'powered off', status: 'offline', time: '09:58' },
    ],
  },
};

const statusLabels = {
  online: 'Online',
  warning: 'Warning',
  critical: 'Critical',
  offline: 'Offline',
};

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

export default function NetworkDiagramPage() {
  const [activeLab, setActiveLab] = useState('bautista');
  const [activeFloor, setActiveFloor] = useState(networkLabs.bautista.floors[0]);
  const [activeRoom, setActiveRoom] = useState(networkLabs.bautista.roomsByFloor[5][0]);
  const [selectedPc, setSelectedPc] = useState(null);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [deviceModalOpen, setDeviceModalOpen] = useState(false);
  const [deviceTab, setDeviceTab] = useState('overview');
  const [pingMessage, setPingMessage] = useState('');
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
    const tableNumber =
      Number(table.replace('Table ', '')) || table.charCodeAt(table.length - 1) - 64;
    setSelectedPc({
      table,
      pc,
      tableNumber,
      status: lab.statuses[`${table}:${pc}`] ?? 'online',
    });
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
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={activeLab === key}
                  className={`network-tab ${activeLab === key ? 'active' : ''}`}
                  onClick={() => chooseLab(key)}
                >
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
                <div
                  className="network-floor-options"
                  role="group"
                  aria-label={`Bautista floor ${activeFloor} rooms`}
                >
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
        <div className="network-room-label">
          {lab.name} · Floor {activeFloor} · {roomLabel}
        </div>
      </div>

      <div className="network-dashboard">
        <section
          ref={floorRef}
          className="network-floor"
          aria-label={`${lab.name} floor ${activeFloor} network layout`}
        >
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
                { id: 'SW1', type: 'switch', label: 'Switch' },
                { id: 'R1', type: 'router', label: 'Router' },
                { id: 'SW2', type: 'switch', label: 'Switch' },
              ].map(({ id, type, label }, index) => (
                <button className={`network-equipment-item ${type} ${id.toLowerCase()}`} key={id} type="button" onClick={() => { setSelectedDevice({ id, type, label }); setSelectedPc(null); setPingMessage(''); }} aria-label={`View ${id} ${label} details`}>
                  <div
                    ref={id === 'SW2' ? switchRef : undefined}
                    className={`network-equipment-icon ${type}`}
                  >
                    <NetworkEquipmentIcon type={type} />
                  </div>
                  <span>{id}</span>
                  {index < 2 ? <i className="network-equipment-link" aria-hidden="true" /> : null}
                </button>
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
                      <button
                        key={pc}
                        type="button"
                        className={`network-pc ${status}`}
                        aria-label={`${table.name} PC ${pc}, ${statusLabels[status]}`}
                        aria-pressed={selectedPc?.table === table.name && selectedPc?.pc === pc}
                        onClick={() => selectPc(table.name, pc)}
                      >
                        <span className="pc-monitor">
                          <i />
                        </span>
                        <span className="pc-number">{pc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="network-printer">
            <span className="printer-icon" />
            Printer
          </div>
          {activeLab === 'korphil' && <div className="network-aisle">AISLE</div>}
          <div className="floor-edge floor-back">BACK</div>
          <div className="network-door">Door</div>
          <div className="network-legend">
            {Object.entries(statusLabels).map(([status, label]) => (
              <span key={status}>
                <i className={`status-dot ${status}`} />
                {label}
              </span>
            ))}
          </div>
        </section>

        <aside className="network-sidebar">
          <section className="network-summary card">
            <span className="network-eyebrow">{roomLabel}</span>
            <div className="network-total">
              {pcCount}
              <span>PCs · 1 printer</span>
            </div>
            <div className="network-status-grid">
              {Object.entries(statusLabels).map(([status, label]) => (
                <div className={`network-status-card ${status}`} key={status}>
                  <strong>{statusCounts[status]}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </section>

          {selectedDevice && (
            <section className="network-device-summary card">
              <div className="network-device-summary-title"><div className={`network-device-badge ${selectedDevice.type}`}><NetworkEquipmentIcon type={selectedDevice.type} /></div><div><strong>{selectedDevice.label} {selectedDevice.id}</strong><span><i className="status-dot online" /> Online</span></div></div>
              <dl><dt>Device name</dt><dd>{selectedDevice.id}-{activeLab === 'bautista' ? 'BAU' : 'KOR'}-{activeRoom}</dd><dt>IP address</dt><dd>10.{activeLab === 'bautista' ? '20' : '30'}.{activeFloor}.{selectedDevice.id === 'R1' ? '1' : selectedDevice.id === 'SW1' ? '2' : '3'}</dd><dt>Model</dt><dd>{selectedDevice.id === 'R1' ? 'Cisco ISR 4321' : 'Cisco Catalyst 2960'}</dd><dt>Uptime</dt><dd>18d 4h</dd><dt>Ports used</dt><dd>{selectedDevice.id === 'R1' ? '3/4' : '17/24'}</dd></dl>
              <div className="network-device-summary-connections"><span>CONNECTED</span>{(selectedDevice.id === 'R1' ? ['SW1', 'SW2'] : selectedDevice.id === 'SW1' ? ['R1', 'TCP-01–08'] : ['R1', 'TCP-17–24']).map((name) => <span key={name}><i className="status-dot online" />{name}</span>)}</div>
              <div className="network-device-summary-actions"><button type="button" className="btn btn-primary" onClick={() => setPingMessage('Ping response · 2 ms')}>Ping</button><button type="button" className="btn btn-secondary" onClick={() => { setDeviceTab('overview'); setDeviceModalOpen(true); }}>View details</button></div>
              {pingMessage && <span className="network-ping-message" role="status">{pingMessage}</span>}
            </section>
          )}

          {selectedPc && (
            <section className="network-selected card" aria-live="polite">
              <div className="network-selected-heading">
                <strong>
                  {selectedPc.table} · PC {selectedPc.pc}
                </strong>
                <button
                  type="button"
                  className="network-clear-selection"
                  onClick={() => setSelectedPc(null)}
                  aria-label="Close computer details"
                >
                  ×
                </button>
              </div>
              <span className={`network-selected-status ${selectedPc.status}`}>
                <i className={`status-dot ${selectedPc.status}`} />
                {statusLabels[selectedPc.status]}
              </span>
              <span className="network-ip">
                192.168.{activeLab === 'bautista' ? '20' : '30'}.
                {selectedPc.pc + selectedPc.tableNumber * 10}
              </span>
              <span className="network-selected-hint">
                Click another computer to view its status.
              </span>
            </section>
          )}

          <section className="network-alerts card">
            <h2>
              Recent alerts <span>{lab.alerts.length}</span>
            </h2>
            {lab.alerts.map((alert) => (
              <button
                type="button"
                className="network-alert"
                key={`${alert.table}-${alert.pc}`}
                onClick={() => selectPc(alert.table, alert.pc)}
              >
                <i className={`status-dot ${alert.status}`} />
                <span className="network-alert-copy">
                  <strong>
                    {alert.table} · PC {alert.pc}
                  </strong>{' '}
                  {alert.message}
                </span>
                <time>{alert.time}</time>
              </button>
            ))}
          </section>
        </aside>
      </div>
      {deviceModalOpen && selectedDevice && (
        <div className="network-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedDevice(null); }}>
          <section className="network-device-modal" role="dialog" aria-modal="true" aria-labelledby="network-device-title">
            <header className="network-device-modal-header">
              <div className={`network-device-badge ${selectedDevice.type}`}><NetworkEquipmentIcon type={selectedDevice.type} /></div>
              <div className="network-device-title-wrap"><h2 id="network-device-title">{selectedDevice.type === 'router' ? `R1 - ${activeLab === 'bautista' ? 'BAU' : 'KOR'} - ${activeRoom}` : `${selectedDevice.type === 'switch' ? 'SW1' : 'SRV1'} - ${activeLab === 'bautista' ? 'BAU' : 'KOR'} - ${activeRoom}`}</h2><span>{selectedDevice.label} · {lab.name} · Floor {activeFloor} · {roomLabel}</span></div>
              <span className="network-device-online"><i className="status-dot online" /> Online</span>
              <button type="button" className="network-modal-close" onClick={() => setDeviceModalOpen(false)} aria-label="Close device details">×</button>
            </header>
            <div className="network-device-actions"><div className="network-device-tabs" role="tablist"><button type="button" className={deviceTab === 'overview' ? 'active' : ''} onClick={() => setDeviceTab('overview')}>Overview</button><button type="button" className={deviceTab === 'connections' ? 'active' : ''} onClick={() => setDeviceTab('connections')}>Connections</button></div><button type="button" className="btn btn-primary" onClick={() => setPingMessage('Ping request sent · device responded in 2 ms')}>Ping</button></div>
            <div className="network-device-modal-body">
              {deviceTab === 'overview' ? <>
                <div className="network-device-info-grid">
                  <div className="network-device-info-card"><h3>Network</h3><dl><dt>Device name</dt><dd>{selectedDevice.type === 'router' ? 'R1' : selectedDevice.type === 'switch' ? 'SW1' : 'SRV1'}-{activeLab === 'bautista' ? 'BAU' : 'KOR'}-{activeRoom}</dd><dt>IP address</dt><dd>{selectedDevice.type === 'router' ? '10.20.5.1' : selectedDevice.type === 'switch' ? '10.20.5.2' : '10.20.5.10'}</dd><dt>MAC</dt><dd>00:1A:2B:5C:01:F0</dd><dt>Subnet</dt><dd>255.255.255.0</dd><dt>Uptime</dt><dd>18d 4h</dd><dt>Last seen</dt><dd className="network-live">Just now</dd></dl></div>
                  <div className="network-device-info-card"><h3>Hardware &amp; asset</h3><dl><dt>Type</dt><dd>{selectedDevice.label}</dd><dt>Brand</dt><dd>Cisco</dd><dt>Model</dt><dd>{selectedDevice.type === 'router' ? 'ISR 4321' : selectedDevice.type === 'switch' ? 'Catalyst 2960 24-port' : 'PowerEdge R240'}</dd><dt>Serial</dt><dd>F0C2214X1KQ</dd><dt>Asset tag</dt><dd>QCU-{activeLab.toUpperCase()}-{activeRoom}-R1</dd><dt>Firmware</dt><dd>IOS XE 17.6</dd><dt>Warranty</dt><dd>Until Jun 2027</dd></dl></div>
                </div>
                {pingMessage && <p className="network-ping-message" role="status">{pingMessage}</p>}
                <div className="network-device-metrics"><div><span>Uptime · 7 days</span><strong>99.8%</strong><div className="network-uptime-bars">{Array.from({ length: 7 }, (_, i) => <i key={i} />)}</div></div><div><span>Latency · avg</span><strong>2 ms</strong><div className="network-sparkline" /></div></div>
              </> : <div className="network-connection-panel"><h3>Connected devices</h3><p>This device links the room network to its access switches and endpoints.</p><div className="network-connection-chips">{(selectedDevice.type === 'router' ? ['SW1 · Gi0/1 · 1 Gbps · up', 'SW2 · Gi0/2 · 1 Gbps · up'] : lab.tables.map((table) => `${table.name} · ${table.count} PCs`)).map((connection) => <span key={connection}><i className="status-dot online" />{connection}</span>)}</div></div>}
            </div>
            <footer className="network-device-modal-footer"><span>Last updated by AD · Dec 9, 2026</span><button type="button" className="btn btn-secondary" onClick={() => setDeviceModalOpen(false)}>Close</button></footer>
          </section>
        </div>
      )}
    </div>
  );
}
