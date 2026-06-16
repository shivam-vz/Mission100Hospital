// ═══════════════════════════════════════════════════
// Mission100 — Doctors Page (Mobile App Style)
// ═══════════════════════════════════════════════════

import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';

const specializations = ['All', 'General Physician', 'Dietitian', 'Clinical Nutritionist', 'Yoga Instructor', 'Nutritionist & Weight Loss Expert', 'Gym Trainer'];

export default function Doctors() {
  const location = useLocation();
  const [search, setSearch] = useState(location.state?.searchQuery || '');
  const [activeSpec, setActiveSpec] = useState('All');
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Booking Modal State
  const navigate = useNavigate();
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [slots, setSlots] = useState<any[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [slotLoading, setSlotLoading] = useState(false);
  const [date] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  
  // New Booking Fields
  const [appointmentType, setAppointmentType] = useState('ONLINE');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const params: any = {};
        if (search) params.search = search;
        if (activeSpec !== 'All') params.specialization = activeSpec;

        const res = await api.searchDoctors(params);
        if (res.success) {
          setDoctors(res.data);
        }
      } catch (err) {
        console.error('Failed to fetch doctors', err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchDoctors();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, activeSpec]);

  useEffect(() => {
    if (!loading && doctors.length > 0 && location.state?.openBookingFor) {
      const doc = doctors.find(d => {
        const fullName = `Dr. ${d.userId?.profile?.firstName} ${d.userId?.profile?.lastName}`;
        const justName = `${d.userId?.profile?.firstName} ${d.userId?.profile?.lastName}`;
        return fullName.toLowerCase().includes(location.state.openBookingFor.toLowerCase()) || 
               justName.toLowerCase().includes(location.state.openBookingFor.toLowerCase());
      });
      if (doc) {
        handleOpenBooking(doc);
        // Clear state so it doesn't reopen if closed
        window.history.replaceState({}, document.title);
      }
    }
  }, [loading, doctors, location.state?.openBookingFor]);

  // Open modal and fetch slots
  const handleOpenBooking = async (doctor: any) => {
    setSelectedDoctor(doctor);
    setSelectedSlot('');
    setSlotLoading(true);
    try {
      const res = await api.getAvailableSlots(doctor._id, date);
      if (res.success || res.date) {
        // sometimes API returns slots array directly in res.slots if not wrapped
        setSlots(res.slots || res.data?.slots || []);
      }
    } catch (err) {
      console.error('Failed to load slots', err);
    } finally {
      setSlotLoading(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (!selectedSlot) return;
    setBookingLoading(true);
    try {
      await api.bookAppointment({
        doctorId: selectedDoctor._id,
        date: date,
        startTime: selectedSlot,
        type: appointmentType,
        reason: reason || 'General Checkup',
        notes: notes
      });
      alert('Appointment booked successfully!');
      setSelectedDoctor(null);
      setReason('');
      setNotes('');
      navigate('/appointments'); // redirect to appointments page
    } catch (err: any) {
      alert(err.message || 'Failed to book appointment');
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      {/* Header with Search */}
      <div style={{ background: 'var(--white)', padding: '12px 20px 16px', borderBottom: '1px solid var(--border)' }}>
        <h1 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: 12 }}>Find Doctors</h1>
        <input
          className="form-input"
          placeholder="🔍 Search doctors..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ background: 'var(--gray-50)', border: 'none', borderRadius: 12 }}
        />
        {/* Specialization pills */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginTop: 12, paddingBottom: 4 }}>
          {specializations.map(s => (
            <button
              key={s}
              onClick={() => setActiveSpec(s)}
              style={{
                padding: '6px 14px', borderRadius: 20, border: 'none',
                fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
                whiteSpace: 'nowrap', flexShrink: 0,
                background: activeSpec === s ? 'var(--color-primary)' : 'var(--gray-100)',
                color: activeSpec === s ? 'white' : 'var(--text-secondary)',
                transition: 'all 0.2s',
              }}
            >{s}</button>
          ))}
        </div>
      </div>

      {/* Doctor Cards */}
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {loading ? (
          <div className="loading-screen" style={{ marginTop: 40 }}><div className="spinner"></div></div>
        ) : doctors.length > 0 ? (
          doctors.map(doc => {
            const docName = [doc.userId?.profile?.firstName, doc.userId?.profile?.lastName].filter(Boolean).join(' ') || 'Doctor';
            let avatarUrl = doc.userId?.profile?.avatarUrl;
            if (docName.toLowerCase().includes('souvik')) avatarUrl = '/souvik.jpeg';
            const isImage = avatarUrl && (avatarUrl.startsWith('/') || avatarUrl.startsWith('http'));
            
            return (
              <div key={doc._id} style={{
                position: 'relative',
                background: '#FFFFFF',
                borderRadius: 24,
                overflow: 'hidden',
                boxShadow: '0 10px 30px rgba(0,0,0,0.06)',
                border: '1px solid #E5E7EB',
                marginBottom: 20
              }}>
                {/* Top gradient section */}
                <div style={{
                  position: 'relative',
                  background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
                  padding: '24px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  overflow: 'hidden',
                }}>
                  {/* Backdrop glowing sphere */}
                  <div style={{
                    position: 'absolute', bottom: -15, left: -15,
                    width: 60, height: 60, borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)',
                  }} />

                  {/* Doctor Photo */}
                  <div style={{
                    width: 64, height: 64, borderRadius: 18,
                    border: '2.5px solid rgba(255,255,255,0.3)',
                    overflow: 'hidden',
                    flexShrink: 0,
                    position: 'relative', zIndex: 1,
                    boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
                    background: isImage ? 'transparent' : '#334155',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.8rem'
                  }}>
                    {isImage ? (
                      <img src={avatarUrl} alt={docName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : '👨‍⚕️'}
                  </div>

                  {/* Info */}
                  <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'white', margin: 0 }}>
                        Dr. {docName}
                      </h3>
                    </div>
                    <div style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      background: 'rgba(16,185,129,0.2)',
                      padding: '2px 8px', borderRadius: 8,
                      marginBottom: 6,
                    }}>
                      <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#10B981', letterSpacing: '0.04em' }}>
                        {doc.specialization || 'General Physician'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span style={{ fontSize: '0.65rem', fontWeight: 600, color: '#6EE7B7' }}>
                        Mission100 Verified
                      </span>
                    </div>
                  </div>

                  {/* Rating Badge */}
                  <div style={{
                    position: 'relative', zIndex: 1,
                    background: 'rgba(255,255,255,0.12)',
                    backdropFilter: 'blur(8px)',
                    borderRadius: 12,
                    padding: '6px 10px',
                    textAlign: 'center',
                  }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#FBBF24' }}>⭐ {doc.rating || '4.9'}</div>
                    <div style={{ fontSize: '0.55rem', color: '#94A3B8', fontWeight: 600 }}>Rating</div>
                  </div>
                </div>

                {/* Doctor Details */}
                <div style={{ padding: '14px 16px' }}>
                  <p style={{
                    fontSize: '0.78rem', color: '#4B5563', lineHeight: 1.5, margin: '0 0 12px',
                  }}>
                    {doc.bio || `Experienced ${doc.specialization || 'doctor'} with over ${doc.experience || 5} years of clinical practice, dedicated to providing exceptional care.`}
                  </p>

                  {/* Clinical Focus Tags */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                    {[`${doc.experience || 5} Years Exp`, `Consultation Fee ₹${doc.consultationFee}`].map(tag => (
                      <span key={tag} style={{
                        padding: '4px 10px', borderRadius: 8,
                        background: '#DCFCE7', color: '#065F46',
                        fontSize: '0.68rem', fontWeight: 600,
                      }}>
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Book Appointment Button */}
                  <button onClick={() => handleOpenBooking(doc)} style={{
                    width: '100%',
                    background: 'linear-gradient(135deg, #10B981, #059669)',
                    color: 'white',
                    border: 'none',
                    borderRadius: 14,
                    padding: '13px 0',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    boxShadow: '0 4px 16px rgba(16,185,129,0.3)',
                    cursor: 'pointer',
                  }}>
                    View Details & Book
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <p>No doctors found</p>
          </div>
        )}
      </div>

      {/* Booking Modal (Native Bottom Sheet Style) */}
      {selectedDoctor && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 50 }}
            onClick={() => setSelectedDoctor(null)}
          />
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            background: 'var(--white)',
            borderTopLeftRadius: 24, borderTopRightRadius: 24,
            padding: '24px 20px', zIndex: 51,
            boxShadow: '0 -4px 24px rgba(0,0,0,0.1)',
            animation: 'slideUp 0.3s ease-out'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 50, height: 50, borderRadius: '50%', overflow: 'hidden', background: '#F1F5F9', flexShrink: 0 }}>
                  {(() => {
                    const docName = [selectedDoctor.userId?.profile?.firstName, selectedDoctor.userId?.profile?.lastName].filter(Boolean).join(' ') || 'Doctor';
                    let avatarUrl = selectedDoctor.userId?.profile?.avatarUrl;
                    if (docName.toLowerCase().includes('souvik')) avatarUrl = '/souvik.jpeg';
                    const isImage = avatarUrl && (avatarUrl.startsWith('/') || avatarUrl.startsWith('http'));
                    return isImage ? (
                      <img src={avatarUrl} alt={docName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>👨‍⚕️</div>
                    );
                  })()}
                </div>
                <div>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 4px', color: '#111827' }}>
                    Dr. {[selectedDoctor.userId?.profile?.firstName, selectedDoctor.userId?.profile?.lastName].filter(Boolean).join(' ')}
                  </h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#6B7280' }}>{selectedDoctor.specialization || 'General Physician'}</span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#F59E0B' }}>⭐ {selectedDoctor.rating || '4.9'}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedDoctor(null)}
                style={{ background: 'var(--gray-100)', border: 'none', width: 32, height: 32, borderRadius: '50%', fontWeight: 'bold' }}
              >✕</button>
            </div>

            <div style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 10 }}>Available Slots ({date})</h3>
              {slotLoading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: 20 }}><div className="spinner"></div></div>
              ) : slots.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {slots.map((slot: any, i: number) => (
                    <button
                      key={i}
                      disabled={!slot.available}
                      onClick={() => setSelectedSlot(slot.time)}
                      style={{
                        padding: '10px 0', borderRadius: 12, fontSize: '0.85rem', fontWeight: 600,
                        border: selectedSlot === slot.time ? '2px solid var(--color-primary)' : '1px solid var(--border)',
                        background: selectedSlot === slot.time ? 'var(--green-50)' : 'var(--white)',
                        color: slot.available ? 'var(--text-primary)' : 'var(--gray-300)',
                        cursor: slot.available ? 'pointer' : 'not-allowed'
                      }}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: '0.85rem', color: 'var(--red-600)', background: 'var(--red-50)', padding: 12, borderRadius: 8 }}>
                  No available slots for today.
                </p>
              )}
            </div>

            <div style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 10 }}>Appointment Details</h3>
              <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                <button
                  onClick={() => setAppointmentType('ONLINE')}
                  style={{
                    flex: 1, padding: '10px 0', borderRadius: 12, fontSize: '0.85rem', fontWeight: 600,
                    border: appointmentType === 'ONLINE' ? '2px solid var(--color-primary)' : '1px solid var(--border)',
                    background: appointmentType === 'ONLINE' ? 'var(--green-50)' : 'var(--white)',
                    color: 'var(--text-primary)', cursor: 'pointer'
                  }}
                >💻 Online</button>
                <button
                  onClick={() => setAppointmentType('OFFLINE')}
                  style={{
                    flex: 1, padding: '10px 0', borderRadius: 12, fontSize: '0.85rem', fontWeight: 600,
                    border: appointmentType === 'OFFLINE' ? '2px solid var(--color-primary)' : '1px solid var(--border)',
                    background: appointmentType === 'OFFLINE' ? 'var(--green-50)' : 'var(--white)',
                    color: 'var(--text-primary)', cursor: 'pointer'
                  }}
                >🏥 Clinic Visit</button>
              </div>
              <input
                type="text"
                placeholder="Reason for visit (e.g. Fever, Checkup)"
                value={reason}
                onChange={e => setReason(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid var(--border)', marginBottom: 12, fontSize: '0.85rem' }}
              />
              <textarea
                placeholder="Additional notes for the doctor (Optional)"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={2}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid var(--border)', fontSize: '0.85rem', resize: 'none' }}
              />
            </div>

            <button
              className="btn btn-primary btn-lg btn-full"
              disabled={!selectedSlot || bookingLoading || !reason.trim()}
              onClick={handleConfirmBooking}
              style={{ borderRadius: 16 }}
            >
              {bookingLoading ? <div className="spinner" style={{ width: 20, height: 20 }} /> : `Confirm & Pay ₹${selectedDoctor.consultationFee}`}
            </button>
          </div>
          <style>{`
            @keyframes slideUp {
              from { transform: translateY(100%); }
              to { transform: translateY(0); }
            }
          `}</style>
        </>
      )}
    </div>
  );
}
