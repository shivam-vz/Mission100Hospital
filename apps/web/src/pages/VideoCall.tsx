// ═══════════════════════════════════════════════════
// Mission100 — VideoCall Page (Zoom Integration)
// Shows pre-join screen → opens Zoom → tracks call
// ═══════════════════════════════════════════════════

import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';

export default function VideoCall() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const appointmentId = searchParams.get('appointmentId') || '';
  const doctorName = searchParams.get('doctorName') || 'Doctor';

  const [phase, setPhase] = useState<'loading' | 'ready' | 'incall'>('loading');
  const [callDuration, setCallDuration] = useState(0);
  const [zoomUrl, setZoomUrl] = useState<string | null>(null);
  const [meetingNumber, setMeetingNumber] = useState<string | null>(null);
  const [setupError, setSetupError] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ─── Try to create meeting in background, but NEVER block the UI ───
  useEffect(() => {
    let cancelled = false;

    const trySetup = async () => {
      try {
        const doctorId = searchParams.get('doctorId') || '';
        const patientId = searchParams.get('patientId') || '';

        if (!appointmentId || !doctorId || !patientId) {
          // No valid IDs — go straight to ready with Zoom join page
          if (!cancelled) {
            setSetupError('No valid appointment data — use Zoom join page to enter meeting ID manually.');
            setPhase('ready');
          }
          return;
        }

        // Try creating the Zoom meeting
        const createRes = await api.createZoomMeeting({
          appointmentId,
          doctorId,
          patientId,
          topic: `Consultation with ${doctorName}`,
          duration: 60,
        });

        if (cancelled) return;

        if (createRes?.success && createRes.data) {
          // Get join details
          try {
            const joinRes = await api.joinZoomMeeting(appointmentId);
            if (!cancelled && joinRes?.success && joinRes.data) {
              const joinUrl = joinRes.data.joinUrl || `https://zoom.us/j/${joinRes.data.meetingNumber}?pwd=${joinRes.data.meetingPassword}`;
              setZoomUrl(joinUrl);
              setMeetingNumber(joinRes.data.meetingNumber);

              // Start the meeting status
              try { await api.startZoomMeeting(appointmentId); } catch {}
            }
          } catch {}
        }
      } catch (err: any) {
        console.log('Zoom setup failed (non-blocking):', err.message);
        if (!cancelled) {
          setSetupError(err.message || 'Could not create Zoom meeting automatically.');
        }
      } finally {
        if (!cancelled) setPhase('ready');
      }
    };

    // Simulate brief loading, then try setup
    const timer = setTimeout(() => trySetup(), 800);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [appointmentId, doctorName, searchParams]);

  // ─── Timer ───
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // ─── Join Zoom ───
  const handleJoinZoom = useCallback(() => {
    // If we got a real URL from the API, use it. Otherwise open Zoom join page.
    const url = zoomUrl || 'https://zoom.us/join';
    window.open(url, '_blank', 'noopener,noreferrer');

    // Start call timer
    setPhase('incall');
    if (!timerRef.current) {
      timerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }
  }, [zoomUrl]);

  // ─── End Meeting ───
  const handleEndMeeting = useCallback(async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Try to end on backend (best effort)
    try {
      if (appointmentId) await api.endZoomMeeting(appointmentId);
    } catch {}

    navigate('/appointments');
  }, [appointmentId, navigate]);

  const confirmEndCall = useCallback(() => {
    if (window.confirm('End this consultation? The recording will be saved automatically.')) {
      handleEndMeeting();
    }
  }, [handleEndMeeting]);

  // ─── LOADING ───
  if (phase === 'loading') {
    return (
      <div style={S.page}>
        <div style={S.center}>
          <div style={S.spinnerWrap}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#20B2AA" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83">
                <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/>
              </path>
            </svg>
          </div>
          <p style={{ color: '#E2E8F0', fontSize: '1.05rem', fontWeight: 600, margin: '0 0 6px' }}>
            Preparing your consultation...
          </p>
          <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>
            Connecting to Zoom
          </p>
        </div>
      </div>
    );
  }

  // ─── IN CALL ───
  if (phase === 'incall') {
    return (
      <div style={S.page}>
        {/* Header */}
        <div style={S.header}>
          <span style={S.headerTitle}>Video Consultation</span>
          <div style={S.liveChip}>
            <div style={S.liveDot} />
            <span style={{ color: '#FFF', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.08em' }}>
              {formatTime(callDuration)}
            </span>
          </div>
        </div>

        <div style={S.center}>
          {/* Doctor avatar */}
          <div style={S.bigAvatar}>
            <svg width="56" height="56" viewBox="0 0 24 24" fill="#475569">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
          </div>
          <h2 style={{ color: '#FFF', fontSize: '1.3rem', fontWeight: 800, margin: '0 0 4px' }}>{doctorName}</h2>
          <p style={{ color: '#64748B', fontSize: '0.85rem', margin: '0 0 40px' }}>
            Meeting in progress — Zoom window is open
          </p>

          {/* Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 320 }}>
            <button onClick={handleJoinZoom} style={S.secondaryBtn}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
              </svg>
              Rejoin Meeting
            </button>
            <button onClick={confirmEndCall} style={S.endBtn}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08c-.18-.17-.29-.42-.29-.7 0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.71l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28-.79-.74-1.69-1.36-2.67-1.85-.33-.16-.56-.5-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z" />
              </svg>
              End Consultation
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── READY (PRE-JOIN) ───
  return (
    <div style={S.page}>
      {/* Header */}
      <div style={S.header}>
        <button onClick={() => navigate('/appointments')} style={S.backBtn}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back
        </button>
        <span style={S.headerTitle}>Video Consultation</span>
        <div style={{ width: 70 }} />
      </div>

      <div style={S.center}>
        {/* Zoom logo */}
        <div style={S.zoomLogo}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="#2D8CFF">
            <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
          </svg>
        </div>

        <h2 style={{ color: '#FFF', fontSize: '1.35rem', fontWeight: 800, margin: '0 0 6px' }}>
          Ready to Join
        </h2>
        <p style={{ color: '#94A3B8', fontSize: '0.9rem', margin: '0 0 4px' }}>
          Consultation with <strong style={{ color: '#E2E8F0' }}>{doctorName}</strong>
        </p>

        {meetingNumber && (
          <p style={{ color: '#475569', fontSize: '0.8rem', fontFamily: 'monospace', margin: '4px 0 0' }}>
            Meeting ID: {meetingNumber}
          </p>
        )}

        {/* Info card */}
        <div style={S.infoCard}>
          <div style={S.infoRow}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#22C55E"><circle cx="12" cy="12" r="10"/></svg>
            <span>Camera & microphone will be enabled</span>
          </div>
          <div style={S.infoRow}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#3B82F6"><circle cx="12" cy="12" r="10"/></svg>
            <span>Cloud recording auto-starts</span>
          </div>
          <div style={S.infoRow}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#F59E0B"><circle cx="12" cy="12" r="10"/></svg>
            <span>{zoomUrl ? 'Meeting created — click to join' : 'Opens Zoom — enter meeting ID if prompted'}</span>
          </div>
        </div>

        {/* Join button */}
        <button onClick={handleJoinZoom} style={S.joinBtn}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
          </svg>
          Join Zoom Meeting
        </button>

        <p style={{ color: '#475569', fontSize: '0.75rem', margin: '0', lineHeight: '1.5', maxWidth: 300, textAlign: 'center' }}>
          {zoomUrl
            ? 'This will open your scheduled Zoom meeting in a new tab.'
            : 'Opens zoom.us/join where you can enter your meeting ID to connect.'}
        </p>

        {setupError && (
          <p style={{ color: '#64748B', fontSize: '0.7rem', marginTop: 16, fontStyle: 'italic', maxWidth: 300, textAlign: 'center' }}>
            Note: Auto-setup unavailable — {setupError}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Styles ───
const S: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100%',
    background: 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  center: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '24px 24px 48px',
    textAlign: 'center',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 20px',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  headerTitle: {
    fontSize: '1rem',
    fontWeight: 800,
    color: '#E2E8F0',
  },
  backBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    background: 'none',
    border: 'none',
    color: '#60A5FA',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    padding: 0,
  },

  // Zoom logo circle
  zoomLogo: {
    width: 72,
    height: 72,
    borderRadius: '50%',
    background: 'rgba(45,140,255,0.1)',
    border: '2px solid rgba(45,140,255,0.25)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  // Info card
  infoCard: {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 14,
    padding: '14px 18px',
    margin: '24px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    width: '100%',
    maxWidth: 320,
  },
  infoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    color: '#94A3B8',
    fontSize: '0.8rem',
    fontWeight: 500,
    textAlign: 'left',
  },

  // Join button
  joinBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    background: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 50%, #2D8CFF 100%)',
    color: '#FFF',
    padding: '16px 40px',
    borderRadius: 16,
    border: 'none',
    fontSize: '1.05rem',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 6px 24px rgba(45,140,255,0.35)',
    marginBottom: 12,
    width: '100%',
    maxWidth: 320,
    transition: 'transform 0.15s, box-shadow 0.15s',
  },

  // In-call
  liveChip: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: 'rgba(239,68,68,0.15)',
    border: '1px solid rgba(239,68,68,0.3)',
    padding: '6px 14px',
    borderRadius: 20,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: '#EF4444',
    boxShadow: '0 0 8px rgba(239,68,68,0.6)',
  },
  bigAvatar: {
    width: 96,
    height: 96,
    borderRadius: '50%',
    background: '#1E293B',
    border: '3px solid #334155',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    boxShadow: '0 0 40px rgba(32,178,170,0.12)',
  },
  secondaryBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    background: 'rgba(255,255,255,0.05)',
    color: '#E2E8F0',
    padding: '14px 24px',
    borderRadius: 14,
    border: '1px solid rgba(255,255,255,0.1)',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    width: '100%',
  },
  endBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    background: '#EF4444',
    color: '#FFF',
    padding: '14px 24px',
    borderRadius: 14,
    border: 'none',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
    width: '100%',
    boxShadow: '0 4px 20px rgba(239,68,68,0.3)',
  },
  spinnerWrap: {
    marginBottom: 20,
  },
};
