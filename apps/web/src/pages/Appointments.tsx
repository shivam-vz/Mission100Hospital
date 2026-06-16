import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
export default function Appointments() {
  const [activeTab, setActiveTab] = useState('Upcoming');
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (activeTab === 'Upcoming') {
        params.upcoming = 'true';
      } else if (activeTab === 'Past') {
        params.status = 'COMPLETED';
      } else if (activeTab === 'Requests') {
        params.status = 'PENDING';
      }
      
      const res = await api.getAppointments(params);
      if (res.success) {
        setAppointments(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch appointments', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [activeTab]);

  const handleCancel = async (id: string) => {
    if (confirm('Are you sure you want to cancel this appointment?')) {
      try {
        const res = await api.cancelAppointment(id);
        if (res.success) {
          alert('Appointment cancelled successfully');
          fetchAppointments();
        }
      } catch (err) {
        alert('Failed to cancel appointment');
      }
    }
  };

  const handleJoinCall = async (appt: any) => {
    try {
      const docName = appt.doctorInfo?.doctorName || 'Doctor';
      const encodedName = encodeURIComponent(docName);
      navigate(`/video-call?appointmentId=${appt._id}&doctorId=${appt.doctorId}&patientId=${appt.patientId}&doctorName=${encodedName}&reason=${encodeURIComponent(appt.reason || 'General Checkup')}&fee=${appt.doctorInfo?.consultationFee || 0}`);
    } catch (err) {
      alert('Failed to join call');
    }
  };

  const handleShareDoctor = async (doctorName: string) => {
    try {
      // Strip title prefixes (Dr., Mr., Mrs., Ms., etc.) before matching,
      // since the DB stores profile names without titles.
      const nameWithoutTitle = doctorName.replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.)\s+/i, '').trim();
      const res = await api.searchDoctors({});
      if (res.success && res.data?.length > 0) {
        const doctor = res.data.find((d: any) => {
          const fullName = [d.userId?.profile?.firstName, d.userId?.profile?.lastName].filter(Boolean).join(' ');
          // Match against the canonical name without title
          return fullName.toLowerCase().includes(nameWithoutTitle.toLowerCase());
        });
        if (doctor) {
          const shareRes = await api.generateDoctorShareTokenById(doctor._id);
          if (shareRes.success && shareRes.data?.shareUrl) {
            await navigator.clipboard.writeText(shareRes.data.shareUrl);
            alert('Profile link copied to clipboard!');
          }
        } else {
          alert('Doctor not found. Please try again.');
        }
      }
    } catch (err) {
      console.error('Failed to share doctor profile', err);
    }
  };

  const tabs = ['All', 'Upcoming', 'Past', 'Requests'];

  return (
    <div className="screen" style={{
      background: '#FFFFFF', // Clean white background like the image
      minHeight: '100%',
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      padding: '0 20px 40px',
      position: 'relative',
    }}>
      {/* ═══════════════════════════════════════
          HEADER: LOGO & TITLE
          ═══════════════════════════════════════ */}
      <div style={{ paddingTop: 32, paddingBottom: 16 }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
          <div style={{
            color: '#E02424',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 10h-5V5h-4v5H5v4h5v5h4v-5h5v-4z" />
            </svg>
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 900, letterSpacing: '-0.02em', color: '#111827' }}>
            MISSION100
          </span>
        </div>

        {/* Title & Action */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h1 style={{
            fontSize: '1.6rem', fontWeight: 900, color: '#111827', margin: 0,
            letterSpacing: '-0.01em', textTransform: 'uppercase', lineHeight: 1.1
          }}>
            MY<br/>APPOINTMENTS
          </h1>
          <button 
            onClick={() => navigate('/doctors')}
            title="Book an Appointment"
            style={{
              background: '#10B981', color: '#FFFFFF',
              border: 'none', borderRadius: '50%',
              width: 44, height: 44, flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', boxShadow: '0 4px 12px rgba(16,185,129,0.3)'
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
              <line x1="12" y1="14" x2="12" y2="18" />
              <line x1="10" y1="16" x2="14" y2="16" />
            </svg>
          </button>
        </div>
      </div>

      {/* ═══════════════════════════════════════
          SEARCH BAR
          ═══════════════════════════════════════ */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <div style={{
          flex: 1,
          position: 'relative',
          display: 'flex', alignItems: 'center'
        }}>
          <div style={{ position: 'absolute', left: 16, color: '#6B7280', display: 'flex' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search doctors or specialties..."
            style={{
              width: '100%',
              padding: '12px 16px 12px 42px',
              borderRadius: 12,
              border: '1px solid #E5E7EB',
              outline: 'none',
              fontSize: '0.9rem',
              color: '#374151',
              background: '#FFFFFF'
            }}
          />
        </div>
        <button style={{
          background: '#3B82F6',
          border: 'none',
          borderRadius: 12,
          width: 46, height: 46,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', cursor: 'pointer'
        }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </button>
      </div>

      {/* ═══════════════════════════════════════
          FILTER CHIPS
          ═══════════════════════════════════════ */}
      <div style={{
        display: 'flex', gap: 8, marginBottom: 24,
        overflowX: 'auto', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch'
      }}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '8px 16px',
                borderRadius: 20,
                border: isActive ? 'none' : '1px solid #E5E7EB',
                background: isActive ? '#3B82F6' : '#F9FAFB',
                color: isActive ? '#FFFFFF' : '#374151',
                fontSize: '0.85rem',
                fontWeight: isActive ? 700 : 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* ═══════════════════════════════════════
          APPOINTMENT LIST
          ═══════════════════════════════════════ */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#6B7280' }}>
            <div className="spinner" style={{ margin: '0 auto 10px' }}></div>
            Loading appointments...
          </div>
        ) : appointments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#6B7280', background: '#F8FAFC', borderRadius: 24, border: '2px dashed #CBD5E1' }}>
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="1.5" style={{ margin: '0 auto 20px' }}>
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem', color: '#1E293B', fontWeight: 800 }}>No appointments yet</h3>
            <p style={{ margin: '0 0 24px', fontSize: '0.9rem', lineHeight: 1.5 }}>
              You don't have any {activeTab.toLowerCase()} appointments right now. 
              Book a verified doctor to get started!
            </p>
            <button onClick={() => navigate('/doctors')} style={{
              background: '#10B981', color: 'white',
              border: 'none', borderRadius: 12,
              padding: '12px 24px', fontSize: '0.95rem', fontWeight: 700,
              boxShadow: '0 4px 12px rgba(16,185,129,0.3)',
              cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Book an Appointment
            </button>
          </div>
        ) : (
          appointments.map((appt: any, idx: number) => {
            const docName = appt.doctorInfo?.doctorName || 'Doctor';
            const specialization = appt.doctorInfo?.specialization || 'General';
            const rating = appt.doctorInfo?.rating || '4.9';
            const isOnline = appt.type === 'ONLINE';
            const formattedDate = new Date(appt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            
            let avatarUrl = appt.doctorInfo?.avatarUrl;
            if (docName.toLowerCase().includes('souvik')) avatarUrl = '/souvik.jpeg';
            const isImage = avatarUrl && (avatarUrl.startsWith('/') || avatarUrl.startsWith('http'));

            return (
              <div key={appt._id || idx} style={{
                background: '#FFFFFF',
                borderRadius: 16,
                overflow: 'hidden',
                border: '1px solid #E5E7EB',
                boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
              }}>
                {/* Dark gradient banner with photo */}
                <div style={{
                  background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
                  padding: '20px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  position: 'relative'
                }}>
                  <div style={{
                    width: 72, height: 72, borderRadius: 16,
                    background: isImage ? 'transparent' : '#334155',
                    overflow: 'hidden', flexShrink: 0,
                    border: '3px solid rgba(255,255,255,0.15)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '2rem'
                  }}>
                    {isImage ? (
                      <img src={avatarUrl} alt={docName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : '👨‍⚕️'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                      <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em' }}>Dr. {docName}</span>
                      <span style={{
                        background: 'rgba(59,130,246,0.2)', color: '#60A5FA',
                        padding: '2px 8px', borderRadius: 6,
                        fontSize: '0.65rem', fontWeight: 700,
                        border: '1px solid rgba(59,130,246,0.3)'
                      }}>{isOnline ? 'ONLINE' : 'CLINIC'}</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#94A3B8', fontWeight: 600, marginBottom: 6 }}>{specialization}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#22C55E' }}>Verified</span>
                      <span style={{
                        background: 'rgba(250,204,21,0.15)', color: '#FACC15',
                        padding: '2px 8px', borderRadius: 6,
                        fontSize: '0.7rem', fontWeight: 700, marginLeft: 8
                      }}>⭐ {rating}</span>
                    </div>
                  </div>
                </div>

                {/* Card body */}
                <div style={{ padding: '14px 18px' }}>
                  {/* Appointment date and Amount */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#6B7280' }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{formattedDate}, {appt.startTime}</span>
                      <span style={{ fontSize: '0.75rem', color: '#111827', fontWeight: 700, marginLeft: 12 }}>
                        Status: {appt.status}
                      </span>
                    </div>
                    {appt.doctorInfo?.consultationFee && (
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#10B981' }}>
                        ₹{appt.doctorInfo.consultationFee}
                      </div>
                    )}
                  </div>

                  {/* Reason & Notes tags */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                    <span style={{
                      background: '#F0FDF4', color: '#166534',
                      padding: '4px 10px', borderRadius: 8, fontSize: '0.68rem', fontWeight: 600
                    }}>
                      Reason: {appt.reason || 'Consultation'}
                    </span>
                    {appt.notes && (
                      <span style={{
                        background: '#FFFBEB', color: '#B45309',
                        padding: '4px 10px', borderRadius: 8, fontSize: '0.68rem', fontWeight: 600
                      }}>
                        Notes: {appt.notes}
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                    {isOnline ? (
                      <button onClick={() => handleJoinCall(appt)} style={{
                        background: '#22C55E', color: '#FFFFFF',
                        border: 'none', borderRadius: 8,
                        padding: '8px 12px', fontSize: '0.8rem', fontWeight: 700,
                        display: 'flex', alignItems: 'center', gap: 6,
                        cursor: 'pointer', whiteSpace: 'nowrap'
                      }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polygon points="23 7 16 12 23 17 23 7"></polygon>
                          <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
                        </svg>
                        Join Call
                      </button>
                    ) : (
                      <button onClick={() => window.open('https://maps.google.com/?q=Clinic')} style={{
                        background: '#22C55E', color: '#FFFFFF',
                        border: 'none', borderRadius: 8,
                        padding: '8px 12px', fontSize: '0.8rem', fontWeight: 700,
                        display: 'flex', alignItems: 'center', gap: 6,
                        cursor: 'pointer', whiteSpace: 'nowrap'
                      }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                          <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                        Get Directions
                      </button>
                    )}
                    
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span onClick={() => alert(appt.notes || 'No additional notes.')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#3B82F6', cursor: 'pointer', whiteSpace: 'nowrap' }}>View Details</span>
                      <span onClick={() => handleCancel(appt._id)} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#EF4444', cursor: 'pointer', whiteSpace: 'nowrap' }}>Cancel</span>
                      <span onClick={(e) => { e.stopPropagation(); handleShareDoctor(docName); }} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#8B5CF6', cursor: 'pointer', whiteSpace: 'nowrap' }} title="Share profile">🔗 Share</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
