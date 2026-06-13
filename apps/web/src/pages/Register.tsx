// ═══════════════════════════════════════════════════
// Mission100 — Register Page (Premium)
// Email/Password sign-up with post-register email verification
// ═══════════════════════════════════════════════════

import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

export default function Register() {
  const { register } = useAuth();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Array<{ field: string; message: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'register' | 'verify-email'>('register');

  // ─── Validation ───
  const validateForm = (): boolean => {
    const errors: Array<{ field: string; message: string }> = [];

    if (!form.firstName || form.firstName.length < 2) {
      errors.push({ field: 'firstName', message: 'First name must be at least 2 characters' });
    }
    if (!form.lastName || form.lastName.length < 2) {
      errors.push({ field: 'lastName', message: 'Last name must be at least 2 characters' });
    }
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.push({ field: 'email', message: 'Please enter a valid email address' });
    }
    if (!form.password || form.password.length < 8) {
      errors.push({ field: 'password', message: 'Password must be at least 8 characters' });
    }
    if (form.password !== form.confirmPassword) {
      errors.push({ field: 'confirmPassword', message: 'Passwords do not match' });
    }

    setFieldErrors(errors);
    return errors.length === 0;
  };

  // ─── Handle Submit ───
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      setError('Please fix the errors below:');
      return;
    }

    setLoading(true);
    try {
      const payload: any = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
      };
      if (form.phone && form.phone.trim() !== '') {
        payload.phone = form.phone.startsWith('+') ? form.phone : `+91${form.phone}`;
      }

      await register(payload);
      // Redirect handled by App.tsx route guard — isAuthenticated becomes true → <Navigate to="/dashboard" />
    } catch (err: any) {
      if (err.details && Array.isArray(err.details)) {
        setFieldErrors(err.details.map((d: any) => ({
          field: d.path?.[0] || d.field || 'unknown',
          message: d.message || 'Invalid value',
        })));
        setError('Please fix the following errors:');
      } else {
        setError(err.message || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // ─── Email Verification Step (optional, shown if user wants to verify) ───
  const [verifyEmail, setVerifyEmail] = useState('');
  const [verifyOtp, setVerifyOtp] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState('');
  const [verifyError, setVerifyError] = useState('');

  const handleSendEmailOTP = async () => {
    if (!verifyEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(verifyEmail)) {
      setVerifyError('Please enter a valid email address.');
      return;
    }
    setVerifyError('');
    setVerifyLoading(true);
    try {
      const res = await api.sendEmailOTP(verifyEmail);
      setVerifyMsg(res.otp
        ? `Verification code sent! Dev OTP: ${res.otp}`
        : 'Verification code sent! Check your inbox or spam folder.');
    } catch (err: any) {
      setVerifyError(err.message || 'Failed to send verification code.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!verifyOtp || verifyOtp.length !== 6) {
      setVerifyError('Please enter the 6-digit code.');
      return;
    }
    setVerifyError('');
    setVerifyLoading(true);
    try {
      await api.verifyEmail(verifyEmail, verifyOtp);
      setVerifyMsg('Email verified successfully! ✓ You can now login.');
    } catch (err: any) {
      setVerifyError(err.message || 'Verification failed. Please try again.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const update = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  // ─── Register Form ───
  if (step === 'register') {
    return (
      <div className="phone-frame">
        <div className="auth-screen">
          <div className="auth-header" style={{ paddingBottom: 16 }}>
            <img src="/logo.png" alt="Mission100 Logo" className="auth-logo" style={{ objectFit: 'contain', background: 'transparent' }} />
            <h1 className="auth-title">Create Account</h1>
            <p className="auth-subtitle">Start your health journey</p>
          </div>

          <div className="auth-form">
            {error && (
              <div className="auth-error">
                <div style={{ fontWeight: 600 }}>{error}</div>
                {fieldErrors.length > 0 && (
                  <ul style={{ margin: '6px 0 0 16px', padding: 0, fontSize: '0.8rem' }}>
                    {fieldErrors.map((fe, i) => (
                      <li key={i}><strong>{fe.field}:</strong> {fe.message}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="form-group">
                  <label className="form-label">First Name *</label>
                  <input
                    className="form-input"
                    placeholder="First name"
                    value={form.firstName}
                    onChange={e => update('firstName', e.target.value)}
                    required
                    id="reg-firstname"
                    autoComplete="given-name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name *</label>
                  <input
                    className="form-input"
                    placeholder="Last name"
                    value={form.lastName}
                    onChange={e => update('lastName', e.target.value)}
                    required
                    id="reg-lastname"
                    autoComplete="family-name"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email *</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => update('email', e.target.value)}
                  required
                  id="reg-email"
                  autoComplete="email"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone (Optional)</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 12px',
                    background: 'var(--gray-100)',
                    borderRadius: 12,
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    color: 'var(--gray-600)',
                    whiteSpace: 'nowrap',
                  }}>
                    +91
                  </span>
                  <input
                    className="form-input"
                    type="tel"
                    placeholder="9876543210"
                    value={form.phone}
                    onChange={e => update('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                    id="reg-phone"
                    autoComplete="tel"
                    style={{ flex: 1 }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password *</label>
                <input
                  className="form-input"
                  type="password"
                  placeholder="Min 8 characters"
                  value={form.password}
                  onChange={e => update('password', e.target.value)}
                  required
                  id="reg-password"
                  autoComplete="new-password"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Confirm Password *</label>
                <input
                  className="form-input"
                  type="password"
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={e => update('confirmPassword', e.target.value)}
                  required
                  id="reg-confirm-password"
                  autoComplete="new-password"
                />
              </div>

              <p className="form-hint" style={{ marginBottom: 16 }}>
                By creating an account, you agree to our{' '}
                <a href="#" style={{ color: 'var(--color-primary)' }}>Terms</a> and{' '}
                <a href="#" style={{ color: 'var(--color-primary)' }}>Privacy Policy</a>.
              </p>

              <button
                className="btn btn-primary btn-lg btn-full"
                disabled={loading}
                type="submit"
                id="reg-submit"
                style={{ marginBottom: 12 }}
              >
                {loading ? <span className="spinner" style={{ width: 20, height: 20 }} /> : 'Create Account'}
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-lg btn-full"
                onClick={() => setStep('verify-email')}
              >
                Verify Email (after sign-up)
              </button>
            </form>
          </div>

          <div className="auth-footer">
            Already have an account? <Link to="/login">Sign In</Link>
          </div>
        </div>
      </div>
    );
  }

  // ─── Email Verification Step ───
  return (
    <div className="phone-frame">
      <div className="auth-screen">
        <div className="auth-header" style={{ paddingBottom: 16 }}>
          <div className="auth-logo" style={{ background: 'var(--blue-500)' }}>✓</div>
          <h1 className="auth-title">Verify Email</h1>
          <p className="auth-subtitle">Confirm your email to unlock all features</p>
        </div>

        <div className="auth-form">
          {verifyError && (
            <div className="auth-error" style={{ marginBottom: 16 }}>{verifyError}</div>
          )}
          {verifyMsg && (
            <div style={{
              background: verifyMsg.includes('successfully') ? 'var(--green-50)' : 'var(--green-50)',
              color: 'var(--green-700)',
              padding: '12px 16px',
              borderRadius: 10,
              fontSize: '0.85rem',
              fontWeight: 500,
              border: '1px solid var(--green-200)',
              marginBottom: 16,
            }}>
              {verifyMsg}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              placeholder="you@example.com"
              value={verifyEmail}
              onChange={e => setVerifyEmail(e.target.value)}
              id="verify-email-input"
              autoComplete="email"
            />
          </div>

          <button
            type="button"
            className="btn btn-primary btn-lg btn-full"
            disabled={verifyLoading || !verifyEmail}
            onClick={handleSendEmailOTP}
            style={{ marginBottom: 20 }}
          >
            {verifyLoading ? <span className="spinner" style={{ width: 20, height: 20 }} /> : 'Send Verification Code'}
          </button>

          <div className="form-group">
            <label className="form-label">Verification Code</label>
            <input
              className="form-input"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={verifyOtp}
              onChange={e => setVerifyOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              id="verify-otp-input"
              autoComplete="one-time-code"
              style={{ fontSize: '1.5rem', letterSpacing: '0.5em', textAlign: 'center', fontWeight: 700 }}
            />
          </div>

          <button
            type="button"
            className="btn btn-primary btn-lg btn-full"
            disabled={verifyLoading || verifyOtp.length !== 6}
            onClick={handleVerifyEmail}
            style={{ marginBottom: 12 }}
          >
            {verifyLoading ? <span className="spinner" style={{ width: 20, height: 20 }} /> : 'Verify Email'}
          </button>
        </div>

        <div className="auth-footer">
          <button
            type="button"
            onClick={() => { setStep('register'); setVerifyError(''); setVerifyMsg(''); }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-primary)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.9rem',
            }}
          >
            ← Back to Sign Up
          </button>
          <span style={{ margin: '0 8px', color: 'var(--gray-300)' }}>|</span>
          <Link to="/login">Sign In</Link>
        </div>
      </div>
    </div>
  );
}
