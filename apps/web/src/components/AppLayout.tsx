import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

const tabs = [
  {
    path: '/dashboard',
    icon: () => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    label: 'Home',
  },
  {
    path: '/appointments',
    icon: () => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
    label: 'Appointments',
  },
  {
    path: '/ai-assistant',
    icon: () => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3v6" />
        <path d="M12 15v6" />
        <path d="M3 12h6" />
        <path d="M15 12h6" />
        <path d="M5.636 5.636l4.243 4.243" />
        <path d="M14.121 14.121l4.243 4.243" />
        <path d="M18.364 5.636l-4.243 4.243" />
        <path d="M9.879 14.121l-4.243 4.243" />
      </svg>
    ),
    label: 'AI Assistant',
  },
  {
    path: '/health',
    icon: () => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
    label: 'Health Feed',
  },
];

export default function AppLayout() {
  const location = useLocation();
  const [sosModal, setSosModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<string | null>(null);

  const emergencyActions = [
    {
      id: 'ambulance',
      icon: '🚑',
      label: 'Call Ambulance',
      desc: 'Dial 108 for emergency medical services',
      color: '#DC2626',
      bg: '#FEF2F2',
      action: () => setConfirmAction('ambulance'),
    },
    {
      id: 'hospital',
      icon: '🏥',
      label: 'Find Nearest Hospital',
      desc: 'Locate hospitals near you on map',
      color: '#059669',
      bg: '#ECFDF5',
      action: () => setConfirmAction('hospital'),
    },
    {
      id: 'firstaid',
      icon: '💊',
      label: 'First Aid Guide',
      desc: 'Quick reference for emergencies',
      color: '#0891B2',
      bg: '#ECFEFF',
      action: () => setConfirmAction('firstaid'),
    },
    {
      id: 'emergency-appointment',
      icon: '🩺',
      label: 'Book Emergency Visit',
      desc: 'Request an urgent doctor appointment',
      color: '#D97706',
      bg: '#FFFBEB',
      action: () => setConfirmAction('emergency-appointment'),
    },
    {
      id: 'share-sms',
      icon: '📱',
      label: 'Send SOS SMS to Family',
      desc: 'Share your location & emergency alert via SMS',
      color: '#7C3AED',
      bg: '#F5F3FF',
      action: () => setConfirmAction('share-sms'),
    },
    {
      id: 'emergency-contact',
      icon: '📞',
      label: 'Call Emergency Contact',
      desc: 'Call your saved emergency contact',
      color: '#BE123C',
      bg: '#FFF1F2',
      action: () => setConfirmAction('emergency-contact'),
    },
  ];

  const confirmMeta: Record<string, { title: string; message: string; number: string; icon: string; showSmsPrompt: boolean }> = {
    ambulance: {
      title: 'Call Ambulance (108)',
      message: 'This will place an emergency call to 108. Are you sure you need an ambulance?',
      number: '108',
      icon: '🚑',
      showSmsPrompt: true,
    },
    hospital: {
      title: 'Find Nearest Hospital',
      message: 'Open Google Maps to find hospitals near your current location.',
      number: '',
      icon: '🏥',
      showSmsPrompt: true,
    },
    firstaid: {
      title: 'First Aid Guide',
      message: 'Open quick first aid instructions for common medical emergencies.',
      number: '',
      icon: '💊',
      showSmsPrompt: false,
    },
    'emergency-appointment': {
      title: 'Book Emergency Visit',
      message: 'Request an urgent doctor appointment. You will be redirected to book immediately.',
      number: '',
      icon: '🩺',
      showSmsPrompt: true,
    },
    'share-sms': {
      title: 'Send SOS SMS to Family',
      message: 'Send an emergency alert SMS with your live location to your family members.',
      number: '',
      icon: '📱',
      showSmsPrompt: false,
    },
    'emergency-contact': {
      title: 'Call Emergency Contact',
      message: 'Call your saved emergency contact. Make sure they are available to assist you.',
      number: '',
      icon: '📞',
      showSmsPrompt: true,
    },
  };

  const [smsPrompt, setSmsPrompt] = useState(false);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [familyPhone, setFamilyPhone] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [smsSent, setSmsSent] = useState(false);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (sosModal || confirmAction || smsPrompt) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [sosModal, confirmAction, smsPrompt]);

  // Get current location as a promise
  const getLocationLink = (): Promise<string> => {
    return new Promise((resolve) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            resolve(`https://maps.google.com/?q=${latitude},${longitude}`);
          },
          () => resolve('Location unavailable'),
          { timeout: 5000 }
        );
      } else {
        resolve('Location unavailable');
      }
    });
  };

  const executeAction = async () => {
    if (!confirmAction) return;
    const meta = confirmMeta[confirmAction];

    switch (confirmAction) {
      case 'ambulance':
        setPendingAction('ambulance');
        setConfirmAction(null);
        if (meta.showSmsPrompt) {
          setSmsPrompt(true);
        } else {
          window.location.href = 'tel:108';
        }
        break;

      case 'hospital':
        setPendingAction('hospital');
        setConfirmAction(null);
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition((pos) => {
            const { latitude, longitude } = pos.coords;
            window.open(`https://www.google.com/maps/search/hospitals+near+me/@${latitude},${longitude},15z`, '_blank');
          }, () => {
            window.open('https://www.google.com/maps/search/hospitals+near+me', '_blank');
          });
        } else {
          window.open('https://www.google.com/maps/search/hospitals+near+me', '_blank');
        }
        if (meta.showSmsPrompt) {
          setSmsPrompt(true);
        } else {
          setSosModal(false);
        }
        break;

      case 'firstaid':
        setConfirmAction(null);
        setSosModal(false);
        window.open('https://www.redcross.org/take-a-class/first-aid/first-aid-steps', '_blank');
        break;

      case 'emergency-appointment':
        setPendingAction('emergency-appointment');
        setConfirmAction(null);
        window.location.href = '/appointments';
        if (meta.showSmsPrompt) {
          setSmsPrompt(true);
        } else {
          setSosModal(false);
        }
        break;

      case 'share-sms':
        setPendingAction('share-sms');
        setConfirmAction(null);
        setSmsPrompt(true);
        break;

      case 'emergency-contact':
        setPendingAction('emergency-contact');
        setConfirmAction(null);
        if (meta.showSmsPrompt) {
          setSmsPrompt(true);
        } else {
          window.location.href = 'tel:';
        }
        break;
    }
  };

  const sendEmergencySms = async () => {
    const locationLink = await getLocationLink();
    const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    const emergencyMsg = `🚨 EMERGENCY ALERT from Mission100\n\nTime: ${now}\nLive Location: ${locationLink}\n\nI need urgent medical assistance. Please respond immediately.`;

    // Open SMS app with pre-filled message
    const phones = [familyPhone, userPhone].filter(p => p.trim());
    if (phones.length > 0) {
      const smsUrl = `sms:${phones.join(',')}?body=${encodeURIComponent(emergencyMsg)}`;
      window.location.href = smsUrl;
    } else {
      // If no phone entered, just open SMS with body
      const smsUrl = `sms:?body=${encodeURIComponent(emergencyMsg)}`;
      window.location.href = smsUrl;
    }

    setSmsSent(true);
    // Also proceed with the pending action
    setTimeout(() => {
      if (pendingAction === 'ambulance') {
        window.location.href = 'tel:108';
      } else if (pendingAction === 'emergency-contact') {
        window.location.href = 'tel:';
      }
    }, 500);
  };

  const skipSms = () => {
    setSmsPrompt(false);
    setSmsSent(false);
    setFamilyPhone('');
    setUserPhone('');
    if (pendingAction === 'ambulance') {
      window.location.href = 'tel:108';
    } else if (pendingAction === 'emergency-contact') {
      window.location.href = 'tel:';
    } else {
      setSosModal(false);
    }
    setPendingAction(null);
  };

  const closeSmsPrompt = () => {
    setSmsPrompt(false);
    setSmsSent(false);
    setFamilyPhone('');
    setUserPhone('');
    setPendingAction(null);
    setSosModal(false);
  };

  return (
    <div className="phone-frame">
      {/* ─── Screen Content ─── */}
      <div className="screen-container" style={{ height: 'calc(100% - 70px)' }}>
        <Outlet />
      </div>

      {/* ═══ Bottom Navigation Bar ═══ */}
      <nav style={{
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        height: 70,
        background: '#FFFFFF',
        borderTop: '1px solid #E2E8F0',
        padding: '0 4px',
        paddingBottom: 'env(safe-area-inset-bottom, 4px)',
        boxShadow: '0 -4px 20px rgba(0,0,0,0.04)',
        position: 'relative',
        zIndex: 10,
      }}>
        {/* Left-side tabs (first half) */}
        {tabs.slice(0, Math.ceil(tabs.length / 2)).map(tab => {
          const isActive = location.pathname === tab.path ||
            (tab.path === '/dashboard' && location.pathname === '/dashboard') ||
            (tab.path === '/health' && location.pathname.startsWith('/health'));

          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
                padding: '6px 4px',
                textDecoration: 'none',
                color: isActive ? '#16A34A' : '#6B7280',
                transition: 'all 0.2s ease',
                position: 'relative',
                minWidth: 60,
                height: '100%'
              }}
            >
              {isActive && (
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 28,
                  height: 3,
                  background: '#16A34A',
                  borderRadius: '4px 4px 0 0',
                }} />
              )}
              <span style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: isActive ? 'scale(1.05) translateY(-2px)' : 'scale(1) translateY(0)',
                transition: 'transform 0.2s ease',
              }}>
                {tab.icon()}
              </span>
              <span style={{
                fontSize: '0.6rem',
                fontWeight: isActive ? 700 : 500,
                textAlign: 'center',
                lineHeight: 1.1,
              }}>
                {tab.label}
              </span>
            </NavLink>
          );
        })}

        {/* ═══ SOS Emergency Button (Middle) ═══ */}
        <div style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: -28,
        }}>
          <button
            onClick={() => setSosModal(true)}
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              background: 'linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)',
              border: '3px solid #FFFFFF',
              color: '#FFFFFF',
              fontSize: '0.75rem',
              fontWeight: 900,
              letterSpacing: '0.05em',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(220, 38, 38, 0.45), 0 0 0 4px rgba(220, 38, 38, 0.12)',
              animation: 'pulse-sos 2s infinite',
              transition: 'transform 0.15s ease',
            }}
            onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.92)')}
            onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
            title="Emergency SOS"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 15.5c-1.25 0-2.45-.2-3.57-.57a1.02 1.02 0 0 0-1.02.24l-2.2 2.2a15.045 15.045 0 0 1-6.59-6.59l2.2-2.21a.96.96 0 0 0 .25-1A11.36 11.36 0 0 1 8.5 4c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1 0 9.39 7.61 17 17 17 .55 0 1-.45 1-1v-3.5c0-.55-.45-1-1-1zM19 12h2a9 9 0 0 0-9-9v2c3.87 0 7 3.13 7 7zm-4 0h2c0-2.76-2.24-5-5-5v2c1.66 0 3 1.34 3 3z" />
            </svg>
          </button>
          <span style={{
            position: 'absolute',
            bottom: -14,
            fontSize: '0.55rem',
            fontWeight: 800,
            color: '#DC2626',
            textAlign: 'center',
            whiteSpace: 'nowrap',
          }}>
            SOS
          </span>
        </div>

        {/* Right-side tabs (second half) */}
        {tabs.slice(Math.ceil(tabs.length / 2)).map(tab => {
          const isActive = location.pathname === tab.path ||
            (tab.path === '/dashboard' && location.pathname === '/dashboard') ||
            (tab.path === '/health' && location.pathname.startsWith('/health'));

          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
                padding: '6px 4px',
                textDecoration: 'none',
                color: isActive ? '#16A34A' : '#6B7280',
                transition: 'all 0.2s ease',
                position: 'relative',
                minWidth: 60,
                height: '100%'
              }}
            >
              {isActive && (
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 28,
                  height: 3,
                  background: '#16A34A',
                  borderRadius: '4px 4px 0 0',
                }} />
              )}
              <span style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: isActive ? 'scale(1.05) translateY(-2px)' : 'scale(1) translateY(0)',
                transition: 'transform 0.2s ease',
              }}>
                {tab.icon()}
              </span>
              <span style={{
                fontSize: '0.6rem',
                fontWeight: isActive ? 700 : 500,
                textAlign: 'center',
                lineHeight: 1.1,
              }}>
                {tab.label}
              </span>
            </NavLink>
          );
        })}
      </nav>

      {/* ════════════════════════════════════════════════════════
          SOS EMERGENCY MODAL
          ════════════════════════════════════════════════════════ */}
      {sosModal && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(4px)',
            animation: 'fadeIn 0.2s ease',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setSosModal(false); }}
        >
          <div style={{
            background: '#FFFFFF',
            borderRadius: '24px 24px 0 0',
            width: '100%',
            maxWidth: 430,
            maxHeight: '80vh',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            animation: 'slideUp 0.3s ease',
          }}>
            {/* Header */}
            <div style={{
              background: 'linear-gradient(135deg, #DC2626 0%, #991B1B 100%)',
              padding: '20px 20px 24px',
              color: 'white',
              position: 'relative',
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 8,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: '1.8rem' }}>🆘</span>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 900 }}>Emergency SOS</h2>
                    <p style={{ margin: 0, fontSize: '0.7rem', opacity: 0.85 }}>Choose the help you need</p>
                  </div>
                </div>
                <button
                  onClick={() => setSosModal(false)}
                  style={{
                    width: 32, height: 32, borderRadius: 16,
                    background: 'rgba(255,255,255,0.2)',
                    border: 'none', color: 'white',
                    fontSize: '1rem', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Emergency Grid */}
            <div style={{
              padding: '16px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 10,
              overflow: 'auto',
            }}>
              {emergencyActions.map((item) => (
                <button
                  key={item.id}
                  onClick={item.action}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                    padding: '16px 10px',
                    background: item.bg,
                    border: '2px solid transparent',
                    borderRadius: 16,
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = item.color;
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = `0 4px 12px ${item.color}22`;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'transparent';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <span style={{ fontSize: '2rem' }}>{item.icon}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#111827' }}>{item.label}</span>
                  <span style={{ fontSize: '0.6rem', color: '#6B7280', lineHeight: 1.3 }}>{item.desc}</span>
                </button>
              ))}
            </div>

            {/* Cancel */}
            <div style={{ padding: '0 16px 20px' }}>
              <button
                onClick={() => setSosModal(false)}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: '#F3F4F6',
                  border: 'none',
                  borderRadius: 14,
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: '#6B7280',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          CONFIRMATION DIALOG (before any call/action)
          ════════════════════════════════════════════════════════ */}
      {confirmAction && confirmMeta[confirmAction] && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 10000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(6px)',
            padding: '20px',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setConfirmAction(null); }}
        >
          <div style={{
            background: '#FFFFFF',
            borderRadius: 20,
            width: '100%',
            maxWidth: 360,
            overflow: 'hidden',
            animation: 'scaleIn 0.25s ease',
          }}>
            {/* Warning Header */}
            <div style={{
              background: 'linear-gradient(135deg, #DC2626 0%, #991B1B 100%)',
              padding: '24px 20px',
              textAlign: 'center',
              color: 'white',
            }}>
              <span style={{ fontSize: '3rem', display: 'block', marginBottom: 8 }}>
                {confirmMeta[confirmAction].icon}
              </span>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 900 }}>
                {confirmMeta[confirmAction].title}
              </h3>
            </div>

            {/* Message */}
            <div style={{ padding: '20px', textAlign: 'center' }}>
              <p style={{
                margin: '0 0 6px',
                fontSize: '0.85rem',
                color: '#374151',
                lineHeight: 1.5,
                fontWeight: 500,
              }}>
                {confirmMeta[confirmAction].message}
              </p>
              {confirmMeta[confirmAction].number && (
                <p style={{
                  margin: 0,
                  fontSize: '0.7rem',
                  color: '#DC2626',
                  fontWeight: 700,
                }}>
                  ⚠️ This will dial {confirmMeta[confirmAction].number} immediately
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              gap: 10,
              padding: '0 20px 20px',
            }}>
              <button
                onClick={() => setConfirmAction(null)}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#F3F4F6',
                  border: 'none',
                  borderRadius: 14,
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: '#6B7280',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={executeAction}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: confirmMeta[confirmAction].number
                    ? 'linear-gradient(135deg, #DC2626, #B91C1C)'
                    : 'linear-gradient(135deg, #059669, #047857)',
                  border: 'none',
                  borderRadius: 14,
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: 'white',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(220,38,38,0.3)',
                }}
              >
                {confirmMeta[confirmAction].number ? 'Yes, Call Now' : 'Confirm & Proceed'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          SMS LOCATION SHARING MODAL
          After an emergency action, prompt to send SMS to family
          ════════════════════════════════════════════════════════ */}
      {smsPrompt && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 10001,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(6px)',
            padding: '20px',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) closeSmsPrompt(); }}
        >
          <div style={{
            background: '#FFFFFF',
            borderRadius: 20,
            width: '100%',
            maxWidth: 380,
            overflow: 'hidden',
            animation: 'scaleIn 0.25s ease',
          }}>
            {!smsSent ? (
              <>
                {/* Header */}
                <div style={{
                  background: 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)',
                  padding: '24px 20px',
                  textAlign: 'center',
                  color: 'white',
                }}>
                  <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: 8 }}>📱</span>
                  <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 900 }}>
                    Send SOS Alert to Family
                  </h3>
                  <p style={{ margin: '6px 0 0', fontSize: '0.7rem', opacity: 0.85 }}>
                    Share your live location with family members via SMS
                  </p>
                </div>

                {/* Phone Inputs */}
                <div style={{ padding: '20px 20px 12px' }}>
                  <div style={{ marginBottom: 14 }}>
                    <label style={{
                      display: 'block',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: '#374151',
                      marginBottom: 6,
                    }}>
                      👤 Your Phone Number
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={userPhone}
                      onChange={(e) => setUserPhone(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        borderRadius: 12,
                        border: '2px solid #E5E7EB',
                        fontSize: '0.85rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'border-color 0.15s',
                      }}
                      onFocus={(e) => (e.currentTarget.style.borderColor = '#7C3AED')}
                      onBlur={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
                    />
                  </div>

                  <div style={{ marginBottom: 6 }}>
                    <label style={{
                      display: 'block',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: '#374151',
                      marginBottom: 6,
                    }}>
                      👨‍👩‍👧 Family Member's Phone
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={familyPhone}
                      onChange={(e) => setFamilyPhone(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        borderRadius: 12,
                        border: '2px solid #E5E7EB',
                        fontSize: '0.85rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'border-color 0.15s',
                      }}
                      onFocus={(e) => (e.currentTarget.style.borderColor = '#7C3AED')}
                      onBlur={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
                    />
                  </div>

                  <p style={{
                    fontSize: '0.6rem',
                    color: '#9CA3AF',
                    margin: '4px 0 0',
                    textAlign: 'center',
                  }}>
                    📍 Your live location will be included in the SMS
                  </p>
                </div>

                {/* Buttons */}
                <div style={{
                  display: 'flex',
                  gap: 10,
                  padding: '0 20px 20px',
                }}>
                  <button
                    onClick={skipSms}
                    style={{
                      flex: 1,
                      padding: '12px',
                      background: '#F3F4F6',
                      border: 'none',
                      borderRadius: 14,
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: '#6B7280',
                      cursor: 'pointer',
                    }}
                  >
                    Skip
                  </button>
                  <button
                    onClick={sendEmergencySms}
                    style={{
                      flex: 1.5,
                      padding: '12px',
                      background: 'linear-gradient(135deg, #7C3AED, #6D28D9)',
                      border: 'none',
                      borderRadius: 14,
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      color: 'white',
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(124,58,237,0.3)',
                    }}
                  >
                    📱 Send SMS Alert
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Sent Confirmation */}
                <div style={{
                  background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                  padding: '32px 20px',
                  textAlign: 'center',
                  color: 'white',
                }}>
                  <span style={{ fontSize: '3rem', display: 'block', marginBottom: 8 }}>✅</span>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900 }}>
                    SMS Alert Sent!
                  </h3>
                  <p style={{ margin: '8px 0 0', fontSize: '0.75rem', opacity: 0.9 }}>
                    Your family has been notified with your live location. Help is on the way.
                  </p>
                </div>
                <div style={{ padding: '16px 20px' }}>
                  <button
                    onClick={closeSmsPrompt}
                    style={{
                      width: '100%',
                      padding: '12px',
                      background: '#059669',
                      border: 'none',
                      borderRadius: 14,
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      color: 'white',
                      cursor: 'pointer',
                    }}
                  >
                    Done
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { transform: scale(0.9); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes pulse-sos {
          0%, 100% { box-shadow: 0 4px 16px rgba(220, 38, 38, 0.45), 0 0 0 4px rgba(220, 38, 38, 0.12); }
          50% { box-shadow: 0 4px 24px rgba(220, 38, 38, 0.65), 0 0 0 8px rgba(220, 38, 38, 0.25); }
        }
      `}</style>
    </div>
  );
}
