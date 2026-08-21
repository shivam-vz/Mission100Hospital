import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [locationName, setLocationName] = useState('New York, USA');
  const [isLocating, setIsLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [latestPrescription, setLatestPrescription] = useState<any>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate('/doctors', { state: { searchQuery: searchQuery.trim() } });
    } else {
      navigate('/doctors');
    }
  };

  const fetchLocation = () => {
    if ('geolocation' in navigator) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const data = await response.json();
            
            const city = data.address?.city || data.address?.town || data.address?.village || data.address?.county || 'Unknown Location';
            const country = data.address?.country || '';
            const state = data.address?.state || '';
            const pincode = data.address?.postcode || '';
            const fullAddress = data.display_name || '';
            
            let displayLoc = 'Location not found';
            if (city && country) {
              displayLoc = `${city}, ${country}`;
            } else if (city) {
              displayLoc = city;
            }
            setLocationName(displayLoc);

            if (user && displayLoc !== 'Location not found') {
              try {
                await api.updateProfile({
                  city: city !== 'Unknown Location' ? city : undefined,
                  state: state || country,
                  address: fullAddress,
                  pincode: pincode
                });
                if (refreshUser) await refreshUser();
              } catch (err) {
                console.error("Failed to save location to profile", err);
              }
            }
          } catch (error) {
            console.error("Error fetching location details:", error);
            setLocationName('Location Error');
          } finally {
            setIsLocating(false);
          }
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLocationName('Location access denied');
          setIsLocating(false);
        }
      );
    } else {
      setLocationName('Geolocation unsupported');
    }
  };

  useEffect(() => {
    fetchLocation();
  }, []);

  const heroSlides = [
    { image: '/heart_checkup_banner.png', title: '', subtitle: '', isCustomImage: true },
    { image: '/hero-slide-1.png?v=2', title: 'WORLD-CLASS FACILITIES', subtitle: 'Experience the pinnacle of modern healthcare.' },
    { image: '/hero-slide-2.png?v=2', title: 'ADVANCED TECHNOLOGY', subtitle: 'State-of-the-art diagnostics and treatment.' },
    { image: '/hero-slide-3.png?v=2', title: 'TOP SPECIALISTS', subtitle: 'Consult with globally recognized medical experts.' }
  ];

  useEffect(() => {
    if (user?.profile?.firstName) {
      setDisplayName(user.profile.firstName.trim().split(' ')[0]);
    } else if (user?.email) {
      setDisplayName(user.email.split('@')[0]);
    } else {
      setDisplayName('Guest');
    }
  }, [user]);

  useEffect(() => {
    const fetchLatestPrescription = async () => {
      try {
        const res = await api.getPrescriptions();
        if (res.success && res.data && res.data.length > 0) {
          setLatestPrescription(res.data[0]);
        }
      } catch (err) {
        console.error('Failed to fetch prescription', err);
      }
    };
    fetchLatestPrescription();
  }, []);

  // Auto-play slider
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <div className="screen" style={{
      background: '#F8FAFC',
      minHeight: '100%',
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      paddingBottom: 100, // Bottom nav spacing
      position: 'relative'
    }}>

      {/* ═══════════════════════════════════════
          LOCATION SELECTOR & HEADER AREA
          ═══════════════════════════════════════ */}
      <div style={{ padding: '12px 12px 8px', display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Location Selector */}
        <div 
          style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
          onClick={fetchLocation}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.7rem', color: '#6B7280', fontWeight: 600 }}>Current Location</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontSize: '0.9rem', color: '#111827', fontWeight: 800 }}>
                {isLocating ? 'Locating...' : locationName}
              </span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>
          </div>
        </div>

        {/* Profile & Emergency Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Avatar */}
            <div style={{ width: 44, height: 44, borderRadius: 22, overflow: 'hidden' }}>
              <img src="/user-avatar.png" alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div>
              {/* Greeting */}
              <h1 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#111827', margin: '0 0 4px', letterSpacing: '-0.02em' }}>
                Hi, {displayName}
              </h1>
              {/* Badge */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', 
                color: '#FFFFFF',
                padding: '3px 10px', borderRadius: 16, fontSize: '0.65rem', fontWeight: 800,
                boxShadow: '0 2px 8px rgba(16,185,129,0.3)'
              }}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
                Wellness Plus
              </div>
            </div>
          </div>

          {/* Profile Button */}
          <Link to="/profile" style={{
            background: '#EFF6FF', color: '#2563EB', border: 'none', borderRadius: 20,
            padding: '8px 16px', fontSize: '0.8rem', fontWeight: 700,
            display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
            textDecoration: 'none'
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            Profile
          </Link>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} style={{
          background: '#FFFFFF',
          borderRadius: 16,
          padding: '12px 16px',
          display: 'flex', alignItems: 'center', gap: 12,
          boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
          border: '1px solid #E5E7EB'
        }}>
          <svg onClick={handleSearch} style={{ cursor: 'pointer' }} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            placeholder="Search doctors, clinics, specialties..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              flex: 1, border: 'none', outline: 'none', fontSize: '0.9rem',
              color: '#111827', background: 'transparent'
            }}
          />
        </form>
      </div>

      {/* ═══════════════════════════════════════
          HERO BANNER SLIDER
          ═══════════════════════════════════════ */}
      <div style={{ padding: '0 12px', marginBottom: 16 }}>
        <div style={{
          position: 'relative',
          width: '100%',
          height: 180,
          borderRadius: 24,
          overflow: 'hidden',
          boxShadow: '0 4px 15px rgba(0,0,0,0.05)'
        }}>
          {heroSlides.map((slide, index) => (
            <div
              key={index}
              style={{
                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                opacity: currentSlide === index ? 1 : 0,
                transition: 'opacity 0.8s ease-in-out',
                cursor: slide.isCustomImage ? 'pointer' : 'default'
              }}
              onClick={() => {
                if (slide.isCustomImage) {
                  alert('🚨 Complete Heart Checkup at Home\n\nCall for Appointment: +91 9220620209\nwww.mission100hospital.com');
                }
              }}
            >
              <img src={slide.image} alt="Hero Slide" style={{ width: '100%', height: '100%', objectFit: 'fill' }} />
              {!slide.isCustomImage && (
                <>
                  <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'linear-gradient(to right, rgba(15,23,42,0.85) 0%, rgba(15,23,42,0.4) 70%, transparent 100%)'
                  }}></div>
                  <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '75%' }}>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 900, color: '#FFFFFF', margin: '0 0 8px', lineHeight: 1.2 }}>
                      {slide.title}
                    </h2>
                    <p style={{ fontSize: '0.8rem', color: '#E2E8F0', margin: 0, lineHeight: 1.4, fontWeight: 500 }}>
                      {slide.subtitle}
                    </p>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Carousel Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 12 }}>
          {heroSlides.map((_, index) => (
            <div
              key={index}
              onClick={() => setCurrentSlide(index)}
              style={{
                width: currentSlide === index ? 16 : 6,
                height: 6,
                borderRadius: 3,
                background: currentSlide === index ? '#2563EB' : '#D1D5DB',
                transition: 'all 0.3s ease',
                cursor: 'pointer'
              }}
            ></div>
          ))}
        </div>
      </div>

      {/* ═══════════════════════════════════════
          QUICK ACTION GRID
          ═══════════════════════════════════════ */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 10,
        padding: '0 12px',
        marginBottom: 16
      }}>
        {[
          { label: 'My\nAppointments', icon: <><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></>, color: '#059669', bg: '#D1FAE5', path: '/appointments' },
          { label: 'Online\nConsultation', icon: <><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></>, color: '#059669', bg: '#D1FAE5', path: '/doctors' },
          { label: 'Find\nDoctors', icon: <><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3A2 2 0 0 1 12 4v5a5 5 0 0 1-10 0V4a2 2 0 0 1 2.8-1.7z" /><path d="M8 15v5h8v-5" /><circle cx="16" cy="15" r="3" /></>, color: '#059669', bg: '#D1FAE5', path: '/doctors' },
          { label: 'View\nPrescriptions', icon: <><path d="M10.5 20.5l-6-6a4.5 4.5 0 0 1 6.5-6.5l6 6a4.5 4.5 0 0 1-6.5 6.5z" /><line x1="15.4" y1="8.6" x2="8.6" y2="15.4" /></>, color: '#059669', bg: '#D1FAE5', path: '/prescriptions' },
          { label: 'Health\nReports', icon: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></>, color: '#059669', bg: '#D1FAE5', path: '/records' },
          { label: 'Ask\nMedical AI', icon: <><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path><path d="M12 7v6"></path><path d="M12 17h.01"></path></>, color: '#059669', bg: '#D1FAE5', path: '/ai-assistant' },
          { label: 'Buy\nMedicine', icon: <><path d="M10 20v-6h4v6" /><path d="M14 14V8h-4v6" /><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M7 10h10" /><path d="M12 7v6" /></>, color: '#059669', bg: '#D1FAE5', path: '#' },
          { label: 'Blood\nBank', icon: <><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" /></>, color: '#059669', bg: '#D1FAE5', path: '#' }
        ].map((item, idx) => (
          <Link key={idx} to={item.path} style={{
            background: '#FFFFFF',
            borderRadius: 16,
            padding: '16px 8px',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12,
            border: '1px solid rgba(16, 185, 129, 0.2)', // Very subtle emerald border
            boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
            cursor: 'pointer',
            textDecoration: 'none'
          }}>
            <div style={{ width: 36, height: 36, borderRadius: 18, background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.color }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                {item.icon}
              </svg>
            </div>
            <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#111827', textAlign: 'center', whiteSpace: 'pre-wrap', lineHeight: 1.2 }}>
              {item.label}
            </span>
          </Link>
        ))}
      </div>

      {/* ═══════════════════════════════════════
          LATEST PRESCRIPTION
          ═══════════════════════════════════════ */}
      {latestPrescription && (
        <div style={{ padding: '0 12px', marginBottom: 16 }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: 16,
            padding: '16px',
            border: '1px solid #E5E7EB',
            boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: '#D1FAE5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#059669' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10.5 20.5l-6-6a4.5 4.5 0 0 1 6.5-6.5l6 6a4.5 4.5 0 0 1-6.5 6.5z" />
                    <line x1="15.4" y1="8.6" x2="8.6" y2="15.4" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#111827', margin: 0 }}>Prescription by our doctors</h3>
                  <p style={{ fontSize: '0.75rem', color: '#6B7280', margin: '2px 0 0' }}>
                    Dr. {latestPrescription.doctor?.user?.profile?.firstName} {latestPrescription.doctor?.user?.profile?.lastName} • {new Date(latestPrescription.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
            
            <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: 12, marginBottom: 12 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: 4 }}>Diagnosis</div>
              <div style={{ fontSize: '0.85rem', color: '#64748B' }}>{latestPrescription.diagnosis}</div>
            </div>

            <Link to="/prescriptions" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              background: '#F1F5F9', color: '#334155', padding: '12px 0', borderRadius: 12,
              fontSize: '0.85rem', fontWeight: 700, textDecoration: 'none', width: '100%',
              transition: 'background 0.2s'
            }}>
              View Full Details
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </Link>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          FEATURED DOCTOR — Dr. Souvik Mahapatra
          ═══════════════════════════════════════ */}
      <div style={{ padding: '0 12px', marginBottom: 16 }}>
        <div style={{
          background: '#FFFFFF',
          borderRadius: 20,
          overflow: 'hidden',
          border: '1px solid #E5E7EB',
          boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
        }}>
          {/* Doctor Header Banner */}
          <div style={{
            background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
            padding: '20px 16px',
            display: 'flex', alignItems: 'center', gap: 14,
            position: 'relative',
            overflow: 'hidden',
          }}>
            {/* Decorative orbs */}
            <div style={{
              position: 'absolute', top: -20, right: -20,
              width: 80, height: 80, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)',
            }} />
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
            }}>
              <img src="/souvik.jpeg" alt="Dr. Souvik" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>

            {/* Info */}
            <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'white', margin: 0 }}>
                  Dr. Souvik Mahapatra
                </h3>
              </div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: 'rgba(16,185,129,0.2)',
                padding: '2px 8px', borderRadius: 8,
                marginBottom: 6,
              }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#10B981', letterSpacing: '0.04em' }}>
                  MBBS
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
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#FBBF24' }}>⭐ 4.9</div>
              <div style={{ fontSize: '0.55rem', color: '#94A3B8', fontWeight: 600 }}>Rating</div>
            </div>
          </div>

          {/* Doctor Details */}
          <div style={{ padding: '14px 16px' }}>
            <p style={{
              fontSize: '0.78rem', color: '#4B5563', lineHeight: 1.5, margin: '0 0 12px',
            }}>
              "Comprehensive Medical Care & Patient Management" — Dedicated General Physician committed to holistic healthcare and preventive medicine.
            </p>

            {/* Clinical Focus Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {['Comprehensive Medical Care', 'Patient Management', 'Preventive Healthcare'].map(tag => (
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
            <Link to="/doctors" state={{ openBookingFor: 'Dr. Souvik Mahapatra' }} style={{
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
              textDecoration: 'none'
            }}>
              View Details & Book
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════
          FEATURED DIETITIAN — AYUSHI GANGWAR
          ═══════════════════════════════════════ */}
      <div style={{ padding: '0 12px', marginBottom: 20 }}>
        <div style={{
          background: '#FFFFFF',
          borderRadius: 20,
          overflow: 'hidden',
          border: '1px solid #E5E7EB',
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
        }}>
          {/* Dark Gradient Banner */}
          <div style={{
            background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
            padding: '16px',
            display: 'flex', alignItems: 'center', gap: 14,
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', top: -20, right: -10,
              width: 80, height: 80, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)',
            }} />
            <div style={{
              position: 'absolute', bottom: -10, left: -10,
              width: 60, height: 60, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)',
            }} />

            {/* Photo */}
            <div style={{
              width: 64, height: 64, borderRadius: 18,
              border: '2.5px solid rgba(255,255,255,0.3)',
              overflow: 'hidden',
              flexShrink: 0,
              position: 'relative', zIndex: 1,
              boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
            }}>
              <img src="/ayushi.jpeg" alt="Ayushi Gangwar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>

            {/* Info */}
            <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'white', margin: 0 }}>
                  Ayushi Gangwar
                </h3>
              </div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: 'rgba(16,185,129,0.2)',
                padding: '2px 8px', borderRadius: 8,
                marginBottom: 6,
              }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#10B981', letterSpacing: '0.04em' }}>
                  M.Sc (Food and Nutrition)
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
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#FBBF24' }}>⭐ 4.8</div>
              <div style={{ fontSize: '0.55rem', color: '#94A3B8', fontWeight: 600 }}>Rating</div>
            </div>
          </div>

          {/* Card Body */}
          <div style={{ padding: '14px 16px' }}>
            <p style={{
              fontSize: '0.78rem', color: '#4B5563', lineHeight: 1.5, margin: '0 0 12px',
            }}>
              "Clinical Nutrition & Personalized Diet Planning" — Expert Dietitian providing evidence-based dietary guidance for better health.
            </p>

            {/* Clinical Focus Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {['Diabetes Management', 'Hypertension', 'Weight Management', 'Gluten-Free Diets'].map(tag => (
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
            <Link to="/doctors" state={{ openBookingFor: 'Ayushi Gangwar' }} style={{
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
              textDecoration: 'none'
            }}>
              View Details & Book
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════
          FEATURED NUTRITIONIST — SHIKHA SHARMA
          ═══════════════════════════════════════ */}
      <div style={{ padding: '0 12px', marginBottom: 20 }}>
        <div style={{
          background: '#FFFFFF',
          borderRadius: 20,
          overflow: 'hidden',
          border: '1px solid #E5E7EB',
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
        }}>
          {/* Dark Gradient Banner */}
          <div style={{
            background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
            padding: '16px',
            display: 'flex', alignItems: 'center', gap: 14,
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', top: -20, right: -10,
              width: 80, height: 80, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)',
            }} />
            <div style={{
              position: 'absolute', bottom: -10, left: -10,
              width: 60, height: 60, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)',
            }} />

            {/* Photo */}
            <div style={{
              width: 64, height: 64, borderRadius: 18,
              border: '2.5px solid rgba(255,255,255,0.3)',
              overflow: 'hidden',
              flexShrink: 0,
              position: 'relative', zIndex: 1,
              boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
            }}>
              <img src="/shikha-sharma.jpeg" alt="Shikha Sharma" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>

            {/* Info */}
            <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'white', margin: 0 }}>
                  Shikha Sharma
                </h3>
              </div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: 'rgba(16,185,129,0.2)',
                padding: '2px 8px', borderRadius: 8,
                marginBottom: 6,
              }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#10B981', letterSpacing: '0.04em' }}>
                  MSc Nutrition Science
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
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#FBBF24' }}>⭐ 4.7</div>
              <div style={{ fontSize: '0.55rem', color: '#94A3B8', fontWeight: 600 }}>Rating</div>
            </div>
          </div>

          {/* Card Body */}
          <div style={{ padding: '14px 16px' }}>
            <p style={{
              fontSize: '0.78rem', color: '#4B5563', lineHeight: 1.5, margin: '0 0 12px',
            }}>
              "Clinical Nutrition & Hospital-Based Diet Planning" — Experienced clinical nutritionist creating balanced diet plans for vegetarian and non-vegetarian lifestyles.
            </p>

            {/* Clinical Focus Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {['Clinical Nutrition', 'Vegetarian & Non-Vegetarian Diets', 'Medical Nutritional Therapy'].map(tag => (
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
            <Link to="/doctors" state={{ openBookingFor: 'Shikha Sharma' }} style={{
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
              textDecoration: 'none'
            }}>
              View Details & Book
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* ═══ Dr. Ujjwal Kumar — General Physician (BHMS) ═══ */}
      <div style={{ padding: '0 12px' }}>
        <div style={{
          background: '#FFFFFF',
          borderRadius: 16,
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
          border: '1px solid #E5E7EB',
          marginBottom: 16,
        }}>
          {/* Dark gradient header */}
          <div style={{
            background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: 16,
              background: '#334155',
              overflow: 'hidden', flexShrink: 0,
              border: '3px solid rgba(255,255,255,0.15)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
              position: 'relative', zIndex: 1,
            }}>
              <img src="/ujjawal2.jpeg" alt="Dr. Ujjwal Kumar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            {/* Info */}
            <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'white', margin: 0 }}>
                  Dr. Ujjwal Kumar
                </h3>
              </div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: 'rgba(16,185,129,0.2)',
                padding: '2px 8px', borderRadius: 8,
                marginBottom: 6,
              }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#10B981', letterSpacing: '0.04em' }}>
                  BHMS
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
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#FBBF24' }}>⭐ 4.8</div>
              <div style={{ fontSize: '0.55rem', color: '#94A3B8', fontWeight: 600 }}>Rating</div>
            </div>
          </div>

          {/* Card Body */}
          <div style={{ padding: '14px 16px' }}>
            <p style={{
              fontSize: '0.78rem', color: '#4B5563', lineHeight: 1.5, margin: '0 0 12px',
            }}>
              "Holistic Healthcare & Patient Management" — Dedicated healthcare professional committed to holistic patient care with expertise in homeopathic medicine.
            </p>

            {/* Clinical Focus Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {['Holistic Healthcare', 'Homeopathic Treatment', 'Patient Management', 'Emergency Handling'].map(tag => (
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
            <Link to="/doctors" state={{ openBookingFor: 'Dr. Ujjwal Kumar' }} style={{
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
              textDecoration: 'none'
            }}>
              View Details & Book
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* ═══ Ms. Laxmi Singh — Yoga Instructor (PG Diploma) ═══ */}
      <div style={{ padding: '0 12px' }}>
        <div style={{
          background: '#FFFFFF',
          borderRadius: 16,
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
          border: '1px solid #E5E7EB',
          marginBottom: 16,
        }}>
          {/* Dark gradient header */}
          <div style={{
            background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: 16,
              background: '#334155',
              overflow: 'hidden', flexShrink: 0,
              border: '3px solid rgba(255,255,255,0.15)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
              position: 'relative', zIndex: 1,
            }}>
              <img src="/laxmi-singh2.jpeg" alt="Ms. Laxmi Singh" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            {/* Info */}
            <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'white', margin: 0 }}>
                  Ms. Laxmi Singh
                </h3>
              </div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: 'rgba(16,185,129,0.2)',
                padding: '2px 8px', borderRadius: 8,
                marginBottom: 6,
              }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#10B981', letterSpacing: '0.04em' }}>
                  PG Diploma in Yoga Education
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
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#FBBF24' }}>⭐ 4.9</div>
              <div style={{ fontSize: '0.55rem', color: '#94A3B8', fontWeight: 600 }}>Rating</div>
            </div>
          </div>

          {/* Card Body */}
          <div style={{ padding: '14px 16px' }}>
            <p style={{
              fontSize: '0.78rem', color: '#4B5563', lineHeight: 1.5, margin: '0 0 12px',
            }}>
              "Yoga Teaching, Evaluation & Holistic Wellness" — Certified Yoga Instructor combining traditional yoga practices with modern wellness techniques.
            </p>

            {/* Clinical Focus Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {['Yoga Teaching', 'Yoga Evaluation', 'Stress Management', 'Holistic Wellness', 'Lifestyle Improvement'].map(tag => (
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
            <Link to="/doctors" state={{ openBookingFor: 'Ms. Laxmi Singh' }} style={{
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
              textDecoration: 'none'
            }}>
              View Details & Book
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* ═══ Priyanka Bhagat — Nutritionist & Weight Loss Expert ═══ */}
      <div style={{ padding: '0 12px' }}>
        <div style={{
          background: '#FFFFFF',
          borderRadius: 16,
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
          border: '1px solid #E5E7EB',
          marginBottom: 16,
        }}>
          {/* Dark gradient header */}
          <div style={{
            background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: 16,
              background: '#334155',
              overflow: 'hidden', flexShrink: 0,
              border: '3px solid rgba(255,255,255,0.15)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
              position: 'relative', zIndex: 1,
            }}>
              <img src="/priyanka-bhagat.jpeg" alt="Priyanka Bhagat" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            {/* Info */}
            <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'white', margin: 0 }}>
                  Priyanka Bhagat
                </h3>
              </div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: 'rgba(16,185,129,0.2)',
                padding: '2px 8px', borderRadius: 8,
                marginBottom: 6,
              }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#10B981', letterSpacing: '0.04em' }}>
                  Certified Nutritionist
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
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#FBBF24' }}>⭐ 4.8</div>
              <div style={{ fontSize: '0.55rem', color: '#94A3B8', fontWeight: 600 }}>Rating</div>
            </div>
          </div>

          {/* Card Body */}
          <div style={{ padding: '14px 16px' }}>
            <p style={{
              fontSize: '0.78rem', color: '#4B5563', lineHeight: 1.5, margin: '0 0 12px',
            }}>
              "Weight Management, Nutrition Counseling & Holistic Wellness" — 6+ years experience, 100+ clients guided toward healthier lifestyles through personalized nutrition strategies.
            </p>

            {/* Clinical Focus Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {['Weight Loss Management', 'Nutrition Counseling', 'Lifestyle Modification', 'Gut Health'].map(tag => (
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
            <Link to="/doctors" state={{ openBookingFor: 'Priyanka Bhagat' }} style={{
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
              textDecoration: 'none'
            }}>
              View Details & Book
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* ═══ Mr. Aswin — Gym Trainer (Anytime Fitness) ═══ */}
      <div style={{ padding: '0 12px' }}>
        <div style={{
          background: '#FFFFFF',
          borderRadius: 16,
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
          border: '1px solid #E5E7EB',
          marginBottom: 16,
        }}>
          {/* Dark gradient header */}
          <div style={{
            background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: 16,
              background: '#334155',
              overflow: 'hidden', flexShrink: 0,
              border: '3px solid rgba(255,255,255,0.15)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
              position: 'relative', zIndex: 1,
            }}>
              <img src="/aswiin.jpeg" alt="Mr. Aswin" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            {/* Info */}
            <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'white', margin: 0 }}>
                  Mr. Aswin
                </h3>
              </div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: 'rgba(16,185,129,0.2)',
                padding: '2px 8px', borderRadius: 8,
                marginBottom: 6,
              }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#10B981', letterSpacing: '0.04em' }}>
                  Anytime Fitness Coach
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
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#FBBF24' }}>⭐ 4.7</div>
              <div style={{ fontSize: '0.55rem', color: '#94A3B8', fontWeight: 600 }}>Rating</div>
            </div>
          </div>

          {/* Card Body */}
          <div style={{ padding: '14px 16px' }}>
            <p style={{
              fontSize: '0.78rem', color: '#4B5563', lineHeight: 1.5, margin: '0 0 12px',
            }}>
              "Certified Fitness Trainer and Gym Coach with dedicated experience." — Anytime Fitness trainer providing holistic fitness solutions and personal training.
            </p>

            {/* Clinical Focus Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {['Strength Training', 'Body Conditioning', 'Weight Management', 'Gym Coaching'].map(tag => (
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
            <Link to="/doctors" state={{ openBookingFor: 'Mr. Aswin' }} style={{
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
              textDecoration: 'none'
            }}>
              View Details & Book
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════
          WELLNESS TIP & CHALLENGE
          ═══════════════════════════════════════ */}
      <div style={{ padding: '0 12px' }}>
        <p style={{ fontSize: '0.85rem', color: '#374151', lineHeight: 1.5, fontWeight: 500, margin: '0 0 16px' }}>
          <span style={{ fontWeight: 800, color: '#111827' }}>Cardiac Tip:</span> Incorporate brief walks throughout the day. Aim for 7500 steps. Enhance chart visualization
        </p>

        <div style={{
          background: '#F0FDF4', // Very light green
          borderRadius: 24,
          padding: '16px 20px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          border: '1px solid #BBF7D0'
        }}>
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '1rem', fontWeight: 800, color: '#111827' }}>Cardiac Wellness:</h3>
            <div style={{ fontSize: '0.85rem', color: '#4B5563', fontWeight: 600 }}>4/5 Activity Days</div>
          </div>

          {/* Circular Progress Gauge */}
          <div style={{ position: 'relative', width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="48" height="48" viewBox="0 0 48 48" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
              <circle cx="24" cy="24" r="20" fill="none" stroke="#DCFCE7" strokeWidth="4"></circle>
              <circle cx="24" cy="24" r="20" fill="none" stroke="#22C55E" strokeWidth="4" strokeDasharray="125" strokeDashoffset="25"></circle>
            </svg>
            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#111827' }}>4/5</span>
          </div>
        </div>
      </div>

    </div>
  );
}
