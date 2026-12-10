import { useState } from 'react';
import { api } from '../api/client.js';
import { IconLock, IconUser } from './Icons.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_SIGNUP_FORM = {
  fullName: '',
  employeeId: '',
  email: '',
  username: '',
  password: '',
  confirmPassword: '',
};

export default function AdminAuthPage({
  mode = 'login', // 'login' | 'signup'
  onModeChange,
  onLoginSuccess,
  onBackToLanding,
}) {
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [signupForm, setSignupForm] = useState(INITIAL_SIGNUP_FORM);
  const [signupErrors, setSignupErrors] = useState({});
  const [signupServerError, setSignupServerError] = useState('');

  function switchMode(nextMode) {
    setLoginError('');
    setSignupErrors({});
    setSignupServerError('');
    if (nextMode === 'signup') {
      setNotice('');
    }
    onModeChange(nextMode);
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    const username = loginForm.username.trim();
    const password = loginForm.password;

    if (!username || !password) {
      setLoginError('Please enter both username and password.');
      return;
    }

    setSubmitting(true);
    setLoginError('');
    try {
      const user = await api.auth.login({ username, password });
      onLoginSuccess(user);
    } catch (err) {
      setLoginError(err.message || 'Invalid username or password.');
    } finally {
      setSubmitting(false);
    }
  }

  function updateSignupField(field, value) {
    setSignupForm((prev) => ({ ...prev, [field]: value }));
    if (signupServerError) setSignupServerError('');
    if (signupErrors[field]) {
      setSignupErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function validateSignup() {
    const nextErrors = {};
    const trimmedName = signupForm.fullName.trim();
    const trimmedEmployeeId = signupForm.employeeId.trim();
    const trimmedEmail = signupForm.email.trim();
    const trimmedUsername = signupForm.username.trim();

    if (!trimmedName) {
      nextErrors.fullName = 'Full name is required.';
    }
    if (!trimmedEmployeeId) {
      nextErrors.employeeId = 'Employee ID is required.';
    }
    if (!trimmedEmail) {
      nextErrors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!trimmedUsername) {
      nextErrors.username = 'Username is required.';
    }

    if (!signupForm.password) {
      nextErrors.password = 'Password is required.';
    }
    if (!signupForm.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm password is required.';
    } else if (signupForm.password !== signupForm.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setSignupErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSignupSubmit(e) {
    e.preventDefault();
    if (!validateSignup()) return;

    setSubmitting(true);
    setSignupServerError('');
    try {
      const created = await api.auth.signup({
        fullName: signupForm.fullName.trim(),
        employeeId: signupForm.employeeId.trim(),
        email: signupForm.email.trim(),
        username: signupForm.username.trim(),
        password: signupForm.password,
      });

      setLoginForm({ username: created.email || created.username, password: '' });
      setSignupForm(INITIAL_SIGNUP_FORM);
      setSignupErrors({});
      setNotice('Account created successfully. Please sign in.');
      onModeChange('login');
    } catch (err) {
      const msg = err.message || 'Failed to create account.';
      if (msg.toLowerCase().includes('email')) {
        setSignupErrors((prev) => ({ ...prev, email: msg }));
      } else if (msg.toLowerCase().includes('username')) {
        setSignupErrors((prev) => ({ ...prev, username: msg }));
      } else {
        setSignupServerError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <header className="auth-topbar">
        <div className="auth-topbar-brand">
          <img src="/images/cropped-logo.webp" alt="QCU" className="auth-topbar-logo" />
          <span className="auth-topbar-org">QCU</span>
          <span className="auth-topbar-divider" aria-hidden="true" />
          <span className="auth-topbar-title">SchoLab Admin</span>
        </div>

        <button type="button" className="btn btn-outline btn-sm" onClick={onBackToLanding}>
          Back to Home
        </button>
      </header>

      <main className="auth-main">
        {mode === 'login' ? (
          <section className="auth-card" aria-label="Admin and Tech Login">
            <div className="auth-card-header">
              <h1 className="auth-card-title">Sign in to Admin</h1>
              <p className="auth-card-subtitle">
                Log in with your Admin or IT/Tech account.
              </p>
            </div>

            {notice ? <div className="auth-alert auth-alert-success">{notice}</div> : null}
            {loginError ? <div className="auth-alert auth-alert-error">{loginError}</div> : null}

            <form className="auth-form" onSubmit={handleLoginSubmit} noValidate>
              <label className="form-field">
                <span className="form-label">Username</span>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon" aria-hidden="true">
                    <IconUser size={16} />
                  </span>
                  <input
                    type="text"
                    className="form-control auth-input"
                    placeholder="Enter username or email"
                    autoComplete="username"
                    value={loginForm.username}
                    onChange={(e) => {
                      setLoginForm((prev) => ({ ...prev, username: e.target.value }));
                      if (loginError) setLoginError('');
                    }}
                  />
                </div>
              </label>

              <label className="form-field">
                <span className="form-label">Password</span>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon" aria-hidden="true">
                    <IconLock size={16} />
                  </span>
                  <input
                    type="password"
                    className="form-control auth-input"
                    placeholder="Enter password"
                    autoComplete="current-password"
                    value={loginForm.password}
                    onChange={(e) => {
                      setLoginForm((prev) => ({ ...prev, password: e.target.value }));
                      if (loginError) setLoginError('');
                    }}
                  />
                </div>
              </label>

              <button type="submit" className="btn btn-primary auth-submit-btn" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="auth-footer-switch">
              Don&apos;t have an Admin/Tech account?{' '}
              <button
                type="button"
                className="auth-link-btn"
                onClick={() => switchMode('signup')}
              >
                Sign up
              </button>
            </div>
          </section>
        ) : (
          <section className="auth-card auth-card-wide" aria-label="IT Sign Up">
            <div className="auth-card-header">
              <h1 className="auth-card-title">Create IT Account</h1>
              <p className="auth-card-subtitle">
                Register an IT/Tech account to access the dashboard.
              </p>
            </div>

            {signupServerError ? (
              <div className="auth-alert auth-alert-error">{signupServerError}</div>
            ) : null}

            <form className="form-grid" onSubmit={handleSignupSubmit} noValidate>
              <label className="form-field form-field-full">
                <span className="form-label">Full Name *</span>
                <input
                  type="text"
                  className={`form-control ${signupErrors.fullName ? 'form-control-error' : ''}`}
                  placeholder="e.g. Elena Bautista"
                  value={signupForm.fullName}
                  onChange={(e) => updateSignupField('fullName', e.target.value)}
                />
                {signupErrors.fullName ? (
                  <span className="field-error">{signupErrors.fullName}</span>
                ) : null}
              </label>

              <label className="form-field form-field-full">
                <span className="form-label">Employee ID *</span>
                <input
                  type="text"
                  className={`form-control ${signupErrors.employeeId ? 'form-control-error' : ''}`}
                  placeholder="e.g. QCU-IT-0140"
                  value={signupForm.employeeId}
                  onChange={(e) => updateSignupField('employeeId', e.target.value)}
                />
                {signupErrors.employeeId ? (
                  <span className="field-error">{signupErrors.employeeId}</span>
                ) : null}
              </label>

              <label className="form-field">
                <span className="form-label">Email *</span>
                <input
                  type="email"
                  className={`form-control ${signupErrors.email ? 'form-control-error' : ''}`}
                  placeholder="name@qcu.edu.ph"
                  value={signupForm.email}
                  onChange={(e) => updateSignupField('email', e.target.value)}
                />
                {signupErrors.email ? (
                  <span className="field-error">{signupErrors.email}</span>
                ) : null}
              </label>

              <label className="form-field">
                <span className="form-label">Username *</span>
                <input
                  type="text"
                  className={`form-control ${signupErrors.username ? 'form-control-error' : ''}`}
                  placeholder="e.g. ebautista"
                  value={signupForm.username}
                  onChange={(e) => updateSignupField('username', e.target.value)}
                />
                {signupErrors.username ? (
                  <span className="field-error">{signupErrors.username}</span>
                ) : null}
              </label>

              <label className="form-field">
                <span className="form-label">Password *</span>
                <input
                  type="password"
                  className={`form-control ${signupErrors.password ? 'form-control-error' : ''}`}
                  value={signupForm.password}
                  onChange={(e) => updateSignupField('password', e.target.value)}
                />
                {signupErrors.password ? (
                  <span className="field-error">{signupErrors.password}</span>
                ) : null}
              </label>

              <label className="form-field">
                <span className="form-label">Confirm Password *</span>
                <input
                  type="password"
                  className={`form-control ${signupErrors.confirmPassword ? 'form-control-error' : ''}`}
                  value={signupForm.confirmPassword}
                  onChange={(e) => updateSignupField('confirmPassword', e.target.value)}
                />
                {signupErrors.confirmPassword ? (
                  <span className="field-error">{signupErrors.confirmPassword}</span>
                ) : null}
              </label>

              <div className="form-field form-field-full">
                <button type="submit" className="btn btn-primary auth-submit-btn" disabled={submitting}>
                  {submitting ? 'Creating Account...' : 'Create Account'}
                </button>
              </div>
            </form>

            <div className="auth-footer-switch">
              Already have an account?{' '}
              <button
                type="button"
                className="auth-link-btn"
                onClick={() => switchMode('login')}
              >
                Sign in
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
