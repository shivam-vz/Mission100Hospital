// ═══════════════════════════════════════════════════
// Mission100 — Login Page (Phone Frame Format)
// Email/Password • Google Sign-In • Phone OTP
// ═══════════════════════════════════════════════════

import { useState, useEffect, FormEvent, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

type AuthMode = 'email' | 'otp' | 'otp-verify';

export default function Login() {
  const { login, googleLogin, phoneOTPLogin } = useAuth();

  const [mode, setMode] = useState<AuthMode>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOTP = async (e: FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 10) {
      setError('Please enter a valid phone number.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.requestOTP(phone.startsWith('+') ? phone : `+91${phone}`);
      setSuccessMsg(res.otp ? `OTP sent! Dev OTP: ${res.otp}` : 'OTP sent to your phone!');
      setOtpSent(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      setError('Please enter the 6-digit OTP.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;
      await phoneOTPLogin(formattedPhone, otp);
    } catch (err: any) {
      setError(err.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = useCallback(async (credential: string) => {
    setError('');
    setLoading(true);
    try {
      await googleLogin(credential);
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed. Please try email login.');
    } finally {
      setLoading(false);
    }
  }, [googleLogin]);

  useEffect(() => {
    const scriptId = 'google-identity-script';
    if (document.getElementById(scriptId)) return;
    const script = document.createElement('script');
    script.id = scriptId;
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: '823786547010-4i463qtdejvpub9r94dbch2lmrq92l1e.apps.googleusercontent.com',
          callback: (response: any) => { handleGoogleLogin(response.credential); },
          auto_select: false,
          cancel_on_tap_outside: true,
        });
      }
    };
    document.head.appendChild(script);
  }, [handleGoogleLogin]);

  const triggerGoogleSignIn = () => {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt((notification: any) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          const btnContainer = document.getElementById('google-btn-container');
          if (btnContainer) {
            window.google?.accounts?.id?.renderButton(btnContainer, {
              type: 'standard',
              theme: 'outline',
              size: 'large',
              text: 'continue_with',
              shape: 'pill',
              width: btnContainer.clientWidth || 300,
            });
          }
        }
      });
    } else {
      setError('Google Sign-In is loading. Please try again in a moment.');
    }
  };

  return (
    <div className="phone-frame">
      <div className="auth-screen">
        {/* ─── Header ─── */}
        <div style={{ position: 'absolute', top: 16, left: 16 }}>
          <button
            onClick={() => window.history.back()}
            style={{
              background: 'none', border: 'none', fontSize: '1.2rem',
              color: 'var(--text-secondary, #64748B)', cursor: 'pointer'
            }}
          >
            ←
          </button>
        </div>
        <div className="auth-header" style={{ paddingBottom: 16, paddingTop: 16 }}>
          <img
            src="/logo.png"
            alt="Mission100 Logo"
            className="auth-logo"
            style={{ objectFit: 'contain', background: 'transparent' }}
          />
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to Mission100</p>
        </div>

        <div className="auth-form">
          {/* ─── Messages ─── */}
          {error && (
            <div className="auth-error" style={{ marginBottom: 16 }}>
              {error}
            </div>
          )}
          {successMsg && (
            <div className="auth-success" style={{ marginBottom: 16 }}>
              {successMsg}
            </div>
          )}

          {/* ─── Mode Tabs ─── */}
          <div style={{
            display: 'flex',
            background: 'var(--gray-100, #f1f5f9)',
            borderRadius: 10,
            padding: 3,
            marginBottom: 20,
          }}>
            {[
              { key: 'email' as AuthMode, label: 'Email' },
              { key: 'otp' as AuthMode, label: 'Phone OTP' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => { setMode(tab.key); setError(''); setSuccessMsg(''); setOtpSent(false); setOtp(''); }}
                style={{
                  flex: 1,
                  padding: '10px 0',
                  borderRadius: 8,
                  border: 'none',
                  background: mode === tab.key ? 'var(--white, #fff)' : 'transparent',
                  color: mode === tab.key ? 'var(--green-700, #15803D)' : 'var(--gray-500, #64748B)',
                  fontWeight: mode === tab.key ? 600 : 500,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  boxShadow: mode === tab.key ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ─── Email/Password Form ─── */}
          {mode === 'email' && (
            <form onSubmit={handleEmailLogin}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  id="login-email"
                  autoComplete="email"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    className="form-input"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    id="login-password"
                    autoComplete="current-password"
                    style={{ paddingRight: 44 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    style={{
                      position: 'absolute', right: 12, top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none', border: 'none',
                      cursor: 'pointer', fontSize: '1rem',
                      color: 'var(--gray-400, #94a3b8)', padding: 4,
                    }}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div style={{ textAlign: 'right', marginBottom: 20, fontSize: '0.85rem' }}>
                <Link to="/forgot-password" style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 500 }}>
                  Forgot password?
                </Link>
              </div>

              <button
                className="btn btn-primary btn-lg btn-full"
                disabled={loading}
                type="submit"
                id="login-submit"
              >
                {loading ? <span className="spinner" style={{ width: 20, height: 20 }} /> : 'Sign In'}
              </button>
            </form>
          )}

          {/* ─── Phone OTP Form ─── */}
          {mode === 'otp' && !otpSent && (
            <form onSubmit={handleRequestOTP}>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span style={{
                    display: 'flex', alignItems: 'center',
                    padding: '0 12px',
                    background: 'var(--gray-100, #f1f5f9)',
                    borderRadius: 12, fontSize: '0.9rem',
                    fontWeight: 600, color: 'var(--gray-600, #475569)',
                    whiteSpace: 'nowrap',
                  }}>
                    +91
                  </span>
                  <input
                    className="form-input"
                    type="tel"
                    placeholder="9876543210"
                    value={phone}
                    onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    required
                    id="login-phone"
                    autoComplete="tel"
                    style={{ flex: 1 }}
                  />
                </div>
                <p className="form-hint">We'll send you a 6-digit verification code</p>
              </div>

              <button
                className="btn btn-primary btn-lg btn-full"
                disabled={loading || phone.length < 10}
                type="submit"
              >
                {loading ? <span className="spinner" style={{ width: 20, height: 20 }} /> : 'Send OTP'}
              </button>
            </form>
          )}

          {/* ─── OTP Verify Form ─── */}
          {mode === 'otp' && otpSent && (
            <form onSubmit={handleVerifyOTP}>
              <div className="form-group">
                <label className="form-label">
                  Enter OTP sent to {phone.startsWith('+') ? phone : `+91${phone}`}
                </label>
                <input
                  className="form-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  id="login-otp"
                  autoComplete="one-time-code"
                  style={{ fontSize: '1.5rem', letterSpacing: '0.5em', textAlign: 'center', fontWeight: 700 }}
                />
              </div>

              <button
                className="btn btn-primary btn-lg btn-full"
                disabled={loading || otp.length !== 6}
                type="submit"
                style={{ marginBottom: 12 }}
              >
                {loading ? <span className="spinner" style={{ width: 20, height: 20 }} /> : 'Verify & Sign In'}
              </button>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <button
                  type="button"
                  onClick={() => { setOtpSent(false); setOtp(''); setError(''); setSuccessMsg(''); }}
                  style={{ background: 'none', border: 'none', color: 'var(--gray-500, #64748B)', cursor: 'pointer', fontWeight: 500 }}
                >
                  ← Change number
                </button>
                <button
                  type="button"
                  onClick={handleRequestOTP}
                  style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontWeight: 600 }}
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}

          {/* ─── Divider ─── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0 20px' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--gray-200, #e2e8f0)' }} />
            <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
              or continue with
            </span>
            <div style={{ flex: 1, height: 1, background: 'var(--gray-200, #e2e8f0)' }} />
          </div>

          {/* ─── Google Sign-In Button ─── */}
          <button
            type="button"
            onClick={triggerGoogleSignIn}
            disabled={loading}
            style={{
              width: '100%', padding: '12px 16px', borderRadius: 12,
              border: '2px solid var(--gray-200, #e2e8f0)',
              background: 'var(--white, #fff)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              cursor: 'pointer', fontSize: '0.95rem', fontWeight: 600,
              color: 'var(--gray-700, #334155)', transition: 'all 0.2s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'var(--gray-300, #cbd5e1)';
              e.currentTarget.style.background = 'var(--gray-50, #f8fafc)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'var(--gray-200, #e2e8f0)';
              e.currentTarget.style.background = 'var(--white, #fff)';
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>

          {/* Hidden Google button container for fallback rendering */}
          <div id="google-btn-container" style={{ display: 'none', marginTop: 8, minHeight: 40 }} />
        </div>

        {/* ─── Register Link ─── */}
        <div className="auth-footer">
          Don't have an account? <Link to="/register">Sign Up</Link>
        </div>
      </div>

      <style>{`
        .auth-success {
          background: var(--green-50, #f0fdf4);
          color: var(--green-700, #15803D);
          padding: 12px 16px;
          border-radius: 10px;
          font-size: 0.85rem;
          font-weight: 500;
          border: 1px solid var(--green-200, #bbf7d0);
        }
        .auth-error {
          background: var(--red-50, #fef2f2);
          color: var(--red-600, #dc2626);
          padding: 12px 16px;
          border-radius: 10px;
          font-size: 0.85rem;
          font-weight: 500;
          border: 1px solid #fecaca;
        }
        .auth-footer {
          padding: 16px 24px;
          text-align: center;
          font-size: 0.85rem;
          color: var(--text-secondary, #64748B);
          border-top: 1px solid var(--border, #e2e8f0);
        }
        .auth-footer a {
          color: var(--color-primary);
          font-weight: 600;
          text-decoration: none;
        }
      `}</style>
    </div>
  );
}

// ─── TypeScript declarations for Google Identity Services ───
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          prompt: (callback?: (notification: any) => void) => void;
          renderButton: (element: HTMLElement, options: any) => void;
        };
      };
    };
  }
}
