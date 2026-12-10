import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';
import RegistrationForm from './RegistrationForm.jsx';
import RoleBadge from './RoleBadge.jsx';
import { IconCheckCircle, IconWarning } from './Icons.jsx';
import { ROLES } from '../constants/roles.js';
import { isRegistrableRole } from '../utils/registrationStorage.js';

export default function RegisterPage() {
  const { role, token } = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      role: params.get('role') || '',
      token: params.get('token') || '',
    };
  }, []);

  const [checking, setChecking] = useState(true);
  const [isValid, setIsValid] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    let active = true;

    async function verifyLink() {
      if (!token || !isRegistrableRole(role)) {
        if (active) {
          setIsValid(false);
          setChecking(false);
        }
        return;
      }

      try {
        const res = await api.users.validateRegistrationToken(token, role);
        if (active) {
          setIsValid(Boolean(res?.valid));
        }
      } catch {
        if (active) {
          setIsValid(false);
        }
      } finally {
        if (active) {
          setChecking(false);
        }
      }
    }

    verifyLink();
    return () => {
      active = false;
    };
  }, [role, token]);

  async function handleRegister(userPayload) {
    if (!isRegistrableRole(role) || userPayload?.role === 'admin' || !isRegistrableRole(userPayload?.role)) {
      setIsValid(false);
      return;
    }

    setSubmitting(true);
    setServerError('');
    try {
      await api.users.registerWithToken({
        token,
        role,
        ...userPayload,
      });
      setSubmitted(true);
    } catch (err) {
      const message = err.message || 'Registration failed.';
      if (message.toLowerCase().includes('invalid or expired')) {
        setIsValid(false);
      } else {
        setServerError(message);
      }
    } finally {
      setSubmitting(false);
    }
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

        {checking ? (
          <div className="register-state">
            <p className="register-state-copy">Validating registration link...</p>
          </div>
        ) : submitted ? (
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
              onSubmitUser={handleRegister}
              formId="public-register-form"
              submitLabel="Complete Registration"
              submitting={submitting}
              serverError={serverError}
            />
          </div>
        )}
      </div>
    </div>
  );
}
