import { useMemo, useState } from 'react';
import RegistrationForm from './RegistrationForm.jsx';
import RoleBadge from './RoleBadge.jsx';
import { IconCheckCircle, IconWarning } from './Icons.jsx';
import { initialUsers, ROLES } from '../data/mockData.js';
import {
  appendStoredUser,
  consumeRegistrationToken,
  isRegistrableRole,
  loadStoredUsers,
  validateRegistrationToken,
} from '../utils/registrationStorage.js';

export default function RegisterPage() {
  const { role, token } = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      role: params.get('role') || '',
      token: params.get('token') || '',
    };
  }, []);

  const [isValid, setIsValid] = useState(() => validateRegistrationToken(token, role));
  const [submitted, setSubmitted] = useState(false);
  const [existingUsers, setExistingUsers] = useState(() => loadStoredUsers(initialUsers));

  function handleRegister(userPayload) {
    if (
      !isRegistrableRole(role) ||
      userPayload?.role === 'admin' ||
      !isRegistrableRole(userPayload?.role) ||
      !validateRegistrationToken(token, role)
    ) {
      setIsValid(false);
      return;
    }
    const updatedUsers = appendStoredUser(userPayload, initialUsers);
    setExistingUsers(updatedUsers);
    consumeRegistrationToken(token);
    setSubmitted(true);
  }

  return (
    <div className="register-page">
      <div className="card register-card">
        <div className="register-brand">
          <img src="/images/cropped-logo.webp" alt="QCU Logo" className="register-logo" />
          <div>
            <h1 className="register-title">iLabQCU Registration</h1>
            <p className="register-subtitle">Quezon City University Asset Management</p>
          </div>
        </div>

        {submitted ? (
          <div className="register-state">
            <div className="register-state-icon register-state-success">
              <IconCheckCircle size={28} />
            </div>
            <h2 className="register-state-heading">Registration complete, you can now log in</h2>
            <p className="register-state-copy">
              Your {ROLES[role] ?? 'user'} account has been registered in the system.
            </p>
            <a href="/" className="btn btn-dark register-home-link">
              Go to Home
            </a>
          </div>
        ) : !isValid ? (
          <div className="register-state">
            <div className="register-state-icon register-state-error">
              <IconWarning size={28} />
            </div>
            <h2 className="register-state-heading">This registration link is invalid or expired.</h2>
            <p className="register-state-copy">
              Please ask an administrator to generate a new registration QR code.
            </p>
          </div>
        ) : (
          <div className="register-form-section">
            <div className="register-role-banner">
              <span>Registering as</span>
              <RoleBadge role={role} />
            </div>

            <RegistrationForm
              role={role}
              existingUsers={existingUsers}
              onSubmitUser={handleRegister}
              formId="public-register-form"
              submitLabel="Complete Registration"
            />
          </div>
        )}
      </div>
    </div>
  );
}
