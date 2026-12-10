import MessageThread from '../models/MessageThread.js';
import TerminalMessage from '../models/TerminalMessage.js';
import User from '../models/User.js';
import { asyncHandler, createHttpError } from '../middleware/errorMiddleware.js';

const streamClients = new Set();

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function broadcastMessageUpdate({ threadId, professorUsername, action }) {
  if (streamClients.size === 0) return;
  const payload = JSON.stringify({
    threadId: threadId ? String(threadId) : '',
    professorUsername: professorUsername || '',
    action: action || 'updated',
    timestamp: new Date().toISOString(),
  });
  const frame = `event: messages_updated\ndata: ${payload}\n\n`;
  const normalizedTarget = String(professorUsername || '').trim().toLowerCase();

  for (const client of streamClients) {
    try {
      const matchesAdmin = client.role === 'admin';
      const matchesProf =
        client.role === 'professor' &&
        normalizedTarget &&
        client.username === normalizedTarget;
      if (matchesAdmin || matchesProf) {
        client.res.write(frame);
      }
    } catch {
      streamClients.delete(client);
    }
  }
}

export const streamMessageUpdates = (req, res) => {
  const role = req.query?.role === 'admin' ? 'admin' : 'professor';
  const username = String(req.query?.username || '').trim().toLowerCase();

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  res.write('retry: 3000\n');
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);

  const client = { res, role, username };
  streamClients.add(client);

  const keepalive = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch {
      clearInterval(keepalive);
      streamClients.delete(client);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(keepalive);
    streamClients.delete(client);
  });
};

async function resolveProfessorIdentity(usernameInput, fallback = {}) {
  const cleanUsername = String(usernameInput || '').trim();
  if (!cleanUsername) {
    throw createHttpError(400, 'Professor username is required.');
  }

  const user = await User.findOne({
    username: new RegExp(`^${escapeRegex(cleanUsername)}$`, 'i'),
  }).lean();

  return {
    username: user?.username || cleanUsername,
    fullName: user?.fullName || fallback.fullName || cleanUsername,
    employeeId: user?.employeeId || fallback.employeeId || '',
    department: user?.department || fallback.department || '',
  };
}

export const listProfThreads = asyncHandler(async (req, res) => {
  const usernameParam = String(req.query?.username || '').trim();

  if (usernameParam) {
    const identity = await resolveProfessorIdentity(usernameParam);
    const query = {
      professorUsername: new RegExp(`^${escapeRegex(identity.username)}$`, 'i'),
      status: { $ne: 'resolved' },
    };
    const threads = await MessageThread.find(query).sort({ updatedAt: -1 });
    return res.json(threads);
  }

  // Admin view: list all professor threads across the system
  const filter = {};
  const status = String(req.query?.status || '').trim();
  if (status === 'pending' || status === 'claimed' || status === 'resolved') {
    filter.status = status;
  }

  const search = String(req.query?.search || '').trim();
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { professorName: pattern },
      { professorUsername: pattern },
      { subject: pattern },
      { terminal: pattern },
    ];
  }

  const threads = await MessageThread.find(filter).sort({ updatedAt: -1 });
  return res.json(threads);
});

export const getProfThread = asyncHandler(async (req, res) => {
  const thread = await MessageThread.findById(req.params.id);
  if (!thread) {
    throw createHttpError(404, 'Conversation not found.');
  }
  res.json(thread);
});

export const getAdminUnreadCount = asyncHandler(async (_req, res) => {
  const count = await MessageThread.countDocuments({ unreadForAdmin: true });
  res.json({ count });
});

export const createProfThread = asyncHandler(async (req, res) => {
  const senderUsername = String(req.body?.senderUsername || '').trim();
  const subject = String(req.body?.subject || '').trim();
  const content = String(req.body?.content || '').trim();
  const terminal = String(req.body?.terminal || 'TCP-01').trim() || 'TCP-01';

  if (!senderUsername) {
    throw createHttpError(400, 'Sender username is required.');
  }
  if (!content) {
    throw createHttpError(400, 'Message content is required.');
  }

  const identity = await resolveProfessorIdentity(senderUsername, {
    fullName: String(req.body?.senderName || '').trim(),
    employeeId: String(req.body?.employeeId || '').trim(),
    department: String(req.body?.department || '').trim(),
  });

  const now = new Date();
  const thread = await MessageThread.create({
    terminal,
    professorUsername: identity.username,
    professorName: identity.fullName,
    employeeId: identity.employeeId,
    department: identity.department,
    subject,
    status: 'pending',
    claimedBy: null,
    claimedAt: null,
    unreadForProf: false,
    unreadForAdmin: true,
    messages: [
      {
        senderRole: 'professor',
        senderUsername: identity.username,
        senderName: identity.fullName,
        text: content,
        timestamp: now,
      },
    ],
  });

  res.status(201).json(thread);
  broadcastMessageUpdate({
    threadId: thread.id,
    professorUsername: thread.professorUsername,
    action: 'created',
  });
});

export const replyToProfThread = asyncHandler(async (req, res) => {
  const thread = await MessageThread.findById(req.params.id);
  if (!thread) {
    throw createHttpError(404, 'Conversation not found.');
  }

  const senderRole = req.body?.senderRole === 'it' ? 'it' : 'professor';
  if (thread.status === 'resolved') {
    throw createHttpError(400, 'This conversation is resolved and closed for replies.');
  }
  if (senderRole === 'it' && thread.status === 'pending') {
    throw createHttpError(400, 'Claim this issue first before replying.');
  }

  const senderUsername = String(
    req.body?.senderUsername || (senderRole === 'it' ? 'it-staff' : thread.professorUsername),
  ).trim();
  const senderName = String(
    req.body?.senderName ||
      (senderRole === 'it' ? 'IT Staff' : thread.professorName || senderUsername),
  ).trim();
  const text = String(req.body?.text ?? req.body?.content ?? '').trim();

  if (!text) {
    throw createHttpError(400, 'Reply text cannot be empty.');
  }

  if (req.body?.terminal && !thread.terminal) {
    thread.terminal = String(req.body.terminal).trim() || 'TCP-01';
  }

  thread.messages.push({
    senderRole,
    senderUsername,
    senderName,
    text,
    timestamp: new Date(),
  });

  if (senderRole === 'it') {
    thread.unreadForProf = true;
    thread.unreadForAdmin = false;
  } else {
    thread.unreadForProf = false;
    thread.unreadForAdmin = true;
  }

  await thread.save();
  broadcastMessageUpdate({
    threadId: thread.id,
    professorUsername: thread.professorUsername,
    action: 'replied',
  });
  res.status(201).json(thread);
});

export const claimProfThread = asyncHandler(async (req, res) => {
  const thread = await MessageThread.findById(req.params.id);
  if (!thread) {
    throw createHttpError(404, 'Conversation not found.');
  }

  const claimedBy = String(req.body?.claimedBy || 'IT Staff').trim() || 'IT Staff';
  thread.status = 'claimed';
  thread.claimedBy = claimedBy;
  thread.claimedAt = new Date();
  thread.unreadForAdmin = false;

  await thread.save();
  broadcastMessageUpdate({
    threadId: thread.id,
    professorUsername: thread.professorUsername,
    action: 'claimed',
  });
  res.json(thread);
});

export const updateProfThreadStatus = asyncHandler(async (req, res) => {
  const status = String(req.body?.status || '').trim();
  if (status !== 'pending' && status !== 'claimed' && status !== 'resolved') {
    throw createHttpError(400, 'Invalid status. Expected "pending", "claimed", or "resolved".');
  }

  const thread = await MessageThread.findById(req.params.id);
  if (!thread) {
    throw createHttpError(404, 'Conversation not found.');
  }
  if (thread.status === 'pending') {
    throw createHttpError(400, 'Claim this issue first before updating status.');
  }

  thread.status = status;
  if (status === 'resolved') {
    thread.unreadForAdmin = false;
    thread.unreadForProf = false;
  }
  await thread.save();
  broadcastMessageUpdate({
    threadId: thread.id,
    professorUsername: thread.professorUsername,
    action: 'status_updated',
  });
  res.json(thread);
});

export const markProfThreadRead = asyncHandler(async (req, res) => {
  const viewer = req.body?.viewer === 'admin' ? 'admin' : 'professor';
  const update = viewer === 'admin' ? { unreadForAdmin: false } : { unreadForProf: false };

  const thread = await MessageThread.findByIdAndUpdate(req.params.id, update, {
    new: true,
  });
  if (!thread) {
    throw createHttpError(404, 'Conversation not found.');
  }
  broadcastMessageUpdate({
    threadId: thread.id,
    professorUsername: thread.professorUsername,
    action: 'read',
  });
  res.json(thread);
});

// Legacy flat-message handlers kept for backwards compatibility
export const listReceivedMessages = asyncHandler(async (req, res) => {
  const username = String(req.query?.username || '').trim();
  if (username) {
    const threads = await MessageThread.find({
      professorUsername: new RegExp(`^${escapeRegex(username)}$`, 'i'),
    }).sort({ updatedAt: -1 });
    return res.json(threads);
  }
  const terminal = String(req.query?.terminal || 'TCP-01').trim();
  const messages = await TerminalMessage.find({ toTerminal: terminal }).sort({ createdAt: -1 });
  return res.json(messages);
});

export const listSentMessages = asyncHandler(async (req, res) => {
  const terminal = String(req.query?.terminal || 'TCP-01').trim();
  const sender = String(req.query?.sender || '').trim();
  const filter = sender
    ? { fromTerminal: terminal, senderUsername: sender }
    : { fromTerminal: terminal };
  const messages = await TerminalMessage.find(filter).sort({ createdAt: -1 });
  res.json(messages);
});

export const sendTerminalMessage = asyncHandler(async (req, res) => {
  const fromTerminal = String(req.body?.fromTerminal || 'TCP-01').trim();
  const toTerminal = String(req.body?.toTerminal || '').trim();
  const senderUsername = String(req.body?.senderUsername || '').trim();
  const senderName = String(req.body?.senderName || senderUsername || 'Professor').trim();
  const subject = String(req.body?.subject || '').trim();
  const content = String(req.body?.content || '').trim();

  if (!toTerminal) {
    throw createHttpError(400, 'Recipient terminal is required.');
  }
  if (!content) {
    throw createHttpError(400, 'Message content is required.');
  }
  if (!senderUsername) {
    throw createHttpError(400, 'Sender username is required.');
  }

  const message = await TerminalMessage.create({
    fromTerminal,
    toTerminal,
    senderUsername,
    senderName,
    subject,
    content,
    read: false,
  });

  res.status(201).json(message);
});

export const markMessageRead = asyncHandler(async (req, res) => {
  const message = await TerminalMessage.findByIdAndUpdate(
    req.params.id,
    { read: true },
    { new: true },
  );
  if (!message) {
    throw createHttpError(404, 'Message not found');
  }
  res.json(message);
});
