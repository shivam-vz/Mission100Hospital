// ═══════════════════════════════════════════════════
// Mission100 — VideoCall Page (Embedded Zoom SDK)
// Zoom meeting renders IN-PAGE — no external redirect
// ═══════════════════════════════════════════════════

import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ZoomMtgEmbedded from '@zoom/meetingsdk/embedded';
import { api } from '../services/api';

export default function VideoCall() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const appointmentId = searchParams.get('appointmentId') || '';
  const doctorName = searchParams.get('doctorName') || 'Doctor';
  const reason = searchParams.get('reason') || 'Consultation';
  const fee = searchParams.get('fee') || '0';
  const [notesText, setNotesText] = useState('');

  const [phase, setPhase] = useState<'loading' | 'ready' | 'joining' | 'incall' | 'error'>('loading');
  const [callDuration, setCallDuration] = useState(0);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [meetingNumber, setMeetingNumber] = useState('');
  const [meetingPassword, setMeetingPassword] = useState('');
  const [sdkKey, setSdkKey] = useState('');
  const [signature, setSignature] = useState('');
  const [isHost, setIsHost] = useState(false);

  const zoomContainerRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<ReturnType<typeof ZoomMtgEmbedded.createClient> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const meetingEndedRef = useRef(false);

  // ─── Setup: Create meeting + get signature ───
  useEffect(() => {
    let cancelled = false;

    const setup = async () => {
      try {
        const doctorId = searchParams.get('doctorId') || '';
        const patientId = searchParams.get('patientId') || '';

        if (!appointmentId || !doctorId || !patientId) {
          if (!cancelled) {
            setSetupError('Missing appointment data. Please book an appointment first.');
            setPhase('error');
          }
          return;
        }

        // Step 1: Create or fetch Zoom meeting
        const createRes = await api.createZoomMeeting({
          appointmentId,
          doctorId,
          patientId,
          topic: `Consultation with ${doctorName}`,
          duration: 60,
        });

        if (cancelled) return;

        if (!createRes?.success) {
          setSetupError(createRes?.error || 'Failed to create Zoom meeting.');
          setPhase('error');
          return;
        }

        // Step 2: Get join details (includes server-generated signature)
        const joinRes = await api.joinZoomMeeting(appointmentId);
        if (cancelled) return;

        if (!joinRes?.success || !joinRes.data) {
          setSetupError(joinRes?.error || 'Failed to get meeting join details.');
          setPhase('error');
          return;
        }

        const join = joinRes.data;

        setMeetingNumber(join.meetingNumber);
        setMeetingPassword(join.meetingPassword || '');
        setSdkKey(join.sdkKey);
        setSignature(join.signature);
        setIsHost(join.isHost);

        // Start meeting status on backend
        try { await api.startZoomMeeting(appointmentId); } catch {}

        if (!cancelled) setPhase('ready');
      } catch (err: any) {
        console.error('Zoom setup error:', err);
        if (!cancelled) {
          if (err.message?.includes('Network') || err.message?.includes('timeout')) {
            setSetupError('Network error. Please check your internet and try again.');
          } else if (err.message?.includes('Authentication')) {
            setSetupError('Session expired. Please log in again.');
          } else {
            setSetupError(err.message || 'Failed to set up meeting.');
          }
          setPhase('error');
        }
      }
    };

    setup();

    return () => {
      cancelled = true;
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [appointmentId, doctorName, searchParams]);

  // ─── Timer ───
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // ─── Join Zoom (Embedded) ───
  const handleJoinZoom = useCallback(async () => {
    if (!zoomContainerRef.current || !meetingNumber || !signature || !sdkKey) return;

    setPhase('joining');

    try {
      const client = ZoomMtgEmbedded.createClient();
      clientRef.current = client;

      await client.init({
        zoomAppRoot: zoomContainerRef.current,
        language: 'en-US',
        patchJsMedia: true,
        leaveOnPageUnload: true,
      });

      await client.join({
        sdkKey,
        signature,
        meetingNumber,
        password: meetingPassword,
        userName: isHost ? 'Doctor' : 'Patient',
      });

      // Meeting successfully joined — start timer
      setPhase('incall');
      if (!timerRef.current) {
        timerRef.current = setInterval(() => {
          setCallDuration((prev) => prev + 1);
        }, 1000);
      }
    } catch (err: any) {
      console.error('Zoom join error:', err);
      setSetupError(
        typeof err === 'string'
          ? err
          : err?.reason || err?.message || 'Failed to join the meeting. Please try again.'
      );
      setPhase('error');
    }
  }, [meetingNumber, meetingPassword, sdkKey, signature, isHost]);

  // ─── End Meeting ───
  const handleEndMeeting = useCallback(async () => {
    if (meetingEndedRef.current) return;
    meetingEndedRef.current = true;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Leave Zoom
    if (clientRef.current) {
      try {
        clientRef.current.leaveMeeting();
      } catch {}
    }

    // End on backend (best effort)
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
            <div style={S.spinner} />
          </div>
          <p style={{ color: '#E2E8F0', fontSize: '1.05rem', fontWeight: 600, margin: '0 0 6px' }}>
            Preparing your consultation...
          </p>
          <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>
            Setting up embedded Zoom meeting
          </p>
        </div>
      </div>
    );
  }

  // ─── ERROR ───
  if (phase === 'error') {
    return (
      <div style={S.page}>
        <div style={S.center}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>⚠️</div>
          <h2 style={{ color: '#FFF', fontSize: '1.3rem', fontWeight: 800, margin: '0 0 8px' }}>
            Setup Failed
          </h2>
          <p style={{ color: '#94A3B8', fontSize: '0.9rem', margin: '0 0 24px', maxWidth: 340, textAlign: 'center', lineHeight: 1.6 }}>
            {setupError || 'An error occurred.'}
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => navigate('/appointments')} style={S.secondaryBtn}>
              Go Back
            </button>
            <button
              onClick={() => {
                setSetupError(null);
                setPhase('loading');
                meetingEndedRef.current = false;
                window.location.reload();
              }}
              style={S.joinBtn}
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── READY (pre-join) ───
  if (phase === 'ready') {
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
              <span>Meeting opens directly inside this page</span>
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
            The meeting will open right here — no new tabs or external apps needed.
          </p>
        </div>

        {/* Hidden container for Zoom SDK initialization */}
        <div ref={zoomContainerRef} style={{ display: 'none' }} />
      </div>
    );
  }

  // ─── JOINING ───
  if (phase === 'joining') {
    return (
      <div style={S.page}>
        <div style={S.center}>
          <div style={S.spinnerWrap}>
            <div style={S.spinner} />
          </div>
          <p style={{ color: '#E2E8F0', fontSize: '1.05rem', fontWeight: 600, margin: '0 0 6px' }}>
            Connecting to Zoom...
          </p>
          <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>
            Initializing video and audio
          </p>
        </div>
        <div ref={zoomContainerRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1 }} />
      </div>
    );
  }

  // ─── IN CALL ───
  return (
    <div style={{ ...S.page, flexDirection: 'row', overflow: 'hidden' }}>
      {/* Video Container (70%) */}
      <div style={{ flex: '0 0 70%', position: 'relative', background: '#000' }}>
        <div ref={zoomContainerRef} style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
        }} />
        
        {/* Overlay: Timer */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10,
          display: 'flex', justifyContent: 'space-between', padding: '16px 24px',
          background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 100%)',
          pointerEvents: 'none',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,0,0,0.5)',
            padding: '6px 14px', borderRadius: 20, pointerEvents: 'auto', backdropFilter: 'blur(8px)',
          }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%', background: '#EF4444',
              boxShadow: '0 0 8px rgba(239,68,68,0.6)', animation: 'pulse 2s ease-in-out infinite',
            }} />
            <span style={{ color: '#FFF', fontSize: '0.85rem', fontWeight: 700, fontFamily: 'monospace', letterSpacing: '0.06em' }}>
              {formatTime(callDuration)}
            </span>
          </div>
        </div>
      </div>

      {/* Consultation Dashboard (30%) */}
      <div style={{
        flex: '0 0 30%', display: 'flex', flexDirection: 'column',
        background: '#0F172A', borderLeft: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '-4px 0 24px rgba(0,0,0,0.2)', zIndex: 2
      }}>
        {/* Header */}
        <div style={{ padding: '24px 24px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <h2 style={{ color: '#F8FAFC', fontSize: '1.2rem', fontWeight: 800, margin: '0 0 6px' }}>Consultation</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#10B981', boxShadow: '0 0 8px rgba(16,185,129,0.5)' }} />
            <span style={{ color: '#94A3B8', fontSize: '0.85rem', fontWeight: 600 }}>Live with Dr. {doctorName}</span>
          </div>
        </div>

        {/* Info Cards */}
        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: '12px 16px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ color: '#64748B', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>Reason for Visit</div>
            <div style={{ color: '#E2E8F0', fontSize: '0.9rem', fontWeight: 600 }}>{reason}</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: '12px 16px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ color: '#64748B', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>Consultation Fee</div>
            <div style={{ color: '#10B981', fontSize: '1rem', fontWeight: 700 }}>₹{fee}</div>
          </div>
        </div>

        {/* Private Notes (AI Scribe Placeholder) */}
        <div style={{ flex: 1, padding: '0 24px 20px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ color: '#E2E8F0', fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>Private Notes</h3>
            <span style={{ background: 'rgba(59,130,246,0.15)', color: '#60A5FA', fontSize: '0.65rem', fontWeight: 800, padding: '2px 8px', borderRadius: 8 }}>AI READY</span>
          </div>
          <textarea
            value={notesText}
            onChange={(e) => setNotesText(e.target.value)}
            placeholder="Type your notes here during the consultation...&#10;&#10;Our AI will automatically summarize them at the end."
            style={{
              flex: 1, width: '100%', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12, padding: 16, color: '#E2E8F0', fontSize: '0.9rem', resize: 'none', outline: 'none',
              fontFamily: 'inherit', lineHeight: 1.5, boxSizing: 'border-box'
            }}
          />
        </div>

        {/* End Button Area */}
        <div style={{ padding: '20px 24px 32px', background: 'rgba(0,0,0,0.2)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <button onClick={confirmEndCall} style={{ ...S.endBtn, width: '100%' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08c-.18-.17-.29-.42-.29-.7 0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.71l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28-.79-.74-1.69-1.36-2.67-1.85-.33-.16-.56-.5-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z" />
            </svg>
            End Consultation
          </button>
        </div>
      </div>

      {/* Pulse animation */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}

// ─── Styles ───
const S: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    position: 'relative',
    overflow: 'hidden',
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
    textAlign: 'left' as const,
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

  // Secondary button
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
  },

  // End button
  endBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    background: '#EF4444',
    color: '#FFF',
    padding: '14px 32px',
    borderRadius: 16,
    border: 'none',
    fontSize: '0.95rem',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 24px rgba(239,68,68,0.4)',
    backdropFilter: 'blur(8px)',
    transition: 'transform 0.15s',
  },

  // Spinner
  spinnerWrap: {
    marginBottom: 20,
  },
  spinner: {
    width: 48,
    height: 48,
    border: '4px solid #334155',
    borderTop: '4px solid #2D8CFF',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
};
