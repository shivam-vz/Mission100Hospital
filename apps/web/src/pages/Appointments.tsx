import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
export default function Appointments() {
  const [activeTab, setActiveTab] = useState('Upcoming');
  const navigate = useNavigate();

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

        {/* Title */}
        <h1 style={{
          fontSize: '1.6rem', fontWeight: 900, color: '#111827', margin: 0,
          letterSpacing: '-0.01em', textTransform: 'uppercase'
        }}>
          MY APPOINTMENTS
        </h1>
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

        {/* Card 1: Dr. Souvik Mahapatra — Featured Doctor */}
        <div style={{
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
              background: '#334155',
              overflow: 'hidden', flexShrink: 0,
              border: '3px solid rgba(255,255,255,0.15)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
            }}>
              <img src="/souvik.jpeg" alt="Dr. Souvik Mahapatra" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em' }}>Dr. Souvik Mahapatra</span>
                <span style={{
                  background: 'rgba(59,130,246,0.2)', color: '#60A5FA',
                  padding: '2px 8px', borderRadius: 6,
                  fontSize: '0.65rem', fontWeight: 700,
                  border: '1px solid rgba(59,130,246,0.3)'
                }}>MBBS</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#94A3B8', fontWeight: 600, marginBottom: 6 }}>General Physician</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#22C55E' }}>Mission100 Verified</span>
                <span style={{
                  background: 'rgba(250,204,21,0.15)', color: '#FACC15',
                  padding: '2px 8px', borderRadius: 6,
                  fontSize: '0.7rem', fontWeight: 700, marginLeft: 8
                }}>⭐ 4.9</span>
              </div>
            </div>
          </div>

          {/* Card body */}
          <div style={{ padding: '14px 18px' }}>
            {/* Appointment date */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 10, color: '#6B7280' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Nov 15, 11:00 AM</span>
              <span style={{ fontSize: '0.75rem', color: '#111827', fontWeight: 700, marginLeft: 12 }}>Appt ID: M100-SM15</span>
            </div>

            {/* Clinical focus tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {['Comprehensive Medical Care', 'Patient Management', 'Preventive Healthcare'].map(tag => (
                <span key={tag} style={{
                  background: '#F0FDF4', color: '#166534',
                  padding: '4px 10px', borderRadius: 12,
                  fontSize: '0.7rem', fontWeight: 600,
                  border: '1px solid #BBF7D0'
                }}>{tag}</span>
              ))}
            </div>

            {/* Type of Visit */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#3B82F6">
                <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
              </svg>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#111827' }}>Video Consultation</span>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <button onClick={() => navigate(`/video-call?appointmentId=M100-SM15&doctorId=souvik&patientId=patient1&doctorName=${encodeURIComponent('Dr. Souvik Mahapatra')}`)} style={{
                background: '#22C55E', color: '#FFFFFF',
                border: 'none', borderRadius: 8,
                padding: '8px 16px', fontSize: '0.8rem', fontWeight: 700,
                display: 'flex', alignItems: 'center', gap: 6,
                cursor: 'pointer'
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
                </svg>
                Join Call
              </button>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span onClick={() => navigate('/doctors')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#3B82F6', cursor: 'pointer' }}>View Details</span>
                <span onClick={() => navigate('/appointments')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#EF4444', cursor: 'pointer' }}>Reschedule/Cancel</span>
                <span onClick={(e) => { e.stopPropagation(); handleShareDoctor('Dr. Souvik Mahapatra'); }} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#8B5CF6', cursor: 'pointer' }} title="Share profile">🔗 Share</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Ayushi Gangwar — Featured Dietitian */}
        <div style={{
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
              background: '#334155',
              overflow: 'hidden', flexShrink: 0,
              border: '3px solid rgba(255,255,255,0.15)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
            }}>
              <img src="/ayushi.jpeg" alt="Ayushi Gangwar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em' }}>Ayushi Gangwar</span>
                <span style={{
                  background: 'rgba(59,130,246,0.2)', color: '#60A5FA',
                  padding: '2px 8px', borderRadius: 6,
                  fontSize: '0.65rem', fontWeight: 700,
                  border: '1px solid rgba(59,130,246,0.3)'
                }}>M.Sc (F&N)</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#94A3B8', fontWeight: 600, marginBottom: 6 }}>Dietitian</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#22C55E' }}>Mission100 Verified</span>
                <span style={{
                  background: 'rgba(250,204,21,0.15)', color: '#FACC15',
                  padding: '2px 8px', borderRadius: 6,
                  fontSize: '0.7rem', fontWeight: 700, marginLeft: 8
                }}>⭐ 4.8</span>
              </div>
            </div>
          </div>

          {/* Card body */}
          <div style={{ padding: '14px 18px' }}>
            {/* Appointment date */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 10, color: '#6B7280' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Nov 20, 10:00 AM</span>
              <span style={{ fontSize: '0.75rem', color: '#111827', fontWeight: 700, marginLeft: 12 }}>Appt ID: M100-AG20</span>
            </div>

            {/* Clinical focus tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {['Diabetes Management', 'Hypertension', 'Weight Management', 'Gluten-Free Diets'].map(tag => (
                <span key={tag} style={{
                  background: '#F0FDF4', color: '#166534',
                  padding: '4px 10px', borderRadius: 12,
                  fontSize: '0.7rem', fontWeight: 600,
                  border: '1px solid #BBF7D0'
                }}>{tag}</span>
              ))}
            </div>

            {/* Type of Visit */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#22C55E">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#111827' }}>In-Person Nutrition Consult</span>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <button onClick={() => navigate('/diet')} style={{
                background: '#22C55E', color: '#FFFFFF',
                border: 'none', borderRadius: 8,
                padding: '8px 16px', fontSize: '0.8rem', fontWeight: 700,
                display: 'flex', alignItems: 'center', gap: 6,
                cursor: 'pointer'
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
                </svg>
                View Diet Plan
              </button>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span onClick={() => navigate('/doctors')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#3B82F6', cursor: 'pointer' }}>View Details</span>
                <span onClick={() => navigate('/appointments')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#EF4444', cursor: 'pointer' }}>Reschedule/Cancel</span>
                <span onClick={(e) => { e.stopPropagation(); handleShareDoctor('Ayushi Gangwar'); }} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#8B5CF6', cursor: 'pointer' }} title="Share profile">🔗 Share</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Shikha Sharma — Clinical Nutritionist */}
        <div style={{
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
              background: '#334155',
              overflow: 'hidden', flexShrink: 0,
              border: '3px solid rgba(255,255,255,0.15)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
            }}>
              <img src="/shikha-sharma.jpeg" alt="Shikha Sharma" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em' }}>Shikha Sharma</span>
                <span style={{
                  background: 'rgba(59,130,246,0.2)', color: '#60A5FA',
                  padding: '2px 8px', borderRadius: 6,
                  fontSize: '0.65rem', fontWeight: 700,
                  border: '1px solid rgba(59,130,246,0.3)'
                }}>MSc Nutrition</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#94A3B8', fontWeight: 600, marginBottom: 6 }}>Clinical Nutritionist</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#22C55E' }}>Mission100 Verified</span>
                <span style={{
                  background: 'rgba(250,204,21,0.15)', color: '#FACC15',
                  padding: '2px 8px', borderRadius: 6,
                  fontSize: '0.7rem', fontWeight: 700, marginLeft: 8
                }}>⭐ 4.7</span>
              </div>
            </div>
          </div>

          {/* Card body */}
          <div style={{ padding: '14px 18px' }}>
            {/* Appointment date */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 10, color: '#6B7280' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Nov 25, 03:00 PM</span>
              <span style={{ fontSize: '0.75rem', color: '#111827', fontWeight: 700, marginLeft: 12 }}>Appt ID: M100-SS25</span>
            </div>

            {/* Clinical focus tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {['Clinical Nutrition', 'Vegetarian & Non-Vegetarian Diets', 'Medical Nutritional Therapy'].map(tag => (
                <span key={tag} style={{
                  background: '#F0FDF4', color: '#166534',
                  padding: '4px 10px', borderRadius: 12,
                  fontSize: '0.7rem', fontWeight: 600,
                  border: '1px solid #BBF7D0'
                }}>{tag}</span>
              ))}
            </div>

            {/* Type of Visit */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#22C55E">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#111827' }}>In-Person Nutrition Consult</span>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <button onClick={() => navigate('/diet')} style={{
                background: '#22C55E', color: '#FFFFFF',
                border: 'none', borderRadius: 8,
                padding: '8px 16px', fontSize: '0.8rem', fontWeight: 700,
                display: 'flex', alignItems: 'center', gap: 6,
                cursor: 'pointer'
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
                </svg>
                View Diet Plan
              </button>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span onClick={() => navigate('/doctors')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#3B82F6', cursor: 'pointer' }}>View Details</span>
                <span onClick={() => navigate('/appointments')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#EF4444', cursor: 'pointer' }}>Reschedule/Cancel</span>
                <span onClick={(e) => { e.stopPropagation(); handleShareDoctor('Shikha Sharma'); }} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#8B5CF6', cursor: 'pointer' }} title="Share profile">🔗 Share</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card 4: Dr. Ujjwal Kumar — General Physician (BHMS) */}
      <div style={{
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
            background: '#334155',
            overflow: 'hidden', flexShrink: 0,
            border: '3px solid rgba(255,255,255,0.15)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
          }}>
            <img src="/ujjawal2.jpeg" alt="Dr. Ujjwal Kumar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
              <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em' }}>Dr. Ujjwal Kumar</span>
              <span style={{
                background: 'rgba(59,130,246,0.2)', color: '#60A5FA',
                padding: '2px 8px', borderRadius: 6,
                fontSize: '0.65rem', fontWeight: 700,
                border: '1px solid rgba(59,130,246,0.3)'
              }}>BHMS</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: '#94A3B8', fontWeight: 600, marginBottom: 6 }}>General Physician</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#22C55E' }}>Mission100 Verified</span>
              <span style={{
                background: 'rgba(250,204,21,0.15)', color: '#FACC15',
                padding: '2px 8px', borderRadius: 6,
                fontSize: '0.7rem', fontWeight: 700, marginLeft: 8
              }}>⭐ 4.8</span>
            </div>
          </div>
        </div>

        {/* Card body */}
        <div style={{ padding: '14px 18px' }}>
          {/* Appointment date */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 10, color: '#6B7280' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Nov 26, 11:00 AM</span>
            <span style={{ fontSize: '0.75rem', color: '#111827', fontWeight: 700, marginLeft: 12 }}>Appt ID: M100-UK26</span>
          </div>

          {/* Clinical focus tags */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
            {['Holistic Healthcare', 'Homeopathic Treatment', 'Patient Management', 'Emergency Handling'].map(tag => (
              <span key={tag} style={{
                background: '#F0FDF4', color: '#166534',
                padding: '4px 10px', borderRadius: 12,
                fontSize: '0.7rem', fontWeight: 600,
                border: '1px solid #BBF7D0'
              }}>{tag}</span>
            ))}
          </div>

          {/* Type of Visit */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#22C55E">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
            </svg>
            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#111827' }}>In-Person General Consult</span>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button onClick={() => navigate('/doctors')} style={{
              background: '#22C55E', color: '#FFFFFF',
              border: 'none', borderRadius: 8,
              padding: '8px 16px', fontSize: '0.8rem', fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: 6,
              cursor: 'pointer'
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
              Book Appointment
            </button>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span onClick={() => navigate('/doctors')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#3B82F6', cursor: 'pointer' }}>View Details</span>
              <span onClick={() => navigate('/appointments')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#EF4444', cursor: 'pointer' }}>Reschedule/Cancel</span>
              <span onClick={(e) => { e.stopPropagation(); handleShareDoctor('Dr. Ujjwal Kumar'); }} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#8B5CF6', cursor: 'pointer' }} title="Share profile">🔗 Share</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card 5: Ms. Laxmi Singh — Yoga Instructor (PG Diploma) */}
      <div style={{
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
            background: '#334155',
            overflow: 'hidden', flexShrink: 0,
            border: '3px solid rgba(255,255,255,0.15)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
          }}>
            <img src="/laxmi-singh2.jpeg" alt="Ms. Laxmi Singh" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
              <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em' }}>Ms. Laxmi Singh</span>
              <span style={{
                background: 'rgba(59,130,246,0.2)', color: '#60A5FA',
                padding: '2px 8px', borderRadius: 6,
                fontSize: '0.65rem', fontWeight: 700,
                border: '1px solid rgba(59,130,246,0.3)'
              }}>PG Diploma</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: '#94A3B8', fontWeight: 600, marginBottom: 6 }}>Yoga Instructor</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#22C55E' }}>Mission100 Verified</span>
              <span style={{
                background: 'rgba(250,204,21,0.15)', color: '#FACC15',
                padding: '2px 8px', borderRadius: 6,
                fontSize: '0.7rem', fontWeight: 700, marginLeft: 8
              }}>⭐ 4.9</span>
            </div>
          </div>
        </div>

        {/* Card body */}
        <div style={{ padding: '14px 18px' }}>
          {/* Appointment date */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 10, color: '#6B7280' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Nov 27, 07:00 AM</span>
            <span style={{ fontSize: '0.75rem', color: '#111827', fontWeight: 700, marginLeft: 12 }}>Appt ID: M100-LS27</span>
          </div>

          {/* Clinical focus tags */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
            {['Yoga Teaching', 'Yoga Evaluation', 'Stress Management', 'Holistic Wellness', 'Lifestyle Improvement'].map(tag => (
              <span key={tag} style={{
                background: '#F0FDF4', color: '#166534',
                padding: '4px 10px', borderRadius: 12,
                fontSize: '0.7rem', fontWeight: 600,
                border: '1px solid #BBF7D0'
              }}>{tag}</span>
            ))}
          </div>

          {/* Type of Visit */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#22C55E">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
            </svg>
            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#111827' }}>In-Person Yoga Session</span>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button onClick={() => navigate('/fitness')} style={{
              background: '#22C55E', color: '#FFFFFF',
              border: 'none', borderRadius: 8,
              padding: '8px 16px', fontSize: '0.8rem', fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: 6,
              cursor: 'pointer'
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
              View Yoga Plan
            </button>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span onClick={() => navigate('/doctors')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#3B82F6', cursor: 'pointer' }}>View Details</span>
              <span onClick={() => navigate('/appointments')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#EF4444', cursor: 'pointer' }}>Reschedule/Cancel</span>
              <span onClick={(e) => { e.stopPropagation(); handleShareDoctor('Ms. Laxmi Singh'); }} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#8B5CF6', cursor: 'pointer' }} title="Share profile">🔗 Share</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card 6: Priyanka Bhagat — Nutritionist & Weight Loss Expert */}
      <div style={{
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
            background: '#334155',
            overflow: 'hidden', flexShrink: 0,
            border: '3px solid rgba(255,255,255,0.15)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
          }}>
            <img src="/priyanka-bhagat.jpeg" alt="Priyanka Bhagat" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
              <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em' }}>Priyanka Bhagat</span>
              <span style={{
                background: 'rgba(59,130,246,0.2)', color: '#60A5FA',
                padding: '2px 8px', borderRadius: 6,
                fontSize: '0.65rem', fontWeight: 700,
                border: '1px solid rgba(59,130,246,0.3)'
              }}>Cert. Nutritionist</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: '#94A3B8', fontWeight: 600, marginBottom: 6 }}>Nutritionist & Weight Loss Expert</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#22C55E' }}>Mission100 Verified</span>
              <span style={{
                background: 'rgba(250,204,21,0.15)', color: '#FACC15',
                padding: '2px 8px', borderRadius: 6,
                fontSize: '0.7rem', fontWeight: 700, marginLeft: 8
              }}>⭐ 4.8</span>
            </div>
          </div>
        </div>

        {/* Card body */}
        <div style={{ padding: '14px 18px' }}>
          {/* Appointment date */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 10, color: '#6B7280' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Nov 28, 10:00 AM</span>
            <span style={{ fontSize: '0.75rem', color: '#111827', fontWeight: 700, marginLeft: 12 }}>Appt ID: M100-PB28</span>
          </div>

          {/* Clinical focus tags */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
            {['Weight Loss Management', 'Nutrition Counseling', 'Lifestyle Modification', 'Gut Health'].map(tag => (
              <span key={tag} style={{
                background: '#F0FDF4', color: '#166534',
                padding: '4px 10px', borderRadius: 12,
                fontSize: '0.7rem', fontWeight: 600,
                border: '1px solid #BBF7D0'
              }}>{tag}</span>
            ))}
          </div>

          {/* Type of Visit */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#22C55E">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
            </svg>
            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#111827' }}>In-Person Weight Loss Consult</span>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button onClick={() => navigate('/diet')} style={{
              background: '#22C55E', color: '#FFFFFF',
              border: 'none', borderRadius: 8,
              padding: '8px 16px', fontSize: '0.8rem', fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: 6,
              cursor: 'pointer'
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
              View Diet Plan
            </button>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span onClick={() => navigate('/doctors')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#3B82F6', cursor: 'pointer' }}>View Details</span>
              <span onClick={() => navigate('/appointments')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#EF4444', cursor: 'pointer' }}>Reschedule/Cancel</span>
              <span onClick={(e) => { e.stopPropagation(); handleShareDoctor('Priyanka Bhagat'); }} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#8B5CF6', cursor: 'pointer' }} title="Share profile">🔗 Share</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card 7: Mr. Aswin — Gym Trainer (Anytime Fitness) */}
      <div style={{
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
            background: '#334155',
            overflow: 'hidden', flexShrink: 0,
            border: '3px solid rgba(255,255,255,0.15)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
          }}>
            <img src="/aswiin.jpeg" alt="Mr. Aswin" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
              <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em' }}>Mr. Aswin</span>
              <span style={{
                background: 'rgba(59,130,246,0.2)', color: '#60A5FA',
                padding: '2px 8px', borderRadius: 6,
                fontSize: '0.65rem', fontWeight: 700,
                border: '1px solid rgba(59,130,246,0.3)'
              }}>Anytime Fitness</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: '#94A3B8', fontWeight: 600, marginBottom: 6 }}>Gym Trainer</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#22C55E' }}>Mission100 Verified</span>
              <span style={{
                background: 'rgba(250,204,21,0.15)', color: '#FACC15',
                padding: '2px 8px', borderRadius: 6,
                fontSize: '0.7rem', fontWeight: 700, marginLeft: 8
              }}>⭐ 4.7</span>
            </div>
          </div>
        </div>

        {/* Card body */}
        <div style={{ padding: '14px 18px' }}>
          {/* Appointment date */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 10, color: '#6B7280' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Nov 29, 06:00 AM</span>
            <span style={{ fontSize: '0.75rem', color: '#111827', fontWeight: 700, marginLeft: 12 }}>Appt ID: M100-AS29</span>
          </div>

          {/* Clinical focus tags */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
            {['Strength Training', 'Body Conditioning', 'Weight Management', 'Gym Coaching'].map(tag => (
              <span key={tag} style={{
                background: '#F0FDF4', color: '#166534',
                padding: '4px 10px', borderRadius: 12,
                fontSize: '0.7rem', fontWeight: 600,
                border: '1px solid #BBF7D0'
              }}>{tag}</span>
            ))}
          </div>

          {/* Type of Visit */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#22C55E">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
            </svg>
            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#111827' }}>In-Person Gym Training Session</span>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button onClick={() => navigate('/fitness')} style={{
              background: '#22C55E', color: '#FFFFFF',
              border: 'none', borderRadius: 8,
              padding: '8px 16px', fontSize: '0.8rem', fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: 6,
              cursor: 'pointer'
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
              View Fitness Plan
            </button>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span onClick={() => navigate('/doctors')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#3B82F6', cursor: 'pointer' }}>View Details</span>
              <span onClick={() => navigate('/appointments')} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#EF4444', cursor: 'pointer' }}>Reschedule/Cancel</span>
              <span onClick={(e) => { e.stopPropagation(); handleShareDoctor('Mr. Aswin'); }} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#8B5CF6', cursor: 'pointer' }} title="Share profile">🔗 Share</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
