// ═══════════════════════════════════════════════════
// Mission100 — Premium Landing Page
// ═══════════════════════════════════════════════════

import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';

export default function Landing() {
  const [_scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const el = document.querySelector('.phone-frame');
    if (!el) return;
    const handler = () => {
      setScrolled(el.scrollTop > 10);
    };
    el.addEventListener('scroll', handler);
    return () => el.removeEventListener('scroll', handler);
  }, []);

  const features = [
    {
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          <line x1="9" y1="9" x2="15" y2="9" /><line x1="12" y1="13" x2="15" y2="13" />
        </svg>
      ),
      title: 'AI Health Assistant',
      desc: 'Get instant AI-powered health advice, symptom analysis, and personalized recommendations 24/7.',
      color: '#8B5CF6',
    },
    {
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
      title: 'Top Specialists',
      desc: 'Book consultations with verified specialists across 30+ medical fields. In-person or telemedicine.',
      color: '#3B82F6',
    },
    {
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      ),
      title: 'Holistic Wellness',
      desc: 'Track fitness, diet, happiness, Ayurveda & longevity. Your complete wellness ecosystem.',
      color: '#EC4899',
    },
    {
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      ),
      title: 'Video Consultations',
      desc: 'HD video calls with doctors from the comfort of your home. Secure and HIPAA-compliant.',
      color: '#10B981',
    },
    {
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      ),
      title: 'Digital Records',
      desc: 'All your medical records, prescriptions & reports organized in one secure digital vault.',
      color: '#F59E0B',
    },
    {
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <line x1="8" y1="8" x2="16" y2="16" /><line x1="16" y1="8" x2="8" y2="16" />
        </svg>
      ),
      title: 'Digital Prescriptions',
      desc: 'E-prescriptions sent directly to your pharmacy. Manage refills and dosage reminders.',
      color: '#06B6D4',
    },
  ];

  const stats = [
    { value: '10K+', label: 'Active Users' },
    { value: '500+', label: 'Verified Doctors' },
    { value: '30+', label: 'Specialties' },
    { value: '99.7%', label: 'Uptime' },
  ];

  return (
    <div className="phone-frame">
      <div style={{ height: '100%', overflow: 'auto', background: '#F8FAFC' }}>
        {/* ═══ Hero Section ═══ */}
        <div style={{
          background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 30%, #065F46 100%)',
          padding: '24px 12px 32px',
          position: 'relative',
          overflow: 'hidden',
        }}>
          {/* Animated background orbs */}
          <div style={{
            position: 'absolute', top: -60, right: -40,
            width: 200, height: 200, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(16,185,129,0.25) 0%, transparent 70%)',
            animation: 'pulse 6s ease-in-out infinite',
          }} />
          <div style={{
            position: 'absolute', bottom: -20, left: -30,
            width: 160, height: 160, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)',
            animation: 'pulse 8s ease-in-out infinite 2s',
          }} />
          <div style={{
            position: 'absolute', top: '50%', right: '30%',
            width: 80, height: 80, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)',
            animation: 'pulse 5s ease-in-out infinite 1s',
          }} />

          {/* Status bar spacer */}
          <div style={{ height: 44 }} />

          {/* Logo + Badge */}
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            position: 'relative', zIndex: 1, marginBottom: 24,
          }}>
            {/* Logo Icon */}
            <div style={{
              width: 80, height: 80, borderRadius: 22,
              background: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: 16,
              boxShadow: '0 12px 40px rgba(16,185,129,0.35)',
              position: 'relative',
              overflow: 'visible',
            }}>
              <img
                src="/logo.png"
                alt="Mission100 Logo"
                style={{ width: 64, height: 64, objectFit: 'contain' }}
              />
              <div style={{
                position: 'absolute', top: -6, right: -10,
                background: '#F59E0B', color: '#0F172A',
                fontSize: '0.55rem', fontWeight: 800,
                padding: '2px 8px', borderRadius: 10,
                boxShadow: '0 2px 8px rgba(245,158,11,0.4)',
              }}>
                BETA
              </div>
            </div>

            <h1 style={{
              fontSize: '2.2rem', fontWeight: 900, color: 'white',
              margin: 0, lineHeight: 1, letterSpacing: '-0.02em',
            }}>
              Mission100
            </h1>
            <p style={{
              fontSize: '0.9rem', color: '#94A3B8', marginTop: 8,
              fontWeight: 500, letterSpacing: '0.04em',
            }}>
              AI-POWERED HEALTHCARE ECOSYSTEM
            </p>
          </div>

          {/* Tagline */}
          <div style={{
            textAlign: 'center', position: 'relative', zIndex: 1, marginBottom: 32,
          }}>
            <p style={{
              fontSize: '1rem', fontWeight: 600, color: '#E2E8F0',
              maxWidth: 320, margin: '0 auto', lineHeight: 1.6,
            }}>
              Your complete health companion — from AI diagnosis to doctor consultations, wellness tracking, and digital prescriptions.
            </p>
          </div>

          {/* CTA Buttons */}
          <div style={{
            display: 'flex', flexDirection: 'column', gap: 10,
            maxWidth: 320, margin: '0 auto', position: 'relative', zIndex: 1,
          }}>
            <Link to="/register" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '15px 24px',
              background: 'linear-gradient(135deg, #10B981, #059669)',
              color: 'white', borderRadius: 14, fontWeight: 700, fontSize: '0.95rem',
              textDecoration: 'none',
              boxShadow: '0 6px 24px rgba(16,185,129,0.35)',
              transition: 'transform 0.15s',
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" />
              </svg>
              Get Started Free
            </Link>
            <Link to="/login" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '14px 24px',
              background: 'rgba(255,255,255,0.08)',
              backdropFilter: 'blur(8px)',
              color: 'white', borderRadius: 14, fontWeight: 600, fontSize: '0.95rem',
              textDecoration: 'none',
              border: '1.5px solid rgba(255,255,255,0.2)',
              transition: 'background 0.2s',
            }}>
              Sign In to Your Account
            </Link>
          </div>

          {/* Video Call Mockup */}
          <div style={{
            marginTop: 48,
            position: 'relative',
            zIndex: 1,
            borderRadius: 24,
            overflow: 'hidden',
            boxShadow: '0 24px 50px rgba(0,0,0,0.4)',
            border: '4px solid rgba(255,255,255,0.1)',
            aspectRatio: '3/4',
            width: '100%',
            maxWidth: 280,
            margin: '48px auto 0',
            background: '#1E293B',
          }}>
            <img
              src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=600&h=800"
              alt="Doctor Video Call"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            {/* Overlay UI */}
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 50%)',
              display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
              padding: 20,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981', boxShadow: '0 0 8px #10B981', animation: 'pulse 2s infinite' }} />
                <span style={{ color: '#10B981', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.05em' }}>LIVE CONSULTATION</span>
              </div>
              <div style={{ color: 'white', fontWeight: 800, fontSize: '1.2rem', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>Dr. Sarah Jenkins</div>
              <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.85rem', marginBottom: 16, fontWeight: 500 }}>Cardiologist • 05:24</div>

              {/* Controls */}
              <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginBottom: 8 }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="22" />
                  </svg>
                </div>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                  </svg>
                </div>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 4px 12px rgba(239,68,68,0.4)' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91" />
                    <line x1="23" y1="1" x2="1" y2="23" />
                  </svg>
                </div>
              </div>
            </div>
            {/* Mini self view */}
            <div style={{
              position: 'absolute', top: 16, right: 16,
              width: 70, height: 100, borderRadius: 12,
              border: '2px solid rgba(255,255,255,0.6)',
              overflow: 'hidden',
              boxShadow: '0 8px 16px rgba(0,0,0,0.3)',
            }}>
              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200&h=300" alt="Self View" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          </div>
        </div>

        {/* ═══ Stats Bar ═══ */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
          background: '#FFFFFF', margin: '-16px 12px 0',
          borderRadius: 16, padding: '12px 6px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
          position: 'relative', zIndex: 2,
        }}>
          {stats.map((s) => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--gray-900)' }}>{s.value}</div>
              <div style={{ fontSize: '0.6rem', fontWeight: 600, color: 'var(--text-secondary)', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* ═══ Features Grid ═══ */}
        <div style={{ padding: '24px 12px 12px' }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{
              display: 'inline-block',
              background: 'var(--green-50)', color: 'var(--green-700)',
              padding: '4px 14px', borderRadius: 20,
              fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.05em',
              marginBottom: 10,
            }}>
              WHY MISSION100
            </div>
            <h2 style={{
              fontSize: '1.3rem', fontWeight: 800, color: 'var(--gray-900)',
              margin: 0,
            }}>
              Everything you need for your health
            </h2>
            <p style={{
              fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 6,
              lineHeight: 1.5,
            }}>
              One platform. Complete care. Powered by AI.
            </p>
          </div>

          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12,
          }}>
            {features.map((feat, i) => (
              <div key={i} style={{
                background: '#FFFFFF', borderRadius: 16, padding: '16px 14px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
                border: '1px solid var(--gray-100)',
                display: 'flex', flexDirection: 'column', gap: 8,
              }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 13,
                  background: `${feat.color}12`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: feat.color,
                }}>
                  {feat.icon}
                </div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--gray-900)' }}>
                  {feat.title}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {feat.desc}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ═══ How It Works ═══ */}
        <div style={{ padding: '12px 12px 20px' }}>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div style={{
              display: 'inline-block',
              background: 'var(--blue-50)', color: 'var(--blue-700)',
              padding: '4px 14px', borderRadius: 20,
              fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.05em',
              marginBottom: 10,
            }}>
              HOW IT WORKS
            </div>
            <h2 style={{
              fontSize: '1.3rem', fontWeight: 800, color: 'var(--gray-900)', margin: 0,
            }}>
              Get started in 3 simple steps
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { step: '01', title: 'Create Your Account', desc: 'Sign up in 30 seconds. No paperwork. Just your basic details and you\'re ready to go.', color: '#10B981' },
              { step: '02', title: 'Tell Us About Your Health', desc: 'Complete a quick health profile. Our AI learns about you to provide personalized recommendations.', color: '#3B82F6' },
              { step: '03', title: 'Start Your Health Journey', desc: 'Book doctors, track wellness, chat with AI, manage prescriptions — all from one app.', color: '#8B5CF6' },
            ].map((item, i) => (
              <div key={i} style={{
                display: 'flex', gap: 14, alignItems: 'flex-start',
                background: '#FFFFFF', borderRadius: 16, padding: 16,
                boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
                border: '1px solid var(--gray-100)',
              }}>
                <div style={{
                  width: 46, height: 46, borderRadius: 14,
                  background: `${item.color}16`, color: item.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1rem', fontWeight: 800, flexShrink: 0,
                  border: `2px solid ${item.color}30`,
                }}>
                  {item.step}
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)', marginBottom: 4 }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ═══ Featured Doctor — Dr. Souvik Mahapatra ═══ */}
        <div style={{ padding: '12px 12px 20px' }}>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div style={{
              display: 'inline-block',
              background: 'var(--green-50)', color: 'var(--green-700)',
              padding: '4px 14px', borderRadius: 20,
              fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.05em',
              marginBottom: 10,
            }}>
              MEET OUR FEATURED DOCTOR
            </div>
            <h2 style={{
              fontSize: '1.3rem', fontWeight: 800, color: 'var(--gray-900)', margin: 0,
            }}>
              Trusted by Mission100
            </h2>
          </div>

          <div style={{
            background: '#FFFFFF', borderRadius: 20, overflow: 'hidden',
            boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
            border: '1px solid var(--gray-100)',
          }}>
            {/* Doctor Image */}
            <div style={{
              position: 'relative',
              background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
              padding: '32px 20px',
              display: 'flex', flexDirection: 'column', alignItems: 'center',
            }}>
              <div style={{
                position: 'absolute', top: -30, right: -20,
                width: 120, height: 120, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)',
              }} />
              <div style={{
                position: 'absolute', bottom: 10, left: -20,
                width: 80, height: 80, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)',
              }} />

              <div style={{
                width: 110, height: 110, borderRadius: '50%',
                border: '3px solid rgba(255,255,255,0.3)',
                overflow: 'hidden',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                position: 'relative', zIndex: 1,
                background: '#1E293B',
              }}>
                <img
                  src="/souvik.jpeg"
                  alt="Dr. Souvik Mahapatra"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', marginTop: 16 }}>
                <h3 style={{
                  fontSize: '1.25rem', fontWeight: 800, color: 'white',
                  margin: '0 0 4px',
                }}>
                  Dr. Souvik Mahapatra
                </h3>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  background: 'rgba(16,185,129,0.2)',
                  padding: '3px 10px', borderRadius: 10,
                  marginBottom: 10,
                }}>
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 700, color: '#10B981',
                    letterSpacing: '0.05em',
                  }}>
                    MBBS
                  </span>
                </div>
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  marginBottom: 8,
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 600, color: '#6EE7B7',
                    letterSpacing: '0.04em',
                  }}>
                    Mission100 Verified
                  </span>
                </div>
                <p style={{
                  fontSize: '0.85rem', color: '#CBD5E1', fontStyle: 'italic',
                  margin: '8px 0 0', lineHeight: 1.4,
                }}>
                  "Comprehensive Medical Care & Patient Management"
                </p>
              </div>
            </div>

            {/* Doctor Details */}
            <div style={{ padding: '16px 18px' }}>
              <div style={{ marginBottom: 14 }}>
                <h4 style={{
                  fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                  marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                  About the Expert
                </h4>
                <p style={{
                  fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6,
                  margin: 0,
                }}>
                  Dr. Souvik Mahapatra is a dedicated and compassionate healthcare professional. With clinical experience as a General Physician and a background in comprehensive medical care, he is committed to providing holistic healthcare solutions and comprehensive patient care.
                </p>
              </div>

              <div style={{ marginBottom: 16 }}>
                <h4 style={{
                  fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                  marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                  </svg>
                  Areas of Clinical Focus
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {['Comprehensive Medical Care', 'Patient Management', 'Preventive Healthcare'].map((focus) => (
                    <span key={focus} style={{
                      padding: '6px 12px', borderRadius: 10,
                      background: 'var(--green-50)',
                      color: 'var(--green-700)',
                      fontSize: '0.72rem', fontWeight: 600,
                      whiteSpace: 'nowrap',
                    }}>
                      {focus}
                    </span>
                  ))}
                </div>
              </div>

              <Link to="/register" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '13px 20px',
                background: 'linear-gradient(135deg, #10B981, #059669)',
                color: 'white', borderRadius: 14, fontWeight: 700, fontSize: '0.9rem',
                textDecoration: 'none',
                boxShadow: '0 4px 16px rgba(16,185,129,0.3)',
                transition: 'transform 0.15s',
              }}>
                View Details & Book
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════
            FEATURED DIETITIAN — AYUSHI GANGWAR
            ═══════════════════════════════════════ */}
        <div style={{ margin: '0 4px 20px' }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: 20,
            overflow: 'hidden',
            border: '1px solid #E5E7EB',
            boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
          }}>
            {/* Dark Gradient Banner */}
            <div style={{
              background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
              padding: '20px 18px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute', top: -30, right: -20,
                width: 120, height: 120, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)',
              }} />
              <div style={{
                position: 'absolute', bottom: 10, left: -20,
                width: 80, height: 80, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)',
              }} />

              <div style={{
                width: 110, height: 110, borderRadius: '50%',
                border: '3px solid rgba(255,255,255,0.3)',
                overflow: 'hidden',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                position: 'relative', zIndex: 1,
                background: '#1E293B',
              }}>
                <img
                  src="/ayushi.jpeg"
                  alt="Ayushi Gangwar"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', marginTop: 16 }}>
                <h3 style={{
                  fontSize: '1.25rem', fontWeight: 800, color: 'white',
                  margin: '0 0 4px',
                }}>
                  Ayushi Gangwar
                </h3>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  background: 'rgba(16,185,129,0.2)',
                  padding: '3px 10px', borderRadius: 10,
                  marginBottom: 10,
                }}>
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 700, color: '#10B981',
                    letterSpacing: '0.05em',
                  }}>
                    M.Sc (Food and Nutrition)
                  </span>
                </div>
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  marginBottom: 8,
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 600, color: '#6EE7B7',
                    letterSpacing: '0.04em',
                  }}>
                    Mission100 Verified
                  </span>
                </div>
                <p style={{
                  fontSize: '0.85rem', color: '#CBD5E1', fontStyle: 'italic',
                  margin: '8px 0 0', lineHeight: 1.4,
                }}>
                  "Clinical Nutrition & Personalized Diet Planning"
                </p>
              </div>
            </div>

            {/* Details */}
            <div style={{ padding: '16px 18px' }}>
              <div style={{ marginBottom: 14 }}>
                <h4 style={{
                  fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                  marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                  About the Expert
                </h4>
                <p style={{
                  fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6,
                  margin: 0,
                }}>
                  Ayushi has expertise in clinical nutrition, personalized diet planning, and therapeutic nutrition counseling. She provides practical, evidence-based dietary guidance to help patients improve their health, drawing from her experience at Chandan Hospital.
                </p>
              </div>

              <div style={{ marginBottom: 16 }}>
                <h4 style={{
                  fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                  marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                  </svg>
                  Areas of Clinical Focus
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {['Diabetes Management', 'Hypertension', 'Weight Management', 'Gluten-Free Diets'].map((focus) => (
                    <span key={focus} style={{
                      padding: '6px 12px', borderRadius: 10,
                      background: 'var(--green-50)',
                      color: 'var(--green-700)',
                      fontSize: '0.72rem', fontWeight: 600,
                      whiteSpace: 'nowrap',
                    }}>
                      {focus}
                    </span>
                  ))}
                </div>
              </div>

              <Link to="/register" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '13px 20px',
                background: 'linear-gradient(135deg, #10B981, #059669)',
                color: 'white', borderRadius: 14, fontWeight: 700, fontSize: '0.9rem',
                textDecoration: 'none',
                boxShadow: '0 4px 16px rgba(16,185,129,0.3)',
                transition: 'transform 0.15s',
              }}>
                View Details & Book
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════
            FEATURED NUTRITIONIST — SHIKHA SHARMA
            ═══════════════════════════════════════ */}
        <div style={{ margin: '0 4px 20px' }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: 20,
            overflow: 'hidden',
            border: '1px solid #E5E7EB',
            boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
          }}>
            {/* Dark Gradient Banner */}
            <div style={{
              background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
              padding: '20px 18px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute', top: -30, right: -20,
                width: 120, height: 120, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)',
              }} />
              <div style={{
                position: 'absolute', bottom: 10, left: -20,
                width: 80, height: 80, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)',
              }} />

              <div style={{
                width: 110, height: 110, borderRadius: '50%',
                border: '3px solid rgba(255,255,255,0.3)',
                overflow: 'hidden',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                position: 'relative', zIndex: 1,
                background: '#1E293B',
              }}>
                <img
                  src="/shikha-sharma.jpeg"
                  alt="Shikha Sharma"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', marginTop: 16 }}>
                <h3 style={{
                  fontSize: '1.25rem', fontWeight: 800, color: 'white',
                  margin: '0 0 4px',
                }}>
                  Shikha Sharma
                </h3>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  background: 'rgba(16,185,129,0.2)',
                  padding: '3px 10px', borderRadius: 10,
                  marginBottom: 10,
                }}>
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 700, color: '#10B981',
                    letterSpacing: '0.05em',
                  }}>
                    MSc Nutrition Science
                  </span>
                </div>
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  marginBottom: 8,
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 600, color: '#6EE7B7',
                    letterSpacing: '0.04em',
                  }}>
                    Mission100 Verified
                  </span>
                </div>
                <p style={{
                  fontSize: '0.85rem', color: '#CBD5E1', fontStyle: 'italic',
                  margin: '8px 0 0', lineHeight: 1.4,
                }}>
                  "Clinical Nutrition & Hospital-Based Diet Planning"
                </p>
              </div>
            </div>

            {/* Details */}
            <div style={{ padding: '16px 18px' }}>
              <div style={{ marginBottom: 14 }}>
                <h4 style={{
                  fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                  marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                  About the Expert
                </h4>
                <p style={{
                  fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6,
                  margin: 0,
                }}>
                  Shikha Sharma is a clinical nutritionist with experience in hospital settings. She specializes in creating balanced, personalized diet plans tailored to both vegetarian and non-vegetarian lifestyles to support overall health and clinical recovery.
                </p>
              </div>

              <div style={{ marginBottom: 16 }}>
                <h4 style={{
                  fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                  marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                  </svg>
                  Areas of Clinical Focus
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {['Clinical Nutrition', 'Vegetarian & Non-Vegetarian Diets', 'Medical Nutritional Therapy'].map((focus) => (
                    <span key={focus} style={{
                      padding: '6px 12px', borderRadius: 10,
                      background: 'var(--green-50)',
                      color: 'var(--green-700)',
                      fontSize: '0.72rem', fontWeight: 600,
                      whiteSpace: 'nowrap',
                    }}>
                      {focus}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <h4 style={{
                  fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                  marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                  Professional Accreditations
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <span style={{
                    padding: '6px 12px', borderRadius: 10,
                    background: '#EFF6FF', color: '#1D4ED8',
                    fontSize: '0.72rem', fontWeight: 600,
                    border: '1px solid #BFDBFE',
                  }}>
                    Certified Dietitian Nutritionist
                  </span>
                </div>
              </div>

              <Link to="/register" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '13px 20px',
                background: 'linear-gradient(135deg, #10B981, #059669)',
                color: 'white', borderRadius: 14, fontWeight: 700, fontSize: '0.9rem',
                textDecoration: 'none',
                boxShadow: '0 4px 16px rgba(16,185,129,0.3)',
                transition: 'transform 0.15s',
              }}>
                View Details & Book
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        {/* ═══ Dr. Ujjwal Kumar — General Physician (BHMS) ═══ */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: 20,
          overflow: 'hidden',
          boxShadow: '0 6px 24px rgba(0,0,0,0.06)',
          border: '1px solid #E5E7EB',
          margin: '0 12px 14px',
        }}>
          {/* Dark gradient banner with photo */}
          <div style={{
            background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
            padding: '20px 18px',
            display: 'flex', alignItems: 'center', gap: 16,
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', top: -40, right: -20,
              width: 140, height: 140, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)',
            }} />
            <div style={{
              width: 72, height: 72, borderRadius: 20,
              background: '#334155',
              overflow: 'hidden', flexShrink: 0,
              border: '3px solid rgba(255,255,255,0.15)',
              boxShadow: '0 10px 28px rgba(0,0,0,0.4)',
              position: 'relative', zIndex: 1,
            }}>
              <img src="/ujjawal2.jpeg" alt="Dr. Ujjwal Kumar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0 }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'white', margin: '0 0 2px', letterSpacing: '-0.01em' }}>
                Dr. Ujjwal Kumar
              </h3>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: 'rgba(59,130,246,0.2)',
                padding: '3px 10px', borderRadius: 10,
                marginBottom: 6,
                border: '1px solid rgba(59,130,246,0.3)'
              }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#60A5FA' }}>BHMS</span>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#94A3B8', fontWeight: 600, marginBottom: 6 }}>
                General Physician
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span style={{
                  fontSize: '0.7rem', fontWeight: 600, color: '#6EE7B7',
                  letterSpacing: '0.04em',
                }}>
                  Mission100 Verified
                </span>
              </div>
              <p style={{
                fontSize: '0.85rem', color: '#CBD5E1', fontStyle: 'italic',
                margin: '8px 0 0', lineHeight: 1.4,
              }}>
                "Holistic Healthcare & Patient Management"
              </p>
            </div>
          </div>

          {/* Details */}
          <div style={{ padding: '16px 18px' }}>
            <div style={{ marginBottom: 14 }}>
              <h4 style={{
                fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                About the Expert
              </h4>
              <p style={{
                fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6,
                margin: 0,
              }}>
                Dr. Ujjwal Kumar is a dedicated and compassionate healthcare professional. With clinical experience as a Duty Medical Officer and a background in homeopathic medicine, he is committed to providing holistic healthcare solutions and comprehensive patient care.
              </p>
            </div>

            <div style={{ marginBottom: 16 }}>
              <h4 style={{
                fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
                Areas of Clinical Focus
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {['Holistic Healthcare', 'Homeopathic Treatment', 'Patient Management', 'Emergency Handling'].map((focus) => (
                  <span key={focus} style={{
                    padding: '6px 12px', borderRadius: 10,
                    background: 'var(--green-50)',
                    color: 'var(--green-700)',
                    fontSize: '0.72rem', fontWeight: 600,
                    whiteSpace: 'nowrap',
                  }}>
                    {focus}
                  </span>
                ))}
              </div>
            </div>

            <Link to="/register" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '13px 20px',
              background: 'linear-gradient(135deg, #10B981, #059669)',
              color: 'white', borderRadius: 14, fontWeight: 700, fontSize: '0.9rem',
              textDecoration: 'none',
              boxShadow: '0 4px 16px rgba(16,185,129,0.3)',
              transition: 'transform 0.15s',
            }}>
              View Details & Book
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>

        {/* ═══ Ms. Laxmi Singh — Yoga Instructor (PG Diploma) ═══ */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: 20,
          overflow: 'hidden',
          boxShadow: '0 6px 24px rgba(0,0,0,0.06)',
          border: '1px solid #E5E7EB',
          margin: '0 12px 14px',
        }}>
          {/* Dark gradient banner with photo */}
          <div style={{
            background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
            padding: '20px 18px',
            display: 'flex', alignItems: 'center', gap: 16,
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', top: -40, right: -20,
              width: 140, height: 140, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)',
            }} />
            <div style={{
              width: 72, height: 72, borderRadius: 20,
              background: '#334155',
              overflow: 'hidden', flexShrink: 0,
              border: '3px solid rgba(255,255,255,0.15)',
              boxShadow: '0 10px 28px rgba(0,0,0,0.4)',
              position: 'relative', zIndex: 1,
            }}>
              <img src="/laxmi-singh2.jpeg" alt="Ms. Laxmi Singh" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0 }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'white', margin: '0 0 2px', letterSpacing: '-0.01em' }}>
                Ms. Laxmi Singh
              </h3>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: 'rgba(59,130,246,0.2)',
                padding: '3px 10px', borderRadius: 10,
                marginBottom: 6,
                border: '1px solid rgba(59,130,246,0.3)'
              }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#60A5FA' }}>PG Diploma in Yoga Education</span>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#94A3B8', fontWeight: 600, marginBottom: 6 }}>
                Yoga Instructor
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span style={{
                  fontSize: '0.7rem', fontWeight: 600, color: '#6EE7B7',
                  letterSpacing: '0.04em',
                }}>
                  Mission100 Verified
                </span>
              </div>
              <p style={{
                fontSize: '0.85rem', color: '#CBD5E1', fontStyle: 'italic',
                margin: '8px 0 0', lineHeight: 1.4,
              }}>
                "Yoga Teaching, Evaluation & Holistic Wellness"
              </p>
            </div>
          </div>

          {/* Details */}
          <div style={{ padding: '16px 18px' }}>
            <div style={{ marginBottom: 14 }}>
              <h4 style={{
                fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                About the Expert
              </h4>
              <p style={{
                fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6,
                margin: 0,
              }}>
                Ms. Laxmi Singh is a certified Yoga Instructor dedicated to promoting physical, mental, and emotional well-being through yoga. She holds a Post Graduation Diploma in Yoga Education and is certified by the Yoga Certification Board in Yoga Teaching and Evaluation. Her approach combines traditional yoga practices with modern wellness techniques to help individuals achieve a healthier and balanced lifestyle.
              </p>
            </div>

            <div style={{ marginBottom: 16 }}>
              <h4 style={{
                fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
                Areas of Clinical Focus
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {['Yoga Teaching', 'Yoga Evaluation', 'Stress Management', 'Holistic Wellness', 'Lifestyle Improvement'].map((focus) => (
                  <span key={focus} style={{
                    padding: '6px 12px', borderRadius: 10,
                    background: 'var(--green-50)',
                    color: 'var(--green-700)',
                    fontSize: '0.72rem', fontWeight: 600,
                    whiteSpace: 'nowrap',
                  }}>
                    {focus}
                  </span>
                ))}
              </div>
            </div>

            <Link to="/register" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '13px 20px',
              background: 'linear-gradient(135deg, #10B981, #059669)',
              color: 'white', borderRadius: 14, fontWeight: 700, fontSize: '0.9rem',
              textDecoration: 'none',
              boxShadow: '0 4px 16px rgba(16,185,129,0.3)',
              transition: 'transform 0.15s',
            }}>
              View Details & Book
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>

        {/* ═══ Priyanka Bhagat — Nutritionist & Weight Loss Expert ═══ */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: 20,
          overflow: 'hidden',
          boxShadow: '0 6px 24px rgba(0,0,0,0.06)',
          border: '1px solid #E5E7EB',
          margin: '0 12px 14px',
        }}>
          {/* Dark gradient banner with photo */}
          <div style={{
            background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
            padding: '20px 18px',
            display: 'flex', alignItems: 'center', gap: 16,
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', top: -40, right: -20,
              width: 140, height: 140, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)',
            }} />
            <div style={{
              width: 72, height: 72, borderRadius: 20,
              background: '#334155',
              overflow: 'hidden', flexShrink: 0,
              border: '3px solid rgba(255,255,255,0.15)',
              boxShadow: '0 10px 28px rgba(0,0,0,0.4)',
              position: 'relative', zIndex: 1,
            }}>
              <img src="/priyanka-bhagat.jpeg" alt="Priyanka Bhagat" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0 }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'white', margin: '0 0 2px', letterSpacing: '-0.01em' }}>
                Priyanka Bhagat
              </h3>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: 'rgba(59,130,246,0.2)',
                padding: '3px 10px', borderRadius: 10,
                marginBottom: 6,
                border: '1px solid rgba(59,130,246,0.3)'
              }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#60A5FA' }}>Certified Nutritionist</span>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#94A3B8', fontWeight: 600, marginBottom: 6 }}>
                Nutritionist & Weight Loss Expert
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span style={{
                  fontSize: '0.7rem', fontWeight: 600, color: '#6EE7B7',
                  letterSpacing: '0.04em',
                }}>
                  Mission100 Verified
                </span>
              </div>
              <p style={{
                fontSize: '0.85rem', color: '#CBD5E1', fontStyle: 'italic',
                margin: '8px 0 0', lineHeight: 1.4,
              }}>
                "Weight Management, Nutrition Counseling & Holistic Wellness"
              </p>
            </div>
          </div>

          {/* Details */}
          <div style={{ padding: '16px 18px' }}>
            <div style={{ marginBottom: 14 }}>
              <h4 style={{
                fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                About the Expert
              </h4>
              <p style={{
                fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6,
                margin: 0,
              }}>
                Priyanka Bhagat is a Nutritionist and Weight Loss Expert with 6 years of experience in the health and wellness industry. She specializes in nutrition counseling, lifestyle modification, weight management, and holistic wellness. With certifications in Principles of Nutrition, Gut Health, Holistic Health, and Integrative Dietetics, she helps clients achieve sustainable health goals through personalized nutrition strategies and evidence-based guidance. She has successfully guided more than 100 clients toward healthier lifestyles through consistent coaching, education, and wellness consultations.
              </p>
            </div>

            <div style={{ marginBottom: 16 }}>
              <h4 style={{
                fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
                Areas of Clinical Focus
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {['Weight Loss Management', 'Nutrition Counseling', 'Lifestyle Modification', 'Holistic Wellness', 'Gut Health', 'Weight Gain Programs', 'Healthy Eating Habits', 'Preventive Healthcare'].map((focus) => (
                  <span key={focus} style={{
                    padding: '6px 12px', borderRadius: 10,
                    background: 'var(--green-50)',
                    color: 'var(--green-700)',
                    fontSize: '0.72rem', fontWeight: 600,
                    whiteSpace: 'nowrap',
                  }}>
                    {focus}
                  </span>
                ))}
              </div>
            </div>

            <Link to="/register" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '13px 20px',
              background: 'linear-gradient(135deg, #10B981, #059669)',
              color: 'white', borderRadius: 14, fontWeight: 700, fontSize: '0.9rem',
              textDecoration: 'none',
              boxShadow: '0 4px 16px rgba(16,185,129,0.3)',
              transition: 'transform 0.15s',
            }}>
              View Details & Book
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>

        {/* ═══ Mr. Aswin — Gym Trainer (Anytime Fitness) ═══ */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: 20,
          overflow: 'hidden',
          boxShadow: '0 6px 24px rgba(0,0,0,0.06)',
          border: '1px solid #E5E7EB',
          margin: '0 12px 14px',
        }}>
          {/* Dark gradient banner with photo */}
          <div style={{
            background: 'linear-gradient(160deg, #0F172A 0%, #1E3A5F 50%, #065F46 100%)',
            padding: '20px 18px',
            display: 'flex', alignItems: 'center', gap: 16,
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', top: -40, right: -20,
              width: 140, height: 140, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)',
            }} />
            <div style={{
              width: 72, height: 72, borderRadius: 20,
              background: '#334155',
              overflow: 'hidden', flexShrink: 0,
              border: '3px solid rgba(255,255,255,0.15)',
              boxShadow: '0 10px 28px rgba(0,0,0,0.4)',
              position: 'relative', zIndex: 1,
            }}>
              <img src="/aswiin.jpeg" alt="Mr. Aswin" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0 }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'white', margin: '0 0 2px', letterSpacing: '-0.01em' }}>
                Mr. Aswin
              </h3>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: 'rgba(59,130,246,0.2)',
                padding: '3px 10px', borderRadius: 10,
                marginBottom: 6,
                border: '1px solid rgba(59,130,246,0.3)'
              }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#60A5FA' }}>Anytime Fitness Coach</span>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#94A3B8', fontWeight: 600, marginBottom: 6 }}>
                Gym Trainer
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span style={{
                  fontSize: '0.7rem', fontWeight: 600, color: '#6EE7B7',
                  letterSpacing: '0.04em',
                }}>
                  Mission100 Verified
                </span>
              </div>
              <p style={{
                fontSize: '0.85rem', color: '#CBD5E1', fontStyle: 'italic',
                margin: '8px 0 0', lineHeight: 1.4,
              }}>
                "Certified Fitness Trainer and Gym Coach with dedicated experience."
              </p>
            </div>
          </div>

          {/* Details */}
          <div style={{ padding: '16px 18px' }}>
            <div style={{ marginBottom: 14 }}>
              <h4 style={{
                fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                About the Expert
              </h4>
              <p style={{
                fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6,
                margin: 0,
              }}>
                Mr. Aswin is a dedicated and compassionate fitness professional. With experience as a Fitness Trainer and Gym Coach at Anytime Fitness, he is committed to providing holistic fitness solutions and comprehensive client care.
              </p>
            </div>

            <div style={{ marginBottom: 16 }}>
              <h4 style={{
                fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
                Areas of Clinical Focus
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {['Strength Training', 'Body Conditioning', 'Weight Management', 'Holistic Fitness', 'Gym Coaching', 'Personal Training', 'Exercise Programming', 'Injury Prevention'].map((focus) => (
                  <span key={focus} style={{
                    padding: '6px 12px', borderRadius: 10,
                    background: 'var(--green-50)',
                    color: 'var(--green-700)',
                    fontSize: '0.72rem', fontWeight: 600,
                    whiteSpace: 'nowrap',
                  }}>
                    {focus}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <h4 style={{
                fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-900)',
                marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                Professional Accreditations
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <span style={{
                  padding: '6px 12px', borderRadius: 10,
                  background: '#EFF6FF', color: '#1D4ED8',
                  fontSize: '0.72rem', fontWeight: 600,
                  border: '1px solid #BFDBFE',
                }}>
                  Certified Gym Trainer and Coach
                </span>
              </div>
            </div>

            <Link to="/register" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '13px 20px',
              background: 'linear-gradient(135deg, #10B981, #059669)',
              color: 'white', borderRadius: 14, fontWeight: 700, fontSize: '0.9rem',
              textDecoration: 'none',
              boxShadow: '0 4px 16px rgba(16,185,129,0.3)',
              transition: 'transform 0.15s',
            }}>
              View Details & Book
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>

        {/* ═══ Bottom CTA ═══ */}
        <div style={{
          margin: '0 12px 12px',
          background: 'linear-gradient(135deg, #0F172A, #1E3A5F)',
          borderRadius: 20,
          padding: '20px 16px',
          textAlign: 'center',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', top: -30, right: -30,
            width: 120, height: 120, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)',
          }} />
          <h3 style={{
            fontSize: '1.2rem', fontWeight: 800, margin: '0 0 8px',
            position: 'relative', zIndex: 1,
          }}>
            Ready to transform your health?
          </h3>
          <p style={{
            fontSize: '0.8rem', color: '#94A3B8', marginBottom: 18,
            position: 'relative', zIndex: 1, lineHeight: 1.5,
          }}>
            Join 10,000+ people already on their wellness journey with Mission100.
          </p>
          <Link to="/register" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '13px 28px',
            background: 'linear-gradient(135deg, #10B981, #059669)',
            color: 'white', borderRadius: 14, fontWeight: 700, fontSize: '0.9rem',
            textDecoration: 'none',
            boxShadow: '0 6px 24px rgba(16,185,129,0.3)',
            position: 'relative', zIndex: 1,
          }}>
            Start Free Now
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>

        {/* ═══ Footer ═══ */}
        <div style={{
          padding: '8px 24px 32px', textAlign: 'center',
          borderTop: '1px solid var(--gray-100)',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            marginBottom: 6,
          }}>
            <img src="/logo.png" alt="Mission100 Logo" style={{ width: 22, height: 22, objectFit: 'contain' }} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--gray-700)' }}>Mission100</span>
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)' }}>
            © {new Date().getFullYear()} Mission100 Health Technologies · v1.0.0
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 8 }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)' }}>Privacy</span>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)' }}>Terms</span>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)' }}>Contact</span>
          </div>
        </div>
      </div>

      {/* Pulse animation keyframes */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.08); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
      `}</style>
    </div>
  );
}
