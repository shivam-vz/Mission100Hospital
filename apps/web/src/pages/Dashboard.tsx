import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Dashboard() {
  const { user } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);

  const heroSlides = [
    { image: '/hero-slide-1.png', title: 'WORLD-CLASS FACILITIES', subtitle: 'Experience the pinnacle of modern healthcare.' },
    { image: '/hero-slide-2.png', title: 'ADVANCED TECHNOLOGY', subtitle: 'State-of-the-art diagnostics and treatment.' },
    { image: '/hero-slide-3.png', title: 'TOP SPECIALISTS', subtitle: 'Consult with globally recognized medical experts.' }
  ];

  useEffect(() => {
    if (user?.profile?.firstName) {
      setFirstName(user.profile.firstName);
    } else {
      setFirstName('Sarah');
    }
  }, [user]);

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
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.7rem', color: '#6B7280', fontWeight: 600 }}>Current Location</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontSize: '0.9rem', color: '#111827', fontWeight: 800 }}>New York, USA</span>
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
                Hi, {firstName}
              </h1>
              {/* Badge */}
              <div style={{
                display: 'inline-block', background: '#FEF3C7', color: '#92400E',
                padding: '2px 10px', borderRadius: 16, fontSize: '0.65rem', fontWeight: 800
              }}>
                Optimal Health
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
        <div style={{
          background: '#FFFFFF',
          borderRadius: 16,
          padding: '12px 16px',
          display: 'flex', alignItems: 'center', gap: 12,
          boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
          border: '1px solid #E5E7EB'
        }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            placeholder="Search doctors, clinics, specialties..."
            style={{
              flex: 1, border: 'none', outline: 'none', fontSize: '0.9rem',
              color: '#111827', background: 'transparent'
            }}
          />
        </div>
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
                transition: 'opacity 0.8s ease-in-out'
              }}
            >
              <img src={slide.image} alt="Hero Slide" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              {/* Gradient Overlay */}
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                background: 'linear-gradient(to right, rgba(15,23,42,0.85) 0%, rgba(15,23,42,0.4) 70%, transparent 100%)'
              }}></div>
              {/* Slide Content */}
              <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '75%' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 900, color: '#FFFFFF', margin: '0 0 8px', lineHeight: 1.2 }}>
                  {slide.title}
                </h2>
                <p style={{ fontSize: '0.8rem', color: '#E2E8F0', margin: 0, lineHeight: 1.4, fontWeight: 500 }}>
                  {slide.subtitle}
                </p>
              </div>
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
          { label: 'Book\nAppointment', icon: <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>, color: '#22C55E', bg: '#DCFCE7', path: '/appointments' },
          { label: 'Online\nConsultation', icon: <><path d="M15 10l5-5v14l-5-5v-4z" /><rect x="4" y="5" width="11" height="14" rx="2" ry="2" /></>, color: '#3B82F6', bg: '#DBEAFE', path: '/doctors' },
          { label: 'Find\nDoctors', icon: <><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3A2 2 0 0 1 12 4v5a5 5 0 0 1-10 0V4a2 2 0 0 1 2.8-1.7z" /><path d="M8 15v5h8v-5" /><circle cx="16" cy="15" r="3" /></>, color: '#1E3A8A', bg: '#DBEAFE', path: '/doctors' },
          { label: 'View\nPrescription', icon: <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>, color: '#22C55E', bg: '#DCFCE7', path: '/prescriptions' },
          { label: 'Health\nReports', icon: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></>, color: '#3B82F6', bg: '#DBEAFE', path: '/records' },
          { label: 'Ask\nMedical AI', icon: <><rect x="3" y="11" width="18" height="10" rx="2" /><circle cx="12" cy="5" r="2" /><path d="M12 7v4" /><line x1="8" y1="16" x2="8" y2="16" /><line x1="16" y1="16" x2="16" y2="16" /></>, color: '#3B82F6', bg: '#DBEAFE', path: '/ai-assistant' }
        ].map((item, idx) => (
          <Link key={idx} to={item.path} style={{
            background: '#FFFFFF',
            borderRadius: 16,
            padding: '16px 8px',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12,
            border: '1px solid rgba(217, 119, 6, 0.2)', // Very subtle golden/bronze border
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
            <Link to="/doctors" style={{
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
            <Link to="/doctors" style={{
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
            <Link to="/doctors" style={{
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
            <Link to="/doctors" style={{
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
            <Link to="/doctors" style={{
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
            <Link to="/doctors" style={{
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
            <Link to="/doctors" style={{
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
