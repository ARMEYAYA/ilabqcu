import User from '../models/User.js';
import { asyncHandler, createHttpError } from '../middleware/errorMiddleware.js';
import { hashPassword, verifyPassword } from '../utils/password.js';

const ADMIN_TECH_ROLES = new Set(['admin', 'it']);
const PROF_ROLES = new Set(['professor']);

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function authenticateUser(req, allowedRoles, forbiddenMessage) {
  const identifier = String(req.body?.username ?? '').trim();
  const password = String(req.body?.password ?? '');

  if (!identifier || !password) {
    throw createHttpError(400, 'Please enter both username and password.');
  }

  const user = await User.findOne({
    $or: [
      { email: identifier.toLowerCase() },
      { username: new RegExp(`^${escapeRegex(identifier)}$`, 'i') },
    ],
  }).select('+password');

  if (!user || !verifyPassword(password, user.password)) {
    throw createHttpError(401, 'Invalid username or password.');
  }

  if (!allowedRoles.has(user.role)) {
    throw createHttpError(403, forbiddenMessage);
  }

  user.lastActive = 'Just now';
  await user.save();

  return user.toJSON();
}

export const login = asyncHandler(async (req, res) => {
  const user = await authenticateUser(
    req,
    ADMIN_TECH_ROLES,
    'Only Admin or IT/Tech accounts can sign in here.',
  );
  res.json(user);
});

export const profLogin = asyncHandler(async (req, res) => {
  const user = await authenticateUser(
    req,
    PROF_ROLES,
    'Only Professor accounts can sign in here.',
  );
  res.json(user);
});

export const signup = asyncHandler(async (req, res) => {
  const fullName = String(req.body?.fullName ?? '').trim();
  const employeeId = String(req.body?.employeeId ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const username = String(req.body?.username ?? '').trim();
  const password = String(req.body?.password ?? '');

  if (!fullName || !employeeId || !email || !username || !password) {
    throw createHttpError(400, 'All required fields must be filled out.');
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

  const user = await User.create({
    fullName,
    employeeId,
    department: null,
    email,
    username,
    password: hashPassword(password),
    role: 'it',
    joinedDate: new Date().toISOString().slice(0, 10),
    lastActive: 'Just now',
  });

  res.status(201).json(user.toJSON());
});
