import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';

const networkLabs = {
  bautista: {
    name: 'Bautista',
    room: 'Lab 201',
    floors: [5, 6],
    roomsByFloor: { 5: ['503', '504'], 6: ['603', '604'] },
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
    floors: [2],
    roomsByFloor: { 2: ['207', '208'] },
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

const PC_INVENTORY_STORAGE_KEY = 'ilabqcu_network_pc_inventory';

function createDefaultPcInventory() {
  return Object.fromEntries(Object.entries(networkLabs).map(([labKey, lab]) => {
    let globalPcNumber = 1;
    const computers = lab.tables.flatMap((table, tableIndex) =>
      Array.from({ length: table.count }, (_, index) => {
        const number = index + 1;
        const pc = {
          id: `${labKey}-${tableIndex + 1}-${number}`,
          labKey,
          table: table.name,
          tableNumber: tableIndex + 1,
          number,
          name: `TCP-${String(globalPcNumber).padStart(2, '0')}`,
          ipAddress: `192.168.${labKey === 'bautista' ? '20' : '30'}.${(tableIndex + 1) * 10 + number}`,
          status: lab.statuses[`${table.name}:${number}`] ?? 'online',
        };
        globalPcNumber += 1;
        return pc;
      }),
    );
    return [labKey, computers];
  }));
}

function loadPcInventory() {
  const defaults = createDefaultPcInventory();
  try {
    const saved = JSON.parse(window.localStorage.getItem(PC_INVENTORY_STORAGE_KEY) || 'null');
    if (!saved || typeof saved !== 'object') return defaults;
    return Object.fromEntries(Object.keys(defaults).map((labKey) => [
      labKey,
      Array.isArray(saved[labKey]) ? saved[labKey] : defaults[labKey],
    ]));
  } catch {
    return defaults;
  }
}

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

function DeviceInfoCard({ title, rows }) {
  return (
    <section className="network-device-info-card">
      <h3>{title}</h3>
      <dl>{rows.map(([label, value]) => <Fragment key={label}><dt>{label}</dt><dd>{value}</dd></Fragment>)}</dl>
    </section>
  );
}

function UptimeMetric({ percent = '99.8%', warn = false }) {
  return <div className="network-device-metric"><div className="network-device-metric-heading"><span>Uptime · 7 days</span><strong>{percent}</strong></div><div className="network-uptime-bars">{Array.from({ length: 7 }, (_, index) => <i className={warn && index === 3 ? 'warning' : ''} key={index} />)}</div><div className="network-metric-dates"><span>Dec 3</span><span>Today</span></div></div>;
}

function TrendMetric({ title, value }) {
  return <div className="network-device-metric"><div className="network-device-metric-heading"><span>{title}</span><strong>{value}</strong></div><svg className="network-sparkline" viewBox="0 0 240 36" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,23 20,21 40,24 60,19 80,22 100,18 120,20 140,8 160,22 180,20 200,23 220,18 240,21" /></svg></div>;
}

function NetworkPortGrid({ ports, selectedPort, onSelect }) {
  return <div className="network-port-grid">{ports.map((status, index) => <button type="button" key={index} className={`network-port ${status} ${selectedPort === index + 1 ? 'selected' : ''}`} aria-label={`Port ${index + 1}: ${status}`} aria-pressed={selectedPort === index + 1} onClick={() => onSelect(index + 1)} />)}</div>;
}

export default function NetworkDiagramPage() {
  const [activeLab, setActiveLab] = useState('bautista');
  const [activeFloor, setActiveFloor] = useState(networkLabs.bautista.floors[0]);
  const [activeRoom, setActiveRoom] = useState(networkLabs.bautista.roomsByFloor[5][0]);
  const [selectedPc, setSelectedPc] = useState(null);
  const [pcInventory, setPcInventory] = useState(loadPcInventory);
  const [pcModalMode, setPcModalMode] = useState(null);
  const [pcForm, setPcForm] = useState({ table: '', name: '', ipAddress: '', status: 'online' });
  const [pcFormError, setPcFormError] = useState('');
  const [selectedDevice, setSelectedDevice] = useState({ id: 'R1', type: 'router', label: 'Router' });
  const [deviceModalOpen, setDeviceModalOpen] = useState(false);
  const [deviceEdits, setDeviceEdits] = useState({});
  const [reportIssueOpen, setReportIssueOpen] = useState(false);
  const [reportText, setReportText] = useState('');
  const [deviceTab, setDeviceTab] = useState('overview');
  const [selectedSwitchPort, setSelectedSwitchPort] = useState(null);
  const [pingMessage, setPingMessage] = useState('');
  const [networkConnections, setNetworkConnections] = useState(null);
  const floorRef = useRef(null);
  const firstSwitchRef = useRef(null);
  const switchRef = useRef(null);
  const lab = networkLabs[activeLab];
  const labPcs = pcInventory[activeLab] ?? [];
  const roomLabel = `Room ${activeRoom}`;
  const pcCount = labPcs.length;
  const getPcSwitchId = (pc) => {
    const tableIndex = lab.tables.findIndex((table) => table.name === pc.table);
    const isSwitchOneTable = activeLab === 'bautista' ? tableIndex % 2 === 0 : tableIndex % 4 < 2;
    return isSwitchOneTable ? 'SW1' : 'SW2';
  };
  const statusCounts = labPcs.reduce((counts, pc) => {
    counts[pc.status] = (counts[pc.status] ?? 0) + 1;
    return counts;
  }, { online: 0, warning: 0, critical: 0, offline: 0 });
  const deviceName = selectedDevice
    ? deviceEdits[selectedDevice.id]?.name ?? `${selectedDevice.id}-${activeLab === 'bautista' ? 'BAU' : 'KOR'}-${activeRoom}`
    : '';
  const deviceIp = selectedDevice
    ? deviceEdits[selectedDevice.id]?.ip ?? `10.${activeLab === 'bautista' ? '20' : '30'}.${activeFloor}.${selectedDevice.id === 'R1' ? '1' : selectedDevice.id === 'SW1' ? '2' : '3'}`
    : '';
  const switchTables = selectedDevice?.id === 'SW1' || selectedDevice?.id === 'SW2'
    ? lab.tables.filter((_, index) => {
        const leftSide = activeLab === 'bautista' ? index % 2 === 0 : index % 4 < 2;
        return selectedDevice.id === 'SW1' ? leftSide : !leftSide;
      })
    : [];
  const switchConnectedPcs = labPcs.filter((pc) => switchTables.some((table) => table.name === pc.table));
  const switchPorts = selectedDevice?.type === 'switch'
    ? [...switchConnectedPcs.map((pc) => pc.status === 'warning' ? 'degraded' : pc.status === 'critical' || pc.status === 'offline' ? 'down' : 'up'), 'up'].slice(0, 24)
    : [];
  while (switchPorts.length > 0 && switchPorts.length < 24) switchPorts.push('free');
  const switchPcGroups = switchTables.reduce((groups, table) => {
    const tableIndex = lab.tables.findIndex((item) => item.name === table.name);
    const groupKey = activeLab === 'korphil' ? Math.floor(tableIndex / 4) : tableIndex;
    const current = groups.find((group) => group.key === groupKey);
    const tablePcs = labPcs.filter((pc) => pc.table === table.name).sort((a, b) => a.number - b.number);
    if (current) current.pcs.push(...tablePcs);
    else groups.push({ key: groupKey, pcs: tablePcs });
    return groups;
  }, []).map((group) => ({ ...group, pcs: group.pcs.sort((a, b) => a.tableNumber - b.tableNumber || a.number - b.number) })).filter((group) => group.pcs.length > 0);

  useEffect(() => {
    try {
      window.localStorage.setItem(PC_INVENTORY_STORAGE_KEY, JSON.stringify(pcInventory));
    } catch {
      // Keep the current session usable when browser storage is unavailable.
    }
  }, [pcInventory]);

  function selectPc(table, number) {
    const pc = labPcs.find((item) => item.table === table && item.number === number);
    if (!pc) return;
    setSelectedDevice(null);
    setSelectedPc(pc);
  }

  function openPcForm(mode, pc = null) {
    setSelectedDevice(null);
    setPcFormError('');
    const highestLabel = labPcs.reduce((highest, item) => {
      const parsed = Number(item.name?.match(/(\d+)$/)?.[1] ?? 0);
      return Math.max(highest, parsed);
    }, 0);
    const table = pc?.table ?? lab.tables[0].name;
    const tableIndex = lab.tables.findIndex((item) => item.name === table);
    const nextNumber = pc?.number ?? Math.max(0, ...labPcs.filter((item) => item.table === table).map((item) => item.number)) + 1;
    setPcForm(pc ? { ...pc } : {
      table,
      number: nextNumber,
      name: `TCP-${String(highestLabel + 1).padStart(2, '0')}`,
      ipAddress: `192.168.${activeLab === 'bautista' ? '20' : '30'}.${(tableIndex + 1) * 10 + nextNumber}`,
      status: 'online',
    });
    setPcModalMode(mode);
  }

  function savePc(event) {
    event.preventDefault();
    const duplicate = labPcs.find((pc) => (pcModalMode !== 'edit' || pc.id !== selectedPc?.id) && (
      pc.name.trim().toLowerCase() === pcForm.name.trim().toLowerCase()
      || pc.ipAddress.trim() === pcForm.ipAddress.trim()
    ));
    if (duplicate) {
      setPcFormError(duplicate.name.trim().toLowerCase() === pcForm.name.trim().toLowerCase()
        ? `A PC named ${pcForm.name} already exists in this lab.`
        : `The IP address ${pcForm.ipAddress} is already assigned to ${duplicate.name}.`);
      return;
    }
    const tableIndex = lab.tables.findIndex((item) => item.name === pcForm.table);
    const movedToAnotherTable = pcModalMode === 'edit' && selectedPc.table !== pcForm.table;
    const number = movedToAnotherTable
      ? Math.max(0, ...labPcs.filter((item) => item.table === pcForm.table).map((item) => item.number)) + 1
      : pcForm.number;
    const current = selectedPc && pcModalMode === 'edit'
      ? { ...selectedPc, ...pcForm, status: selectedPc.status, number, tableNumber: tableIndex + 1 }
      : {
          ...pcForm,
          id: `${activeLab}-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`,
          labKey: activeLab,
          tableNumber: tableIndex + 1,
        };
    setPcInventory((inventory) => ({
      ...inventory,
      [activeLab]: pcModalMode === 'edit'
        ? inventory[activeLab].map((item) => item.id === selectedPc.id ? current : item)
        : [...inventory[activeLab], current],
    }));
    setSelectedPc(current);
    setPcModalMode(null);
  }

  function deletePc() {
    if (!selectedPc) return;
    setPcInventory((inventory) => ({
      ...inventory,
      [activeLab]: inventory[activeLab].filter((item) => item.id !== selectedPc.id),
    }));
    setSelectedPc(null);
    setPcModalMode(null);
  }

  function chooseLab(key) {
    setActiveLab(key);
    const firstFloor = networkLabs[key].floors[0];
    setActiveFloor(firstFloor);
    setActiveRoom(networkLabs[key].roomsByFloor?.[firstFloor]?.[0] ?? networkLabs[key].room);
    setSelectedPc(null);
    setSelectedDevice(key === 'bautista' ? { id: 'R1', type: 'router', label: 'Router' } : { id: 'SW1', type: 'switch', label: 'Switch' });
    setDeviceModalOpen(false);
  }

  useLayoutEffect(() => {
    const floorElement = floorRef.current;
    const switchElements = [firstSwitchRef.current, switchRef.current];
    if (!floorElement || switchElements.some((element) => !element)) return undefined;

    function updateConnections() {
      const floorBounds = floorElement.getBoundingClientRect();
      const switchBounds = switchElements.map((element) => element.getBoundingClientRect());
      const computers = Array.from(floorElement.querySelectorAll('.network-pc'));
      if (!computers.length) {
        setNetworkConnections({ width: floorBounds.width, height: floorBounds.height, busY: floorBounds.height / 2, branches: [] });
        return;
      }

      const switchPoints = switchBounds.map((bounds) => ({
        x: bounds.left + bounds.width / 2 - floorBounds.left,
        y: bounds.top + bounds.height / 2 - floorBounds.top,
      }));
      const pcBounds = computers.map((computer) => {
        const bounds = computer.getBoundingClientRect();
        const tableBounds = computer.closest('.network-table').getBoundingClientRect();
        return {
          x: bounds.left + bounds.width / 2 - floorBounds.left,
          top: bounds.top - floorBounds.top,
          bottom: bounds.bottom - floorBounds.top,
          tableLeft: tableBounds.left - floorBounds.left,
          tableRight: tableBounds.right - floorBounds.left,
        };
      });
      const busY = activeLab === 'korphil'
        ? floorBounds.height - 95
        : (Math.min(...pcBounds.map((target) => target.bottom)) + Math.max(...pcBounds.map((target) => target.bottom))) / 2;
      const branches = pcBounds.map((target) => {
        const switchIndex = target.x < floorBounds.width / 2 ? 0 : 1;
        const source = switchPoints[switchIndex];
        const tableMiddle = (target.tableLeft + target.tableRight) / 2;
        const edgeX = target.x < tableMiddle ? target.tableLeft - 5 : target.tableRight + 5;
        const pcY = (target.top + target.bottom) / 2 < source.y ? target.bottom : target.top;
        return `M ${target.x} ${pcY} H ${edgeX} V ${source.y} H ${source.x}`;
      });

      setNetworkConnections({
        width: floorBounds.width,
        height: floorBounds.height,
        busY,
        branches,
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
  }, [activeLab, pcInventory]);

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
                      setSelectedDevice(null);
                    }}
                  >
                    {floor}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {lab.roomsByFloor ? (
            <div className="network-control-row">
              <div className="network-floor-selector">
                <span className="network-floor-selector-label">Room</span>
                <div
                  className="network-floor-options"
                  role="group"
                    aria-label={`${lab.name} floor ${activeFloor} rooms`}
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
                        setSelectedDevice(null);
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
          <button type="button" className="btn btn-primary network-add-pc" onClick={() => openPcForm('create')}>+ Add PC</button>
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
              {networkConnections.branches.map((path, index) => (
                <path className="network-cable network-computer-cable" d={path} key={index} />
              ))}
            </svg>
          ) : null}
          <div className="floor-edge floor-front">FRONT · Whiteboard</div>
          <div className="instructor-desk">Instructor desk</div>
          <section className={`network-infrastructure ${activeLab}`} style={{ top: activeLab === 'korphil' ? 'auto' : networkConnections ? `${networkConnections.busY}px` : '54%' }} aria-label="Network equipment">
            <span className="network-infrastructure-title">NETWORK CORE</span>
            <div className="network-equipment">
              {[
                { id: 'SW1', type: 'switch', label: 'Switch' },
                { id: 'R1', type: 'router', label: 'Router' },
                { id: 'SW2', type: 'switch', label: 'Switch' },
              ].map(({ id, type, label }, index) => (
                <button className={`network-equipment-item ${type} ${id.toLowerCase()}`} key={id} type="button" onClick={() => { setSelectedDevice({ id, type, label }); setSelectedPc(null); setPingMessage(''); setSelectedSwitchPort(null); setReportIssueOpen(false); }} aria-label={`View ${id} ${label} details`}>
                  <div
                    ref={id === 'SW1' ? firstSwitchRef : id === 'SW2' ? switchRef : undefined}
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
            {lab.tables.map((table) => {
              const tablePcs = labPcs.filter((pc) => pc.table === table.name);
              return (
              <div className="network-table" key={table.name}>
                <span className="network-table-name">{table.name}</span>
                <div className="network-pcs" style={activeLab === 'korphil' ? { gridTemplateRows: `repeat(${Math.max(2, Math.ceil(tablePcs.length / 2))}, auto)` } : undefined}>
                  {tablePcs.map((pc) => {
                    return (
                      <button
                        key={pc.id}
                        type="button"
                        className={`network-pc ${pc.status}`}
                        aria-label={`${pc.name}, ${table.name}, ${statusLabels[pc.status]}`}
                        aria-pressed={selectedPc?.id === pc.id}
                        onClick={() => selectPc(table.name, pc.number)}
                      >
                        <span className="pc-monitor">
                          <i />
                        </span>
                        <span className="pc-number">{pc.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ); })}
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
                  {selectedPc.name} · {selectedPc.table}
                </strong>
                <button
                  type="button"
                  className="network-clear-selection"
                  onClick={() => setSelectedPc(null)}
                  aria-label="Close computer details"
                >
                  x
                </button>
              </div>
              <span className={`network-selected-status ${selectedPc.status}`}>
                <i className={`status-dot ${selectedPc.status}`} />
                {statusLabels[selectedPc.status]}
              </span>
              <span className="network-ip">{selectedPc.ipAddress}</span>
              <span className="network-ip">Connected to {getPcSwitchId(selectedPc)}</span>
              <div className="network-device-summary-actions"><button type="button" className="btn btn-secondary" onClick={() => openPcForm('edit', selectedPc)}>Edit PC</button><button type="button" className="btn btn-danger" onClick={() => setPcModalMode('delete')}>Delete</button></div>
            </section>
          )}

          <section className="network-alerts card">
            <h2>
              Recent alerts <span>{lab.alerts.filter((alert) => labPcs.some((pc) => pc.table === alert.table && pc.number === alert.pc && pc.status === alert.status)).length}</span>
            </h2>
            {lab.alerts.filter((alert) => labPcs.some((pc) => pc.table === alert.table && pc.number === alert.pc && pc.status === alert.status)).map((alert) => (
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
      {pcModalMode && (
        <div className="network-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPcModalMode(null); }}>
          <section className="network-device-modal network-pc-modal" role="dialog" aria-modal="true" aria-labelledby="network-pc-modal-title">
            <header className="network-device-modal-header">
              <div className="network-device-title-wrap"><h2 id="network-pc-modal-title">{pcModalMode === 'create' ? 'Add PC' : pcModalMode === 'edit' ? `Edit ${selectedPc?.name}` : `Delete ${selectedPc?.name}?`}</h2><span>{lab.name} · Floor {activeFloor} · {roomLabel}</span></div>
              <button type="button" className="network-modal-close" onClick={() => setPcModalMode(null)} aria-label="Close PC form">x</button>
            </header>
            {pcModalMode === 'delete' ? (
              <div className="network-pc-delete-confirm"><p>Remove <strong>{selectedPc?.name}</strong> from {selectedPc?.table}? This also removes it from the map and status totals.</p><div><button type="button" className="btn btn-secondary" onClick={() => setPcModalMode(null)}>Cancel</button><button type="button" className="btn btn-danger" onClick={deletePc}>Delete PC</button></div></div>
            ) : (
              <form className="network-pc-form" onSubmit={savePc}>
                {pcFormError && <p className="network-form-error" role="alert">{pcFormError}</p>}
                <label>Table<select value={pcForm.table} onChange={(event) => setPcForm((form) => ({ ...form, table: event.target.value }))}>{lab.tables.map((table) => <option key={table.name} value={table.name}>{table.name}</option>)}</select></label>
                <label>PC name<input required value={pcForm.name} onChange={(event) => setPcForm((form) => ({ ...form, name: event.target.value }))} /></label>
                <label>IP address<input required value={pcForm.ipAddress} onChange={(event) => setPcForm((form) => ({ ...form, ipAddress: event.target.value }))} /></label>
                <footer className="network-device-modal-footer"><button type="button" className="btn btn-secondary" onClick={() => setPcModalMode(null)}>Cancel</button><button type="submit" className="btn btn-primary">{pcModalMode === 'create' ? 'Add PC' : 'Save changes'}</button></footer>
              </form>
            )}
          </section>
        </div>
      )}
      {deviceModalOpen && selectedDevice && (
        <div className="network-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeviceModalOpen(false); }}>
          <section className="network-device-modal" role="dialog" aria-modal="true" aria-labelledby="network-device-title">
            <header className="network-device-modal-header">
              <div className={`network-device-badge ${selectedDevice.type}`}><NetworkEquipmentIcon type={selectedDevice.type} /></div>
              <div className="network-device-title-wrap"><h2 id="network-device-title">{deviceName}</h2><span>{selectedDevice.label} · {lab.name} · Floor {activeFloor} · {roomLabel}</span></div>
              <span className="network-device-online"><i className="status-dot online" /> Online</span>
              <button type="button" className="network-modal-close" onClick={() => setDeviceModalOpen(false)} aria-label="Close device details">x</button>
            </header>
            <div className="network-device-actions"><div className="network-device-tabs" role="tablist"><button type="button" className={deviceTab === 'overview' ? 'active' : ''} onClick={() => setDeviceTab('overview')}>Overview</button><button type="button" className={deviceTab === 'connections' ? 'active' : ''} onClick={() => setDeviceTab('connections')}>Connections</button></div><div className="network-modal-tools"><button type="button" className="btn btn-primary" onClick={() => setPingMessage('Ping request sent · device responded in 2 ms')}>Ping</button><button type="button" className="btn btn-secondary" onClick={() => setDeviceTab(deviceTab === 'edit' ? 'overview' : 'edit')}>{deviceTab === 'edit' ? 'Cancel edit' : 'Edit'}</button></div></div>
            <div className="network-device-modal-body">
              {deviceTab === 'edit' ? (
                <form className="network-edit-form" onSubmit={(event) => { event.preventDefault(); setDeviceTab('overview'); setPingMessage('Device details saved.'); }}>
                  <label>Device name<input value={deviceEdits[selectedDevice.id]?.name ?? deviceName} onChange={(event) => setDeviceEdits((current) => ({ ...current, [selectedDevice.id]: { ...current[selectedDevice.id], name: event.target.value } }))} /></label>
                  <label>IP address<input value={deviceEdits[selectedDevice.id]?.ip ?? deviceIp} onChange={(event) => setDeviceEdits((current) => ({ ...current, [selectedDevice.id]: { ...current[selectedDevice.id], ip: event.target.value } }))} /></label>
                  <label>Model<input value={deviceEdits[selectedDevice.id]?.model ?? (selectedDevice.id === 'R1' ? 'Cisco ISR 4321' : 'Cisco Catalyst 2960 24-port')} onChange={(event) => setDeviceEdits((current) => ({ ...current, [selectedDevice.id]: { ...current[selectedDevice.id], model: event.target.value } }))} /></label>
                  <button type="submit" className="btn btn-primary">Save changes</button>
                </form>
              ) : deviceTab === 'overview' ? (
                selectedDevice.type === 'router' ? (
                  <div className="network-router-overview">
                    <div className="network-device-info-grid">
                      <DeviceInfoCard title="Network" rows={[
                        ['Device name', deviceName], ['IP address', deviceIp], ['MAC', '00:1A:2B:5C:01:F0'],
                        ['Gateway', '10.' + (activeLab === 'bautista' ? '20' : '30') + '.0.1'], ['Subnet', '255.255.255.0'], ['Uptime', '18d 4h'], ['Last seen', <span className="network-live">Just now</span>],
                      ]} />
                      <DeviceInfoCard title="Hardware & asset" rows={[
                        ['Type', 'Router'], ['Brand', 'Cisco'], ['Model', deviceEdits[selectedDevice.id]?.model ?? 'ISR 4321'], ['Serial', 'FD02231A0BX'],
                        ['Asset tag', 'QCU-' + activeLab.toUpperCase() + '-' + activeRoom + '-R1'], ['Firmware', 'IOS XE 17.6'], ['Purchased', 'Jun 12, 2024'], ['Warranty', 'Until Jun 2027'],
                      ]} />
                    </div>
                    <section className="network-connected-section">
                      <h3>Connected devices</h3>
                      <div className="network-connection-chips">
                        {['SW1', 'SW2'].map((switchId, index) => <button type="button" className="network-connection-chip-button" key={switchId} onClick={() => { setSelectedDevice({ id: switchId, type: 'switch', label: 'Switch' }); setSelectedSwitchPort(null); setDeviceTab('overview'); }}><i className="status-dot online" /><strong>{switchId}</strong><span>Gi0/{index + 1} · 1 Gbps · up</span></button>)}
                      </div>
                    </section>
                    <div className="network-device-metrics"><UptimeMetric warn /><TrendMetric title="Latency · avg" value="2 ms" /></div>
                  </div>
                ) : (
                  <div className="network-switch-overview">
                    <div className="network-switch-column">
                      <DeviceInfoCard title="Network" rows={[
                        ['Device name', deviceName], ['IP address', deviceIp], ['MAC', selectedDevice.id === 'SW1' ? '00:1A:2B:7D:11:A4' : '00:1A:2B:7D:11:A5'],
                        ['VLAN', (activeLab === 'bautista' ? '20' : '30') + ' (Lab ' + activeRoom + ')'], ['Subnet', '255.255.255.0'], ['Uptime', '32d 9h'], ['Last seen', <span className="network-live">Just now</span>],
                      ]} />
                      <DeviceInfoCard title="Hardware & asset" rows={[
                        ['Type', 'Switch'], ['Brand', 'Cisco'], ['Model', deviceEdits[selectedDevice.id]?.model ?? 'Catalyst 2960 24-port'], ['Serial', 'FOC2214X1KQ'],
                        ['Asset tag', 'QCU-' + activeLab.toUpperCase() + '-' + activeRoom + '-' + selectedDevice.id], ['Firmware', 'IOS 15.2(7)E'], ['Purchased', 'Aug 3, 2023'], ['Warranty', 'Until Aug 2026'],
                      ]} />
                    </div>
                    <div className="network-switch-column">
                      <section className="network-switch-port-card">
                        <header><h3>Ports</h3><strong>{Math.min(switchConnectedPcs.length + 1, 24)}/24</strong></header>
                        <NetworkPortGrid ports={switchPorts} selectedPort={selectedSwitchPort} onSelect={setSelectedSwitchPort} />
                        <div className="network-port-legend">
                          <span><i className="up" />{switchPorts.filter((port) => port === 'up').length} up</span>
                          <span><i className="degraded" />{switchPorts.filter((port) => port === 'degraded').length} degraded</span>
                          <span><i className="down" />{switchPorts.filter((port) => port === 'down').length} down</span>
                          <span><i className="free" />{switchPorts.filter((port) => port === 'free').length} free</span>
                        </div>
                        {selectedSwitchPort && <p className="network-port-selection">Port {selectedSwitchPort} · {switchPorts[selectedSwitchPort - 1]}</p>}
                      </section>
                      <section className="network-switch-connected">
                        <header><h3>Connected devices</h3><span>{switchConnectedPcs.length} PCs</span></header>
                        <div className="network-connection-chips">
                          {switchPcGroups.map((group) => { const first = group.pcs[0]; const last = group.pcs[group.pcs.length - 1]; return <button type="button" className="network-connection-chip-button compact" key={group.key} onClick={() => { if (first) { selectPc(first.table, first.number); setDeviceModalOpen(false); } }}><i className="status-dot online" />{first?.name}–{last?.name}<span>{group.pcs.length} PCs · click to inspect</span></button>; })}
                        </div>
                      </section>
                      <div className="network-device-metrics network-switch-metrics"><UptimeMetric percent="100%" /><TrendMetric title="Traffic · avg" value="84 Mbps" /></div>
                    </div>
                  </div>
                )
              ) : selectedDevice.type === 'router' ? (
                <section className="network-connection-panel">
                  <h3>Connected switches</h3><p>Router uplinks for {lab.name}, {roomLabel}.</p>
                  <div className="network-connection-chips">
                    {['SW1', 'SW2'].map((switchId, index) => <button type="button" className="network-connection-chip-button" key={switchId} onClick={() => { setSelectedDevice({ id: switchId, type: 'switch', label: 'Switch' }); setSelectedSwitchPort(null); setDeviceTab('overview'); }}><i className="status-dot online" /><strong>{switchId}</strong><span>Gi0/{index + 1} · 1 Gbps · up</span></button>)}
                  </div>
                </section>
              ) : (
                <section className="network-connection-panel">
                  <h3>Connected devices</h3><p>{switchConnectedPcs.length} endpoint PCs across this switch’s tables.</p>
                  <div className="network-connection-chips">
                    {switchConnectedPcs.map((pc) => <button type="button" className="network-connection-chip-button" key={pc.id} onClick={() => { selectPc(pc.table, pc.number); setDeviceModalOpen(false); }}><i className={`status-dot ${pc.status}`} /><strong>{pc.name}</strong><span>{pc.table}</span></button>)}
                  </div>
                </section>
              )}
              {pingMessage && <p className="network-ping-message" role="status">{pingMessage}</p>}
            </div>            {reportIssueOpen && <form className="network-report-form" onSubmit={(event) => { event.preventDefault(); setReportIssueOpen(false); setReportText(''); setPingMessage('Issue report submitted.'); }}><label htmlFor="network-issue">Describe the issue with {selectedDevice.id}</label><textarea id="network-issue" value={reportText} onChange={(event) => setReportText(event.target.value)} required rows="3" /><button type="submit" className="btn btn-primary">Submit report</button></form>}
            <footer className="network-device-modal-footer"><span>Last updated by AD · Dec 9, 2026</span><div><button type="button" className="btn btn-secondary network-report-button" onClick={() => setReportIssueOpen((open) => !open)}>Report issue</button><button type="button" className="btn btn-secondary" onClick={() => setDeviceModalOpen(false)}>Close</button></div></footer>
          </section>
        </div>
      )}
    </div>
  );
}

