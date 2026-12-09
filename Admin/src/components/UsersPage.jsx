import { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../api/client.js';
import DataTable from './DataTable.jsx';
import Modal from './Modal.jsx';
import RegistrationForm from './RegistrationForm.jsx';
import RoleBadge from './RoleBadge.jsx';
import {
  IconCheck,
  IconClassroom,
  IconCopy,
  IconExternalLink,
  IconPlus,
  IconQrCode,
  IconRefresh,
  IconTrash,
  IconUser,
} from './Icons.jsx';
import { REGISTRABLE_ROLES, ROLES } from '../constants/roles.js';
import { isRegistrableRole } from '../utils/registrationStorage.js';

const REGISTRABLE_ROLE_DESCRIPTIONS = {
  it: 'IT staff account',
  professor: 'Faculty account with department assignment',
};

const AVATAR_TONES = [
  { bg: '#e0e7ff', text: '#3730a3' },
  { bg: '#dbeafe', text: '#1e40af' },
  { bg: '#d1fae5', text: '#065f46' },
  { bg: '#fef3c7', text: '#92400e' },
  { bg: '#fce7f3', text: '#9d174d' },
  { bg: '#ede9fe', text: '#5b21b6' },
];

function getInitials(fullName = '') {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getAvatarTone(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

function formatJoinedDate(isoDate) {
  if (!isoDate) return '—';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function parseLastActiveMinutes(label = '') {
  const text = String(label).trim().toLowerCase();
  if (text === 'just now') return 0;
  const match = text.match(/^(\d+)\s+(minute|minutes|hour|hours|day|days|week|weeks|month|months)\s+ago$/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  const amount = Number(match[1]);
  const unit = match[2];
  if (unit.startsWith('minute')) return amount;
  if (unit.startsWith('hour')) return amount * 60;
  if (unit.startsWith('day')) return amount * 60 * 24;
  if (unit.startsWith('week')) return amount * 60 * 24 * 7;
  if (unit.startsWith('month')) return amount * 60 * 24 * 30;
  return Number.MAX_SAFE_INTEGER;
}

function UserAvatar({ name, size = 'sm' }) {
  const tone = getAvatarTone(name);
  return (
    <span
      className={`user-avatar user-avatar-${size}`}
      style={{ backgroundColor: tone.bg, color: tone.text }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}

function DeleteConfirmDialog({ open, userName, onCancel, onConfirm }) {
  return (
    <Modal
      open={open}
      title="Delete User"
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            Delete
          </button>
        </>
      }
    >
      <p className="confirm-message">
        Are you sure you want to delete this user? This cannot be undone.
      </p>
      {userName ? (
        <p className="confirm-target">
          Account: <strong>{userName}</strong>
        </p>
      ) : null}
    </Modal>
  );
}

function UserDetailsModal({ user, open, onClose, onRequestDelete }) {
  if (!user) return null;
  const isAdmin = user.role === 'admin';

  return (
    <Modal
      open={open}
      title="User Details"
      onClose={onClose}
      footer={
        <div className="user-details-footer">
          {isAdmin ? (
            <span className="user-details-db-note">
              Admin accounts are managed directly in the database.
            </span>
          ) : (
            <button type="button" className="btn btn-danger" onClick={onRequestDelete}>
              <IconTrash size={15} /> Delete User
            </button>
          )}
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Close
          </button>
        </div>
      }
    >
      <div className="user-details-hero">
        <UserAvatar name={user.fullName} size="lg" />
        <div className="user-details-identity">
          <h4 className="user-details-name">{user.fullName}</h4>
          <RoleBadge role={user.role} />
        </div>
      </div>

      <div className="detail-grid">
        <div>
          <span className="detail-label">Email</span>
          <strong>{user.email}</strong>
        </div>
        <div>
          <span className="detail-label">Username</span>
          <strong>{user.username}</strong>
        </div>
        <div>
          <span className="detail-label">Employee ID</span>
          <strong>{user.employeeId || '—'}</strong>
        </div>
        {user.role === 'professor' ? (
          <div>
            <span className="detail-label">Department</span>
            <strong>{user.department || '—'}</strong>
          </div>
        ) : null}
        <div>
          <span className="detail-label">Joined Date</span>
          <strong>{formatJoinedDate(user.joinedDate)}</strong>
        </div>
        <div>
          <span className="detail-label">Last Active</span>
          <strong>{user.lastActive}</strong>
        </div>
      </div>
    </Modal>
  );
}

function formatCountdown(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function AddUserModal({ open, onClose, existingUsers, onCreateUser, onRefreshUsers }) {
  const [method, setMethod] = useState(null); // null | 'qr' | 'manual'
  const [step, setStep] = useState(1);
  const [role, setRole] = useState(REGISTRABLE_ROLES[0]);
  const [qrSession, setQrSession] = useState(null);
  const [qrError, setQrError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!open || method !== 'qr' || step !== 2 || !qrSession) {
      return undefined;
    }

    const updateRemaining = () => {
      const remaining = Math.max(0, Math.ceil((qrSession.expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
    };

    updateRemaining();
    const timer = window.setInterval(updateRemaining, 1000);
    return () => window.clearInterval(timer);
  }, [open, method, step, qrSession]);

  function resetAndClose() {
    setMethod(null);
    setStep(1);
    setRole(REGISTRABLE_ROLES[0]);
    setQrSession(null);
    setQrError('');
    setSecondsLeft(0);
    setCopied(false);
    setSubmitting(false);
    setSubmitError('');
    onClose();
  }

  async function startQrSession(selectedRole) {
    if (!isRegistrableRole(selectedRole)) {
      return;
    }
    setQrError('');
    try {
      const session = await api.users.createRegistrationToken(selectedRole);
      setQrSession(session);
      setSecondsLeft(Math.ceil((session.expiresAt - Date.now()) / 1000));
      setCopied(false);
    } catch (err) {
      setQrError(err.message || 'Failed to generate QR registration link.');
    }
  }

  const qrUrl = qrSession
    ? `${window.location.origin}/register?role=${qrSession.role}&token=${qrSession.token}`
    : '';
  const isQrExpired = Boolean(qrSession) && secondsLeft <= 0;

  async function handleCopyLink() {
    if (!qrUrl) return;
    try {
      await navigator.clipboard.writeText(qrUrl);
    } catch {
      const input = document.createElement('input');
      input.value = qrUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  function handleSimulateScan() {
    if (!qrUrl) return;
    window.open(qrUrl, '_blank');
  }

  function getModalTitle() {
    if (!method) return 'Add User';
    if (method === 'qr') {
      return step === 1 ? 'Register via QR Code — Select Role' : 'Register via QR Code';
    }
    return step === 1 ? 'Add User — Select Role' : `Add ${ROLES[role]}`;
  }

  function renderFooter() {
    if (!method) {
      return (
        <button type="button" className="btn btn-outline" onClick={resetAndClose}>
          Cancel
        </button>
      );
    }

    if (step === 1) {
      return (
        <>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setMethod(null);
              setStep(1);
            }}
          >
            Back
          </button>
          <button
            type="button"
            className="btn btn-dark"
            onClick={() => {
              if (method === 'qr') {
                startQrSession(role);
              }
              setStep(2);
            }}
          >
            Continue
          </button>
        </>
      );
    }

    if (method === 'qr') {
      return (
        <>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setQrSession(null);
              setCopied(false);
              setStep(1);
            }}
          >
            Back
          </button>
          <button
            type="button"
            className="btn btn-dark"
            onClick={() => {
              if (onRefreshUsers) onRefreshUsers();
              resetAndClose();
            }}
          >
            Done
          </button>
        </>
      );
    }

    return (
      <>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => {
            setSubmitError('');
            setStep(1);
          }}
          disabled={submitting}
        >
          Back
        </button>
        <button type="submit" form="add-user-form" className="btn btn-dark" disabled={submitting}>
          {submitting ? 'Creating...' : 'Create User'}
        </button>
      </>
    );
  }

  return (
    <Modal open={open} title={getModalTitle()} onClose={resetAndClose} footer={renderFooter()}>
      {!method ? (
        <div className="role-step">
          <p className="role-step-hint">Choose how you want to add a user:</p>
          <div className="role-picker-grid">
            <button
              type="button"
              className="role-picker-card add-method-card"
              onClick={() => {
                setMethod('qr');
                setStep(1);
              }}
            >
              <span className="role-picker-icon">
                <IconQrCode size={22} />
              </span>
              <strong>Register via QR Code</strong>
              <span>Let the user scan a QR code on their phone to register</span>
            </button>
            <button
              type="button"
              className="role-picker-card add-method-card"
              onClick={() => {
                setMethod('manual');
                setStep(1);
              }}
            >
              <span className="role-picker-icon">
                <IconUser size={22} />
              </span>
              <strong>Add manually</strong>
              <span>Fill in the user details and create the account now</span>
            </button>
          </div>
        </div>
      ) : step === 1 ? (
        <div className="role-step">
          <p className="role-step-hint">Choose the account type to register:</p>
          <div className="role-picker-grid">
            {REGISTRABLE_ROLES.map((roleKey) => {
              const RoleIcon = roleKey === 'professor' ? IconClassroom : IconUser;
              return (
                <button
                  key={roleKey}
                  type="button"
                  className={`role-picker-card ${role === roleKey ? 'selected' : ''}`}
                  onClick={() => setRole(roleKey)}
                >
                  <span className="role-picker-icon">
                    <RoleIcon size={22} />
                  </span>
                  <strong>{ROLES[roleKey]}</strong>
                  <span>{REGISTRABLE_ROLE_DESCRIPTIONS[roleKey]}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : method === 'qr' ? (
        <div className="qr-modal-content">
          <div className="qr-role-row">
            <RoleBadge role={role} />
            <span className={`qr-timer ${isQrExpired ? 'expired' : ''}`}>
              {isQrExpired ? 'Expired' : `Expires in ${formatCountdown(secondsLeft)}`}
            </span>
          </div>

          <p className="qr-instruction">Ask the user to scan this QR code to register.</p>

          {qrError ? <div className="auth-alert auth-alert-error">{qrError}</div> : null}

          <div className={`qr-frame ${isQrExpired ? 'qr-frame-expired' : ''}`}>
            {qrUrl ? <QRCodeSVG value={qrUrl} size={196} level="M" includeMargin /> : null}
            {isQrExpired ? (
              <div className="qr-expired-overlay">
                <span>QR expired</span>
              </div>
            ) : null}
          </div>

          <div className="qr-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => startQrSession(role)}
            >
              <IconRefresh size={14} /> Generate new QR
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleCopyLink}
              disabled={isQrExpired}
            >
              {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
              {copied ? 'Copied!' : 'Copy link'}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleSimulateScan}
              disabled={isQrExpired}
            >
              <IconExternalLink size={14} /> Simulate scan (dev)
            </button>
          </div>
        </div>
      ) : (
        <RegistrationForm
          role={role}
          existingUsers={existingUsers}
          formId="add-user-form"
          submitting={submitting}
          serverError={submitError}
          onSubmitUser={async (userPayload) => {
            setSubmitting(true);
            setSubmitError('');
            try {
              await onCreateUser(userPayload);
              resetAndClose();
            } catch (err) {
              setSubmitError(err.message || 'Failed to create user.');
            } finally {
              setSubmitting(false);
            }
          }}
        />
      )}
    </Modal>
  );
}

export default function UsersPage({ users, allUsers, setUsers, onRefreshUsers }) {
  const [selectedUser, setSelectedUser] = useState(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  const uniquenessSource = allUsers ?? users;

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  async function handleCreateUser(userPayload) {
    if (!userPayload || userPayload.role === 'admin' || !isRegistrableRole(userPayload.role)) {
      return;
    }
    const created = await api.users.create(userPayload);
    setUsers((prev) => [created, ...prev]);
    notify(`Added ${created.fullName} (${ROLES[created.role] ?? created.role})`);
  }

  async function handleConfirmDelete() {
    if (!selectedUser || selectedUser.role === 'admin') return;
    const deletedName = selectedUser.fullName;
    const deletedId = selectedUser.id;
    try {
      await api.users.remove(deletedId);
      setUsers((prev) => prev.filter((u) => u.id !== deletedId));
      setConfirmDeleteOpen(false);
      setSelectedUser(null);
      notify(`Deleted user ${deletedName}`);
    } catch (err) {
      setConfirmDeleteOpen(false);
      notify(err.message || 'Failed to delete user');
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'fullName',
        label: 'Full Name',
        render: (val) => (
          <div className="user-name-cell">
            <UserAvatar name={val} size="sm" />
            <span className="user-name-text">{val}</span>
          </div>
        ),
      },
      { key: 'email', label: 'Email' },
      { key: 'username', label: 'Username' },
      {
        key: 'role',
        label: 'Role',
        sortValue: (row) => ROLES[row.role] ?? row.role,
        render: (val) => <RoleBadge role={val} />,
      },
      {
        key: 'joinedDate',
        label: 'Joined Date',
        sortValue: (row) => row.joinedDate,
        render: (val) => formatJoinedDate(val),
      },
      {
        key: 'lastActive',
        label: 'Last Active',
        sortValue: (row) => parseLastActiveMinutes(row.lastActive),
      },
    ],
    [],
  );

  const inlineFilters = useMemo(
    () => [
      {
        key: 'role',
        label: 'Role',
        allLabel: 'All',
        options: Object.entries(ROLES).map(([value, label]) => ({ value, label })),
        match: (row, val) => row.role === val,
      },
    ],
    [],
  );

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <p className="page-subtitle">
          Manage admin, IT, and professor accounts in the system. Admin accounts are managed in the database.
        </p>
      </div>

      {toast ? <div className="toast-banner">{toast}</div> : null}

      <DataTable
        rows={users}
        columns={columns}
        searchKeys={['fullName', 'email', 'username']}
        searchPlaceholder="Search by name, email, or username..."
        inlineFilters={inlineFilters}
        toolbarSearchLeft
        showColumnToggle={false}
        showSortIndicators
        paginated
        pageSizeOptions={[10, 25, 50]}
        onRowClick={(row) => {
          setSelectedUser(row);
          setConfirmDeleteOpen(false);
        }}
        toolbarActions={
          <button
            type="button"
            className="btn btn-dark"
            onClick={() => setAddModalOpen(true)}
          >
            <IconPlus size={16} /> Add User
          </button>
        }
        emptyText="No users found"
      />

      <UserDetailsModal
        user={selectedUser}
        open={Boolean(selectedUser) && !confirmDeleteOpen}
        onClose={() => setSelectedUser(null)}
        onRequestDelete={() => setConfirmDeleteOpen(true)}
      />

      <DeleteConfirmDialog
        open={Boolean(selectedUser) && confirmDeleteOpen}
        userName={selectedUser?.fullName}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      />

      <AddUserModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        existingUsers={uniquenessSource}
        onCreateUser={handleCreateUser}
        onRefreshUsers={onRefreshUsers}
      />
    </div>
  );
}
