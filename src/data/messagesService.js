const STORAGE_KEY = 'messages';
const IT_SENDER_MIGRATION_KEY = 'messages_it_sender_migrated_v1';
const STATUS_PENDING_MIGRATION_KEY = 'messages_status_pending_migrated_v1';

function minutesAgoIso(minutes) {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

function buildSeedThreads() {
  return [
    {
      id: 'msg-thread-1',
      professorName: 'Maria Clara Santos',
      employeeId: 'QCU-FAC-2041',
      department: 'College of Computer Studies',
      subject: 'Classroom 2 projector HDMI signal drops',
      status: 'pending',
      unread: true,
      updatedAt: minutesAgoIso(5),
      messages: [
        {
          id: 'm-101',
          sender: 'professor',
          senderName: 'Maria Clara Santos',
          text: 'Good afternoon! The HDMI connection to the smart display in Classroom 2 keeps flickering every few minutes during my lecture.',
          timestamp: minutesAgoIso(18),
        },
        {
          id: 'm-102',
          sender: 'it',
          senderName: 'IT Staff',
          text: 'Hi Prof. Santos, we checked the wall plate earlier. Could you confirm if it happens on both HDMI ports or only HDMI 1?',
          timestamp: minutesAgoIso(11),
        },
        {
          id: 'm-103',
          sender: 'professor',
          senderName: 'Maria Clara Santos',
          text: 'It happens mostly on HDMI 1. HDMI 2 worked for about 10 minutes then lost audio. I have another lab class at 5:00 PM.',
          timestamp: minutesAgoIso(5),
        },
      ],
    },
    {
      id: 'msg-thread-2',
      professorName: 'Juan Carlos Dela Cruz',
      employeeId: 'QCU-FAC-2088',
      department: 'College of Engineering',
      subject: 'AutoCAD license server unreachable in Lab 3',
      status: 'pending',
      unread: true,
      updatedAt: minutesAgoIso(24),
      messages: [
        {
          id: 'm-201',
          sender: 'professor',
          senderName: 'Juan Carlos Dela Cruz',
          text: 'Workstations TN-05 to TN-12 in Classroom 3 are showing a license timeout error when launching AutoCAD 2025.',
          timestamp: minutesAgoIso(24),
        },
      ],
    },
    {
      id: 'msg-thread-3',
      professorName: 'Bianca Soriano',
      employeeId: 'QCU-FAC-2231',
      department: 'College of Computer Studies',
      subject: 'Request to install Python 3.12 offline wheel pack',
      status: 'pending',
      unread: true,
      updatedAt: minutesAgoIso(52),
      messages: [
        {
          id: 'm-301',
          sender: 'professor',
          senderName: 'Bianca Soriano',
          text: 'Hello IT team, our Data Structures class starts tomorrow morning. Can we pre-install numpy and pandas on iLab Workstation Set A before 8:00 AM?',
          timestamp: minutesAgoIso(52),
        },
      ],
    },
    {
      id: 'msg-thread-4',
      professorName: 'Paolo Villanueva',
      employeeId: 'QCU-FAC-2114',
      department: 'College of Computer Studies',
      subject: 'LAN port intermittent on Terminal TN-03',
      status: 'pending',
      unread: false,
      updatedAt: minutesAgoIso(135),
      messages: [
        {
          id: 'm-401',
          sender: 'professor',
          senderName: 'Paolo Villanueva',
          text: 'Terminal TN-03 in Classroom 2 loses local network access whenever students run git pull on the local repo.',
          timestamp: minutesAgoIso(190),
        },
        {
          id: 'm-402',
          sender: 'it',
          senderName: 'IT Staff',
          text: 'Thanks for flagging this, Prof. Villanueva. We swapped the patch cable and are monitoring switch port 14 for packet drops.',
          timestamp: minutesAgoIso(135),
        },
      ],
    },
    {
      id: 'msg-thread-5',
      professorName: 'Camille Navarro',
      employeeId: 'QCU-FAC-2152',
      department: 'College of Business Administration',
      subject: 'Spreadsheet macro blocked on faculty podium PC',
      status: 'resolved',
      unread: false,
      updatedAt: minutesAgoIso(320),
      messages: [
        {
          id: 'm-501',
          sender: 'professor',
          senderName: 'Camille Navarro',
          text: 'Our accounting template macros are blocked on the Classroom 4 podium computer.',
          timestamp: minutesAgoIso(380),
        },
        {
          id: 'm-502',
          sender: 'it',
          senderName: 'IT Staff',
          text: 'We added the local network share to Trusted Locations in Office settings. Please try opening the workbook again.',
          timestamp: minutesAgoIso(340),
        },
        {
          id: 'm-503',
          sender: 'professor',
          senderName: 'Camille Navarro',
          text: 'Tested and working smoothly now. Thank you!',
          timestamp: minutesAgoIso(320),
        },
      ],
    },
    {
      id: 'msg-thread-6',
      professorName: 'Gabriel Torres',
      employeeId: 'QCU-FAC-2205',
      department: 'College of Engineering',
      subject: 'HP EliteDesk cooling fan noise during CAD render',
      status: 'pending',
      unread: false,
      updatedAt: minutesAgoIso(60 * 18),
      messages: [
        {
          id: 'm-601',
          sender: 'professor',
          senderName: 'Gabriel Torres',
          text: 'Unit AST-0006 in Classroom 3 has a loud rattling fan whenever students compile simulations.',
          timestamp: minutesAgoIso(60 * 20),
        },
        {
          id: 'm-602',
          sender: 'it',
          senderName: 'IT Staff',
          text: 'Logged under maintenance ticket #7. We will inspect and clean the chassis fan after your 4:00 PM session.',
          timestamp: minutesAgoIso(60 * 18),
        },
      ],
    },
    {
      id: 'msg-thread-7',
      professorName: 'Lorraine Aquino',
      employeeId: 'QCU-FAC-2190',
      department: 'College of Education',
      subject: 'Audio output not routing to classroom speakers',
      status: 'resolved',
      unread: false,
      updatedAt: minutesAgoIso(60 * 28),
      messages: [
        {
          id: 'm-701',
          sender: 'professor',
          senderName: 'Lorraine Aquino',
          text: 'No sound from the ceiling speakers in Classroom 6 when playing instructional videos.',
          timestamp: minutesAgoIso(60 * 30),
        },
        {
          id: 'm-702',
          sender: 'it',
          senderName: 'IT Staff',
          text: 'Switched the default playback device back to Realtek Line-Out and verified volume at 75%.',
          timestamp: minutesAgoIso(60 * 28),
        },
      ],
    },
    {
      id: 'msg-thread-8',
      professorName: 'Patricia Lim',
      employeeId: 'QCU-FAC-2267',
      department: 'College of Accountancy',
      subject: 'Password reset for local lab exam portal',
      status: 'resolved',
      unread: false,
      updatedAt: minutesAgoIso(60 * 50),
      messages: [
        {
          id: 'm-801',
          sender: 'professor',
          senderName: 'Patricia Lim',
          text: 'Could you reset my proctor credentials for the local exam portal before Friday?',
          timestamp: minutesAgoIso(60 * 52),
        },
        {
          id: 'm-802',
          sender: 'it',
          senderName: 'IT Staff',
          text: 'Your proctor account has been reset and temporary credentials were sent via the faculty slip.',
          timestamp: minutesAgoIso(60 * 50),
        },
      ],
    },
  ];
}

const listeners = new Set();
let storageListenerAttached = false;

function cloneThread(thread) {
  return {
    ...thread,
    messages: Array.isArray(thread.messages)
      ? thread.messages.map((m) => ({ ...m }))
      : [],
  };
}

function sortThreadsLatestFirst(threads) {
  return [...threads].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

function migrateItSenderNames(threads) {
  if (typeof window === 'undefined') {
    return threads;
  }
  try {
    if (window.localStorage.getItem(IT_SENDER_MIGRATION_KEY)) {
      return threads;
    }
    let changed = false;
    const migrated = threads.map((thread) => {
      if (!Array.isArray(thread.messages)) {
        return thread;
      }
      let threadChanged = false;
      const nextMessages = thread.messages.map((msg) => {
        if (msg.sender === 'it' && msg.senderName !== 'IT Staff') {
          threadChanged = true;
          changed = true;
          return { ...msg, senderName: 'IT Staff' };
        }
        return msg;
      });
      return threadChanged ? { ...thread, messages: nextMessages } : thread;
    });

    if (changed) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    }
    window.localStorage.setItem(IT_SENDER_MIGRATION_KEY, '1');
    return migrated;
  } catch {
    return threads;
  }
}

function migrateThreadStatuses(threads) {
  if (typeof window === 'undefined') {
    return threads;
  }
  try {
    if (window.localStorage.getItem(STATUS_PENDING_MIGRATION_KEY)) {
      return threads;
    }
    let changed = false;
    const migrated = threads.map((thread) => {
      if (thread.status === 'open') {
        changed = true;
        return { ...thread, status: 'pending' };
      }
      return thread;
    });

    if (changed) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    }
    window.localStorage.setItem(STATUS_PENDING_MIGRATION_KEY, '1');
    return migrated;
  } catch {
    return threads;
  }
}

function readThreadsSync() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = buildSeedThreads();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const seeded = buildSeedThreads();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return migrateThreadStatuses(migrateItSenderNames(parsed));
  } catch {
    const seeded = buildSeedThreads();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    } catch {
      // ignore storage quota errors
    }
    return seeded;
  }
}

function writeThreadsSync(threads) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
  notifyListeners();
}

function notifyListeners() {
  listeners.forEach((callback) => {
    try {
      callback();
    } catch {
      // ignore subscriber errors
    }
  });
}

function ensureStorageListener() {
  if (storageListenerAttached || typeof window === 'undefined') {
    return;
  }
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      notifyListeners();
    }
  });
  storageListenerAttached = true;
}

export async function getThreads({ status = 'all', search = '' } = {}) {
  let threads = readThreadsSync();

  if (status === 'pending' || status === 'resolved') {
    threads = threads.filter((t) => t.status === status);
  }

  const q = search.trim().toLowerCase();
  if (q) {
    threads = threads.filter((t) =>
      `${t.professorName} ${t.subject}`.toLowerCase().includes(q),
    );
  }

  return sortThreadsLatestFirst(threads).map(cloneThread);
}

export async function getThread(id) {
  const threads = readThreadsSync();
  const found = threads.find((t) => t.id === id);
  return found ? cloneThread(found) : null;
}

export async function sendReply(threadId, text, senderName = 'IT Staff') {
  const trimmed = String(text ?? '').trim();
  if (!trimmed) {
    throw new Error('Reply text cannot be empty.');
  }

  const threads = readThreadsSync();
  const idx = threads.findIndex((t) => t.id === threadId);
  if (idx === -1) {
    throw new Error('Thread not found.');
  }

  const resolvedSenderName =
    senderName && String(senderName).trim() ? String(senderName).trim() : 'IT Staff';

  const now = new Date().toISOString();
  const newMessage = {
    id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sender: 'it',
    senderName: resolvedSenderName,
    text: trimmed,
    timestamp: now,
  };

  const updated = {
    ...threads[idx],
    unread: false,
    updatedAt: now,
    messages: [...threads[idx].messages, newMessage],
  };

  const nextThreads = [...threads];
  nextThreads[idx] = updated;
  writeThreadsSync(nextThreads);
  return cloneThread(updated);
}

export async function updateStatus(threadId, status) {
  if (status !== 'pending' && status !== 'resolved') {
    throw new Error('Invalid status. Expected "pending" or "resolved".');
  }

  const threads = readThreadsSync();
  const idx = threads.findIndex((t) => t.id === threadId);
  if (idx === -1) {
    throw new Error('Thread not found.');
  }

  const updated = {
    ...threads[idx],
    status,
  };

  const nextThreads = [...threads];
  nextThreads[idx] = updated;
  writeThreadsSync(nextThreads);
  return cloneThread(updated);
}

export async function markAsRead(threadId) {
  const threads = readThreadsSync();
  const idx = threads.findIndex((t) => t.id === threadId);
  if (idx === -1) {
    return null;
  }

  if (!threads[idx].unread) {
    return cloneThread(threads[idx]);
  }

  const updated = {
    ...threads[idx],
    unread: false,
  };

  const nextThreads = [...threads];
  nextThreads[idx] = updated;
  writeThreadsSync(nextThreads);
  return cloneThread(updated);
}

export async function getUnreadCount() {
  const threads = readThreadsSync();
  return threads.reduce((count, t) => count + (t.unread ? 1 : 0), 0);
}

export function subscribe(callback) {
  ensureStorageListener();
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

/* =========================================================================
   DEV HELPER — remove once connected to the LAN REST + Socket.IO backend
   ========================================================================= */
const DEV_SAMPLE_INCOMING_TEXTS = [
  'Following up — the class starts in 15 minutes. Any update on this?',
  'Quick note: two more terminals in the back row are showing the same issue.',
  'Thank you! Could someone drop by Room 204 to double-check the cables?',
  'The error just popped up again after rebooting the workstation.',
];

const DEV_SAMPLE_NEW_THREADS = [
  {
    professorName: 'Dominic Castillo',
    employeeId: 'QCU-FAC-2302',
    department: 'College of Computer Studies',
    subject: 'Docker daemon failing to start in Classroom 1',
    text: 'Hello IT, Docker Desktop is stuck starting on terminals TN-01 to TN-04 in Classroom 1.',
  },
  {
    professorName: 'Victorino Pascual',
    employeeId: 'QCU-FAC-2348',
    department: 'College of Engineering',
    subject: 'Oscilloscope USB driver missing on Lab PC 9',
    text: 'Good day! Could we install the Tektronix USB driver on Lab PC 9 before our 1:30 PM lab?',
  },
];

export async function simulateIncomingMessage() {
  const threads = readThreadsSync();
  const now = new Date().toISOString();
  const shouldCreateNew = threads.length === 0 || Math.random() < 0.28;

  if (shouldCreateNew) {
    const template =
      DEV_SAMPLE_NEW_THREADS[Math.floor(Math.random() * DEV_SAMPLE_NEW_THREADS.length)];
    const newThread = {
      id: `msg-thread-${Date.now()}`,
      professorName: template.professorName,
      employeeId: template.employeeId,
      department: template.department,
      subject: template.subject,
      status: 'pending',
      unread: true,
      updatedAt: now,
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: 'professor',
          senderName: template.professorName,
          text: template.text,
          timestamp: now,
        },
      ],
    };
    writeThreadsSync([newThread, ...threads]);
    return cloneThread(newThread);
  }

  const targetIdx = Math.floor(Math.random() * threads.length);
  const target = threads[targetIdx];
  const sampleText =
    DEV_SAMPLE_INCOMING_TEXTS[Math.floor(Math.random() * DEV_SAMPLE_INCOMING_TEXTS.length)];

  const updated = {
    ...target,
    status: 'pending',
    unread: true,
    updatedAt: now,
    messages: [
      ...target.messages,
      {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'professor',
        senderName: target.professorName,
        text: sampleText,
        timestamp: now,
      },
    ],
  };

  const nextThreads = [...threads];
  nextThreads[targetIdx] = updated;
  writeThreadsSync(nextThreads);
  return cloneThread(updated);
}
