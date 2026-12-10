import { useState } from 'react';
import { isRegistrableRole } from '../utils/registrationStorage.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_FORM = {
  fullName: '',
  employeeId: '',
  department: '',
  email: '',
  username: '',
  password: '',
  confirmPassword: '',
};

export default function RegistrationForm({
  role,
  existingUsers = [],
  onSubmitUser,
  formId = 'add-user-form',
  submitLabel,
  submitting = false,
  serverError = '',
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function validate() {
    const nextErrors = {};
    const trimmedName = form.fullName.trim();
    const trimmedEmployeeId = form.employeeId.trim();
    const trimmedDepartment = form.department.trim();
    const trimmedEmail = form.email.trim();
    const trimmedUsername = form.username.trim();

    if (!trimmedName) {
      nextErrors.fullName = 'Full name is required.';
    }
    if (!trimmedEmployeeId) {
      nextErrors.employeeId = 'Employee ID is required.';
    }
    if (role === 'professor' && !trimmedDepartment) {
      nextErrors.department = 'Department is required.';
    }
    if (!trimmedEmail) {
      nextErrors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    } else if (existingUsers.some((u) => u.email.toLowerCase() === trimmedEmail.toLowerCase())) {
      nextErrors.email = 'This email is already registered.';
    }

    if (!trimmedUsername) {
      nextErrors.username = 'Username is required.';
    } else if (existingUsers.some((u) => u.username.toLowerCase() === trimmedUsername.toLowerCase())) {
      nextErrors.username = 'This username is already taken.';
    }

    if (!form.password) {
      nextErrors.password = 'Password is required.';
    }
    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm password is required.';
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!isRegistrableRole(role) || role === 'admin') {
      return;
    }
    if (!validate()) return;

    const today = new Date().toISOString().slice(0, 10);
    await onSubmitUser({
      fullName: form.fullName.trim(),
      employeeId: form.employeeId.trim(),
      department: role === 'professor' ? form.department.trim() : null,
      email: form.email.trim(),
      username: form.username.trim(),
      password: form.password,
      role,
      joinedDate: today,
      lastActive: 'Just now',
    });
  }

  return (
    <form id={formId} className="form-grid" onSubmit={handleSubmit} noValidate>
      {serverError ? (
        <div className="form-field form-field-full">
          <div className="auth-alert auth-alert-error" style={{ marginBottom: 0 }}>
            {serverError}
          </div>
        </div>
      ) : null}
      <label className="form-field form-field-full">
        <span className="form-label">Full Name *</span>
        <input
          type="text"
          className={`form-control ${errors.fullName ? 'form-control-error' : ''}`}
          placeholder="e.g. Elena Bautista"
          value={form.fullName}
          onChange={(e) => updateField('fullName', e.target.value)}
        />
        {errors.fullName ? <span className="field-error">{errors.fullName}</span> : null}
      </label>

      <label className={`form-field ${role === 'it' ? 'form-field-full' : ''}`}>
        <span className="form-label">Employee ID *</span>
        <input
          type="text"
          className={`form-control ${errors.employeeId ? 'form-control-error' : ''}`}
          placeholder={role === 'professor' ? 'e.g. QCU-FAC-2401' : 'e.g. QCU-IT-0140'}
          value={form.employeeId}
          onChange={(e) => updateField('employeeId', e.target.value)}
        />
        {errors.employeeId ? <span className="field-error">{errors.employeeId}</span> : null}
      </label>

      {role === 'professor' ? (
        <label className="form-field">
          <span className="form-label">Department *</span>
          <input
            type="text"
            className={`form-control ${errors.department ? 'form-control-error' : ''}`}
            placeholder="e.g. College of Computer Studies"
            value={form.department}
            onChange={(e) => updateField('department', e.target.value)}
          />
          {errors.department ? <span className="field-error">{errors.department}</span> : null}
        </label>
      ) : null}

      <label className="form-field">
        <span className="form-label">Email *</span>
        <input
          type="email"
          className={`form-control ${errors.email ? 'form-control-error' : ''}`}
          placeholder="name@qcu.edu.ph"
          value={form.email}
          onChange={(e) => updateField('email', e.target.value)}
        />
        {errors.email ? <span className="field-error">{errors.email}</span> : null}
      </label>

      <label className="form-field">
        <span className="form-label">Username *</span>
        <input
          type="text"
          className={`form-control ${errors.username ? 'form-control-error' : ''}`}
          placeholder="e.g. ebautista"
          value={form.username}
          onChange={(e) => updateField('username', e.target.value)}
        />
        {errors.username ? <span className="field-error">{errors.username}</span> : null}
      </label>

      <label className="form-field">
        <span className="form-label">Password *</span>
        <input
          type="password"
          className={`form-control ${errors.password ? 'form-control-error' : ''}`}
          value={form.password}
          onChange={(e) => updateField('password', e.target.value)}
        />
        {errors.password ? <span className="field-error">{errors.password}</span> : null}
      </label>

      <label className="form-field">
        <span className="form-label">Confirm Password *</span>
        <input
          type="password"
          className={`form-control ${errors.confirmPassword ? 'form-control-error' : ''}`}
          value={form.confirmPassword}
          onChange={(e) => updateField('confirmPassword', e.target.value)}
        />
        {errors.confirmPassword ? (
          <span className="field-error">{errors.confirmPassword}</span>
        ) : null}
      </label>

      {submitLabel ? (
        <div className="form-field form-field-full register-submit-wrap">
          <button type="submit" className="btn btn-dark register-submit-btn" disabled={submitting}>
            {submitting ? 'Submitting...' : submitLabel}
          </button>
        </div>
      ) : null}
    </form>
  );
}
