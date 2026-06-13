// ═══════════════════════════════════════════════════
// Mission100 — Doctors Page (Mobile App Style)
// ═══════════════════════════════════════════════════

import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useNavigate } from 'react-router-dom';

const specializations = ['All', 'Cardiology', 'Dermatology', 'Neurology', 'Orthopedics', 'Pediatrics', 'General'];

export default function Doctors() {
  const [search, setSearch] = useState('');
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
  const [date] = useState(() => new Date().toISOString().split('T')[0]); // Today's date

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
        type: 'ONLINE',
        reason: 'General Checkup'
      });
      alert('Appointment booked successfully!');
      setSelectedDoctor(null);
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
            const avatarUrl = doc.userId?.profile?.avatarUrl;
            const isImage = avatarUrl && (avatarUrl.startsWith('/') || avatarUrl.startsWith('http'));
            return (
              <div key={doc._id} className="card card-hover" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 14 }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 16,
                  background: isImage ? 'transparent' : 'var(--green-50)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.6rem', flexShrink: 0,
                  overflow: 'hidden',
                }}>
                  {isImage ? (
                    <img src={avatarUrl} alt="Doctor" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    avatarUrl || '👨‍⚕️'
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                    Dr. {doc.userId?.profile?.firstName} {doc.userId?.profile?.lastName}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                    {doc.specialization} · {doc.experience} yrs
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--yellow-500)' }}>⭐ {doc.rating}</span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-primary)' }}>₹{doc.consultationFee}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <button
                    className="btn btn-sm"
                    style={{ borderRadius: 10, padding: '8px 10px', fontSize: '0.8rem', background: 'var(--gray-100)', border: 'none', cursor: 'pointer' }}
                    onClick={async (e) => {
                      e.stopPropagation();
                      try {
                        const res = await api.generateDoctorShareTokenById(doc._id);
                        if (res.success && res.data?.shareUrl) {
                          await navigator.clipboard.writeText(res.data.shareUrl);
                          alert('Profile link copied to clipboard!');
                        }
                      } catch (err) {
                        console.error('Failed to generate share link', err);
                      }
                    }}
                    title="Share profile"
                  >
                    🔗
                  </button>
                  <button
                    className="btn btn-sm btn-primary"
                    style={{ borderRadius: 10, padding: '8px 14px', fontSize: '0.8rem' }}
                    onClick={() => handleOpenBooking(doc)}
                  >
                    Book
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Book Appointment</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Dr. {selectedDoctor.userId?.profile?.firstName} {selectedDoctor.userId?.profile?.lastName}
                </p>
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

            <button
              className="btn btn-primary btn-lg btn-full"
              disabled={!selectedSlot || bookingLoading}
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
