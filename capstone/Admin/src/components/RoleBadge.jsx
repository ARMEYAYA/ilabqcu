import { ROLES } from '../constants/roles.js';

const ROLE_CLASS_MAP = {
  admin: 'role-badge--admin',
  it: 'role-badge--it',
  professor: 'role-badge--professor',
};

export default function RoleBadge({ role }) {
  const label = ROLES[role] ?? (role || '—');
  const roleClass = ROLE_CLASS_MAP[role] ?? 'badge-secondary';

  return <span className={`badge role-badge ${roleClass}`}>{label}</span>;
}
