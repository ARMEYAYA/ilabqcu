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

function NetworkDeviceDetailsModal({ device, lab, room, floor, initialTab, onClose, onSelectDevice }) {
  const [tab, setTab] = useState(initialTab);
  const [selectedPort, setSelectedPort] = useState(null);
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(false);
  const [deviceName, setDeviceName] = useState(`${device.id}-${lab.key === 'bautista' ? 'BAU' : 'KOR'}-${room}`);
  const [nameDraft, setNameDraft] = useState(deviceName);
  const labCode = lab.key === 'bautista' ? 'BAU' : 'KOR';
  const subnet = lab.key === 'bautista' ? '20' : '30';
  const ip = `10.${subnet}.${floor}.${device.id === 'R1' ? '1' : device.id === 'SW1' ? '2' : '3'}`;
  const name = deviceName;
  const titleName = name === `${device.id}-${labCode}-${room}` ? `${device.id} - ${labCode} - ${room}` : name;
  const tables = device.id === 'R1' ? [] : lab.tables.filter((_, index) => (device.id === 'SW1' ? index % 2 === 0 : index % 2 === 1));
  const pcCount = tables.reduce((total, table) => total + table.count, 0);
  const activePortCount = Math.min(24, pcCount + 1);
  const degradedPortIndex = activePortCount - 1;
  const ports = Array.from({ length: 24 }, (_, index) => ({
    status: index === 6 ? 'down' : index === degradedPortIndex ? 'degraded' : index < activePortCount ? 'up' : 'free',
    label: index === 6 ? 'TC-07 · down' : index === degradedPortIndex ? 'TC-21 · degraded' : index < activePortCount ? `Port ${index + 1} · up` : `Port ${index + 1} · free`,
  }));

  return (
    <div className="network-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className={`network-device-modal ${device.type}`} role="dialog" aria-modal="true" aria-labelledby="network-device-title">
        <header className="network-device-modal-header">
          <div className={`network-device-badge ${device.type}`}><NetworkEquipmentIcon type={device.type} /></div>
          <div className="network-device-title-wrap">{editing ? <input className="network-device-name-input" aria-label="Device name" value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} /> : <h2 id="network-device-title">{titleName}</h2>}<span>{device.label} · {lab.name} · Floor {floor} · Room {room}</span></div>
          <span className="network-device-online"><i className="status-dot online" /> Online</span>
          <button type="button" className="btn btn-secondary" onClick={() => setNotice(`Ping response · ${device.id} replied in 2 ms`)}>Ping</button>
          {device.type === 'router' && (editing ? <><button type="button" className="btn btn-primary" onClick={() => { if (nameDraft.trim()) setDeviceName(nameDraft.trim()); setEditing(false); }}>Save</button><button type="button" className="btn btn-secondary" onClick={() => { setNameDraft(name); setEditing(false); }}>Cancel</button></> : <button type="button" className="btn btn-secondary" onClick={() => { setNameDraft(name); setEditing(true); }}>Edit</button>)}
          <button type="button" className="network-modal-close" onClick={onClose} aria-label="Close device details">×</button>
        </header>
        <div className="network-device-actions">
          <div className="network-device-tabs" role="tablist" aria-label="Device details">
            <button type="button" role="tab" aria-selected={tab === 'overview'} className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')}>Overview</button>
            <button type="button" role="tab" aria-selected={tab === 'connections'} className={tab === 'connections' ? 'active' : ''} onClick={() => setTab('connections')}>Connections</button>
          </div>
        </div>
        <div className="network-device-modal-body">
          {tab === 'overview' && device.type === 'router' ? (
            <div className="network-router-overview">
              <div className="network-device-info-grid">
                <div className="network-device-info-card"><h3>Network</h3><dl><dt>Device name</dt><dd>{name}</dd><dt>IP address</dt><dd>{ip}</dd><dt>MAC</dt><dd>00:1A:2B:5C:01:F0</dd><dt>Gateway</dt><dd>10.{subnet}.0.1</dd><dt>Subnet</dt><dd>255.255.255.0</dd><dt>Uptime</dt><dd>18d 4h</dd><dt>Last seen</dt><dd className="network-live">Just now</dd></dl></div>
                <div className="network-device-info-card"><h3>Hardware &amp; asset</h3><dl><dt>Type</dt><dd>Router</dd><dt>Brand</dt><dd>Cisco</dd><dt>Model</dt><dd>ISR 4321</dd><dt>Serial</dt><dd>FD02231A0BX</dd><dt>Asset tag</dt><dd>QCU-{labCode}-{room}-R1</dd><dt>Firmware</dt><dd>IOS XE 17.6</dd><dt>Purchased</dt><dd>Jun 12, 2024</dd><dt>Warranty</dt><dd>Until Jun 2027</dd></dl></div>
              </div>
              <section className="network-connected-section"><h3>Connected devices</h3><div className="network-connection-chips">{[
                { id: 'SW1', port: 'Gi0/1' },
                { id: 'SW2', port: 'Gi0/2' },
              ].map(({ id, port }) => <button type="button" className="network-connection-chip-button" key={id} onClick={() => onSelectDevice({ id, type: 'switch', label: 'Switch' })}><i className="status-dot online" /><strong>{id}</strong><span>{port} · 1 Gbps · up</span></button>)}</div></section>
              <div className="network-device-metrics"><div className="network-device-metric"><div className="network-device-metric-heading"><span>Uptime · 7 days</span><strong>99.8%</strong></div><div className="network-uptime-bars">{Array.from({ length: 7 }, (_, index) => <i className={index === 3 ? 'warning' : ''} key={index} />)}</div><div className="network-metric-dates"><span>Dec 3</span><span>Today</span></div></div><div className="network-device-metric"><div className="network-device-metric-heading"><span>Latency · avg</span><strong>2 ms</strong></div><svg className="network-sparkline" viewBox="0 0 220 30" preserveAspectRatio="none" aria-label="Latency trend"><polyline points="0,19 20,17 40,20 60,15 80,17 100,15 120,5 140,17 160,18 180,16 200,18 220,17" /></svg></div></div>
            </div>
          ) : null}
          {tab === 'overview' && device.type === 'switch' ? (
            <div className="network-switch-overview">
              <div className="network-switch-column">
                <div className="network-device-info-card"><h3>Network</h3><dl><dt>Device name</dt><dd>{name}</dd><dt>IP address</dt><dd>{ip}</dd><dt>MAC</dt><dd>00:1A:2B:7D:11:A4</dd><dt>VLAN</dt><dd>{subnet} (Lab-{room})</dd><dt>Subnet</dt><dd>255.255.255.0</dd><dt>Uptime</dt><dd>32d 9h</dd><dt>Last seen</dt><dd className="network-live">Just now</dd></dl></div>
                <div className="network-device-info-card"><h3>Hardware &amp; asset</h3><dl><dt>Type</dt><dd>Switch</dd><dt>Brand</dt><dd>Cisco</dd><dt>Model</dt><dd>Catalyst 2960 24-port</dd><dt>Serial</dt><dd>F0C2214X1KQ</dd><dt>Asset tag</dt><dd>QCU-{labCode}-{room}-{device.id}</dd><dt>Firmware</dt><dd>IOS 15.2(7)E</dd><dt>Purchased</dt><dd>Aug 3, 2023</dd><dt>Warranty</dt><dd>Until Aug 2026</dd></dl></div>
              </div>
              <div className="network-switch-column">
                <section className="network-switch-port-card"><header><h3>Ports</h3><strong>{activePortCount}/24</strong></header><div className="network-port-grid">{ports.map((port, index) => <button type="button" key={index} className={`network-port ${port.status}${selectedPort === index ? ' selected' : ''}`} aria-label={port.label} aria-pressed={selectedPort === index} title={port.label} onClick={() => setSelectedPort(index)} />)}</div><div className="network-port-legend"><span><i />Up</span><span><i className="down" />Down</span><span><i className="free" />Free</span><span>1 degraded (TC-21)</span><span>1 down (TC-07)</span></div>{selectedPort !== null && <p className="network-port-selection" role="status">Port {selectedPort + 1}: {ports[selectedPort].label}</p>}</section>
                <section className="network-switch-connected"><header><h3>Connected devices</h3><span>{pcCount} PCs</span></header><div className="network-connection-chips">{tables.map((table) => <button className="network-connection-chip-button compact" type="button" key={table.name} onClick={() => setTab('connections')}>{table.name} · {table.count} PCs</button>)}</div></section>
                <div className="network-device-metrics network-switch-metrics"><div className="network-device-metric"><div className="network-device-metric-heading"><span>Uptime · 7 days</span><strong>100%</strong></div><div className="network-uptime-bars">{Array.from({ length: 7 }, (_, index) => <i key={index} />)}</div><div className="network-device-metric-heading"><span>Traffic · avg 84 Mbps</span></div><svg className="network-sparkline" viewBox="0 0 220 30" preserveAspectRatio="none" aria-label="Network traffic trend"><polyline points="0,20 20,15 40,19 60,13 80,17 100,12 120,18 140,14 160,19 180,12 200,17 220,13" /></svg></div></div>
              </div>
            </div>
          ) : null}
          {tab === 'connections' ? <div className="network-connection-panel"><h3>{device.type === 'router' ? 'Connected switches' : 'Connected devices'}</h3><p>{device.type === 'router' ? 'Router uplinks to the room access switches.' : `${device.id} serves ${tables.map((table) => table.name).join(', ')}.`}</p><div className="network-connection-chips">{(device.type === 'router' ? ['SW1 · Gi0/1 · 1 Gbps · up', 'SW2 · Gi0/2 · 1 Gbps · up'] : tables.flatMap((table) => Array.from({ length: table.count }, (_, index) => `${table.name} · PC ${index + 1} · Fa0/${index + 1} · up`))).map((connection) => <span key={connection}><i className="status-dot online" />{connection}</span>)}</div></div> : null}
          {notice && <p className="network-ping-message" role="status">{notice}</p>}
        </div>
        <footer className="network-device-modal-footer"><span>Last updated by AD · Dec 9, 2026</span><div><button type="button" className="btn btn-secondary" onClick={() => setNotice(`Issue report opened for ${device.id}.`)}>Report issue</button><button type="button" className="btn btn-primary" onClick={onClose}>Close</button></div></footer>
      </section>
    </div>
  );
}

export default function NetworkDiagramPage() {
  const [activeLab, setActiveLab] = useState('bautista');
  const [activeFloor, setActiveFloor] = useState(networkLabs.bautista.floors[0]);
  const [activeRoom, setActiveRoom] = useState(networkLabs.bautista.roomsByFloor[5][0]);
  const [selectedPc, setSelectedPc] = useState(null);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [deviceModalOpen, setDeviceModalOpen] = useState(false);
  const [deviceModalTab, setDeviceModalTab] = useState('overview');
  const [pingMessage, setPingMessage] = useState('');
  const [networkConnections, setNetworkConnections] = useState(null);
  const floorRef = useRef(null);
  const equipmentRefs = useRef({});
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
    const labCode = activeLab === 'bautista' ? 'BAU' : 'KOR';
    const subnet = activeLab === 'bautista' ? '20' : '30';
    setSelectedPc({
      table,
      pc,
      tableNumber,
      deviceName: `PC-${labCode}-${activeRoom}-T${String(tableNumber).padStart(2, '0')}-${String(pc).padStart(2, '0')}`,
      ipAddress: `192.168.${subnet}.${pc + tableNumber * 10}`,
      switchId: tableNumber % 2 === 1 ? 'SW1' : 'SW2',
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
    if (!floorElement) return undefined;

    function updateConnections() {
      const floorBounds = floorElement.getBoundingClientRect();
      const equipmentPoint = (id, edge) => {
        const element = equipmentRefs.current[id];
        if (!element) return null;
        const bounds = element.getBoundingClientRect();
        return {
          x: bounds.left + bounds.width / 2 - floorBounds.left,
          y: (edge === 'center'
            ? bounds.top + bounds.height / 2
            : edge === 'top' ? bounds.top : bounds.bottom) - floorBounds.top,
        };
      };
      const tables = Array.from(floorElement.querySelectorAll('.network-table'));
      if (!tables.length) return;
      const router = equipmentPoint('R1', 'center');
      const switch1 = equipmentPoint('SW1', 'center');
      const switch2 = equipmentPoint('SW2', 'center');
      if (!router || !switch1 || !switch2) return;

      const tableConnections = tables.map((tableElement, index) => {
        const tableBounds = tableElement.getBoundingClientRect();
        const isUpperTable = tableBounds.top < floorBounds.top + floorBounds.height / 2;
        const busY = (isUpperTable ? tableBounds.bottom : tableBounds.top) - floorBounds.top;
        const computers = Array.from(tableElement.querySelectorAll('.network-pc'));
        const targets = computers.map((computer) => {
          const bounds = computer.getBoundingClientRect();
          return {
            x: bounds.left + bounds.width / 2 - floorBounds.left,
            y: (isUpperTable ? bounds.bottom : bounds.top) - floorBounds.top,
          };
        });
        const switchPoint = index % 2 === 0 ? switch1 : switch2;
        const busStart = Math.min(switchPoint.x, ...targets.map((target) => target.x));
        const busEnd = Math.max(switchPoint.x, ...targets.map((target) => target.x));
        const bus = `M ${busStart} ${busY} H ${busEnd}`;
        const uplink = `M ${switchPoint.x} ${switchPoint.y} V ${busY}`;
        const branches = targets.map((target) => `M ${target.x} ${target.y} V ${busY}`);
        return { bus, uplink, branches };
      });

      setNetworkConnections({
        width: floorBounds.width,
        height: floorBounds.height,
        equipment: [
          `M ${router.x} ${router.y} H ${switch1.x}`,
          `M ${router.x} ${router.y} H ${switch2.x}`,
        ],
        tableBuses: tableConnections.map(({ bus }) => bus),
        uplinks: tableConnections.map(({ uplink }) => uplink),
        branches: tableConnections.flatMap(({ branches }) => branches),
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
              {networkConnections.tableBuses.map((path, index) => (
                <path className="network-cable network-table-bus" d={path} key={`bus-${index}`} />
              ))}
              {networkConnections.uplinks.map((path, index) => (
                <path className="network-cable" d={path} key={`uplink-${index}`} />
              ))}
              {networkConnections.equipment.map((path, index) => (
                <path className="network-cable network-equipment-cable" d={path} key={`equipment-${index}`} />
              ))}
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
                    ref={(element) => { equipmentRefs.current[id] = element; }}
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
              <div className="network-device-summary-actions"><button type="button" className="btn btn-primary" onClick={() => setPingMessage('Ping response · 2 ms')}>Ping</button><button type="button" className="btn btn-secondary" onClick={() => { setDeviceModalTab('overview'); setDeviceModalOpen(true); }}>View details</button></div>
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
              <dl className="network-pc-details">
                <dt>Device name</dt><dd>{selectedPc.deviceName}</dd>
                <dt>IP address</dt><dd>{selectedPc.ipAddress}</dd>
                <dt>Connected switch</dt><dd><button type="button" className="network-pc-switch-link" onClick={() => { setSelectedDevice({ id: selectedPc.switchId, type: 'switch', label: 'Switch' }); setDeviceModalTab('connections'); setDeviceModalOpen(true); }}>{selectedPc.switchId}</button></dd>
                <dt>Status</dt><dd className={`network-pc-status ${selectedPc.status}`}><i className={`status-dot ${selectedPc.status}`} />{statusLabels[selectedPc.status]}</dd>
              </dl>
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
      {deviceModalOpen && selectedDevice ? <NetworkDeviceDetailsModal key={selectedDevice.id} device={selectedDevice} lab={{ ...lab, key: activeLab }} room={activeRoom} floor={activeFloor} initialTab={deviceModalTab} onClose={() => setDeviceModalOpen(false)} onSelectDevice={(device) => { setSelectedDevice(device); setDeviceModalTab('connections'); }} /> : null}
    </div>
  );
}
