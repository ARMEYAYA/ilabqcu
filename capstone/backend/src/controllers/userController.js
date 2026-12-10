import crypto from 'node:crypto';
import RegistrationToken from '../models/RegistrationToken.js';
import User from '../models/User.js';
import { asyncHandler, createHttpError } from '../middleware/errorMiddleware.js';
import { hashPassword } from '../utils/password.js';

const REGISTRABLE_ROLES = new Set(['it', 'professor']);
const QR_EXPIRY_MS = 10 * 60 * 1000;

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function createUserRecord(payload) {
  const fullName = String(payload?.fullName ?? '').trim();
  const employeeId = String(payload?.employeeId ?? '').trim();
  const email = String(payload?.email ?? '').trim().toLowerCase();
  const username = String(payload?.username ?? '').trim();
  const password = String(payload?.password ?? '');
  const role = payload?.role;
  const department = role === 'professor' ? String(payload?.department ?? '').trim() : null;

  if (!role || role === 'admin' || !REGISTRABLE_ROLES.has(role)) {
    throw createHttpError(400, 'Only IT or Professor accounts can be created here.');
  }
  if (!fullName || !employeeId || !email || !username || !password) {
    throw createHttpError(400, 'All required user fields must be provided.');
  }
  if (role === 'professor' && !department) {
    throw createHttpError(400, 'Department is required for professor accounts.');
  }

  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    throw createHttpError(409, 'This email is already registered.');
  }

  const existingUsername = await User.findOne({
    username: new RegExp(`^${escapeRegex(username)}$`, 'i'),
  });
  if (existingUsername) {
    throw createHttpError(409, 'This username is already taken.');
  }

  return User.create({
    fullName,
    employeeId,
    department,
    email,
    username,
    password: hashPassword(password),
    role,
    joinedDate: payload?.joinedDate || new Date().toISOString().slice(0, 10),
    lastActive: payload?.lastActive || 'Just now',
  });
}

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users);
});

export const createUser = asyncHandler(async (req, res) => {
  const user = await createUserRecord(req.body);
  res.status(201).json(user);
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw createHttpError(404, 'User not found');
  }
  if (user.role === 'admin') {
    throw createHttpError(403, 'Admin accounts are managed directly in the database.');
  }

  await user.deleteOne();
  res.json({ deletedId: String(user._id) });
});

export const createRegistrationToken = asyncHandler(async (req, res) => {
  const role = req.body?.role;
  if (!REGISTRABLE_ROLES.has(role)) {
    throw createHttpError(400, `Role "${role}" cannot be registered via QR.`);
  }

  const token = crypto.randomUUID();
  const expiresAt = Date.now() + QR_EXPIRY_MS;

  await RegistrationToken.deleteMany({ $or: [{ used: true }, { expiresAt: { $lte: Date.now() } }] });
  const record = await RegistrationToken.create({ token, role, expiresAt, used: false });

  res.status(201).json({
    token: record.token,
    role: record.role,
    expiresAt: record.expiresAt,
  });
});

export const validateRegistrationToken = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const role = String(req.query?.role ?? '');

  if (!token || !REGISTRABLE_ROLES.has(role)) {
    return res.json({ valid: false });
  }

  const entry = await RegistrationToken.findOne({ token });
  const valid = Boolean(
    entry && !entry.used && entry.role === role && entry.expiresAt > Date.now(),
  );
  return res.json({ valid });
});

export const registerWithToken = asyncHandler(async (req, res) => {
  const { token, role, ...userPayload } = req.body || {};

  if (!token || !REGISTRABLE_ROLES.has(role)) {
    throw createHttpError(400, 'Invalid registration link or role.');
  }

  const entry = await RegistrationToken.findOne({ token });
  if (!entry || entry.used || entry.role !== role || entry.expiresAt <= Date.now()) {
    throw createHttpError(400, 'This registration link is invalid or expired.');
  }

  const user = await createUserRecord({ ...userPayload, role });
  entry.used = true;
  await entry.save();

  res.status(201).json(user);
});
