import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function HealthHub() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('All');
  const tabs = ['All', 'Diet', 'Videos', 'Articles', 'Awareness'];

  return (
    <div className="screen" style={{
      background: '#F3F4F6', // Light gray background common in such feeds
      minHeight: '100%',
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      paddingBottom: 100, // Space for bottom nav
    }}>
      {/* ═══════════════════════════════════════
          HEADER AREA (Sticky)
          ═══════════════════════════════════════ */}
      <div style={{
        background: '#FFFFFF',
        padding: '32px 20px 16px',
        position: 'sticky', top: 0, zIndex: 10,
        borderBottom: '1px solid #E5E7EB'
      }}>
        {/* Top Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
          <div style={{ color: '#E02424', display: 'flex' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 10h-5V5h-4v5H5v4h5v5h4v-5h5v-4z" />
            </svg>
          </div>
          <span style={{ fontSize: '1.1rem', fontWeight: 900, letterSpacing: '-0.02em', color: '#111827' }}>
            MISSION100
          </span>
        </div>

        {/* Title */}
        <h1 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#111827', margin: '0 0 16px' }}>
          HEALTH FEED & WELLNESS
        </h1>

        {/* Filter Chips */}
        <div style={{
          display: 'flex', gap: 8,
          overflowX: 'auto', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch'
        }}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '6px 16px',
                  borderRadius: 20,
                  border: isActive ? 'none' : '1px solid #E5E7EB',
                  background: isActive ? '#3B82F6' : '#FFFFFF',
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
      </div>

      {/* ═══════════════════════════════════════
          FEED CONTENT
          ═══════════════════════════════════════ */}
      <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* 1. VIDEO GUIDE CARD */}
        <div style={{ background: '#FFFFFF', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          {/* Image Area */}
          <div style={{ position: 'relative', width: '100%', height: 200, background: '#E5E7EB' }}>
            <img src="/fitness-thumbnail.png" alt="Fitness video" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{
              position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,0.6)', color: 'white',
              padding: '4px 8px', borderRadius: 6, fontSize: '0.7rem', fontWeight: 600
            }}>
              Fitness
            </div>
            <div style={{
              position: 'absolute', bottom: 12, left: 12, color: 'white', fontSize: '0.8rem', fontWeight: 600, textShadow: '0 1px 2px rgba(0,0,0,0.8)'
            }}>
              ▶ 5:30 min
            </div>
            <button
              onClick={() => navigate('/wellness/fitness')}
              style={{
                position: 'absolute', bottom: 12, right: 12, background: '#3B82F6', color: 'white',
                border: 'none', borderRadius: 20, padding: '6px 16px', fontSize: '0.8rem', fontWeight: 700,
                display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer'
              }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
              Play
            </button>
          </div>
          {/* Content Area */}
          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#111827', flex: 1, paddingRight: 10 }}>
                Video guide: Cardio for Beginners
              </h3>
              <div style={{ background: '#EFF6FF', color: '#2563EB', padding: '4px 8px', borderRadius: 6, fontSize: '0.7rem', fontWeight: 700 }}>
                Fitness
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <img src="/doctor-avatar.png" alt="Dr. Alex Carter" style={{ width: 24, height: 24, borderRadius: 12, objectFit: 'cover' }} />
              <span style={{ fontSize: '0.85rem', color: '#4B5563', fontWeight: 600 }}>Dr. Alex Carter</span>
            </div>
            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #F3F4F6', paddingTop: 12 }}>
              <button onClick={() => { }} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'transparent', border: 'none', color: '#6B7280', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                Like
              </button>
              <button onClick={() => { }} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'transparent', border: 'none', color: '#6B7280', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
                Save
              </button>
              <button onClick={() => { }} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'transparent', border: 'none', color: '#6B7280', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                Share
              </button>
            </div>
          </div>
        </div>

        {/* 2. WELLNESS TIP OF THE DAY CARD */}
        <div style={{ background: '#FFFFFF', borderRadius: 16, padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <img src="/doctor-avatar-female.png" alt="Doctor" style={{ width: 48, height: 48, borderRadius: 24, objectFit: 'cover' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#111827', marginBottom: 4 }}>Wellness Tip of the Day</div>
              <div style={{ fontSize: '0.8rem', color: '#4B5563', lineHeight: 1.4 }}>Stay hydrated! Drink 8 glasses of water daily.</div>
            </div>
            <div style={{ width: 48, height: 48, borderRadius: 24, background: '#ECFEFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {/* Glass of water vector */}
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#38BDF8">
                <path d="M5 2h14v2H5z" opacity="0.3" />
                <path d="M5.5 4l1.5 16h10l1.5-16h-13z" fill="#BAE6FD" opacity="0.5" />
                <path d="M6.2 10l.8 10h10l.8-10H6.2z" />
              </svg>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #F3F4F6', paddingTop: 12 }}>
            <button onClick={() => { }} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'transparent', border: 'none', color: '#6B7280', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
              Share
            </button>
          </div>
        </div>

        {/* 3. ARTICLE CARD */}
        <div style={{ background: '#FFFFFF', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          {/* Image Area */}
          <div style={{ position: 'relative', width: '100%', height: 200, background: '#E5E7EB' }}>
            <img src="/healthy-food-thumbnail.png" alt="Healthy Food" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{
              position: 'absolute', top: 12, right: 12, background: '#22C55E', color: 'white',
              padding: '4px 8px', borderRadius: 6, fontSize: '0.7rem', fontWeight: 700
            }}>
              Nutrition
            </div>
          </div>
          {/* Content Area */}
          <div style={{ padding: 16 }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '1rem', fontWeight: 800, color: '#111827' }}>
              Article: Best Superfoods for Heart Health
            </h3>
            <p style={{ margin: '0 0 12px', fontSize: '0.85rem', color: '#4B5563', lineHeight: 1.4 }}>
              High-quality photo of healthy health, food and octoioic brown ambataive tates and nea...
            </p>
            <div style={{ display: 'inline-block', background: '#F0FDF4', color: '#16A34A', padding: '4px 8px', borderRadius: 6, fontSize: '0.7rem', fontWeight: 700, marginBottom: 16 }}>
              Nutrition
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #F3F4F6', paddingTop: 12 }}>
              <button onClick={() => { }} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'transparent', border: 'none', color: '#6B7280', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                Like
              </button>
              <button onClick={() => { }} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'transparent', border: 'none', color: '#6B7280', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
                Save
              </button>
              <button onClick={() => { }} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'transparent', border: 'none', color: '#6B7280', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                Share
              </button>
            </div>
          </div>
        </div>

        {/* 4. AWARENESS CAMPAIGN CARD */}
        <div style={{ background: '#F3E8FF', borderRadius: 16, padding: 16, border: '1px solid #E9D5FF' }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <div style={{ color: '#9333EA' }}>
              {/* Ribbon SVG */}
              <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C9.5 2 7.5 4 7.5 6.5C7.5 10 12 15 12 15C12 15 16.5 10 16.5 6.5C16.5 4 14.5 2 12 2ZM11 16L7 22H11L12 20.5L13 22H17L13 16C12.7 16.2 12.4 16.4 12 16.4C11.6 16.4 11.3 16.2 11 16Z" />
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ margin: '0 0 8px', fontSize: '1rem', fontWeight: 800, color: '#111827' }}>
                Awareness Campaign: Breast Cancer Screenings
              </h3>
              <button onClick={() => navigate('/health')} style={{ background: '#3B82F6', color: '#FFFFFF', border: 'none', borderRadius: 6, padding: '6px 12px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', marginBottom: 12 }}>
                Learn More
              </button>
            </div>
            <div style={{ color: '#3B82F6' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            </div>
          </div>
          <div style={{ display: 'inline-block', background: '#E9D5FF', color: '#7E22CE', padding: '4px 8px', borderRadius: 6, fontSize: '0.7rem', fontWeight: 700 }}>
            Awareness
          </div>
        </div>

        {/* 5. DAILY DIET PLAN DASHBOARD */}
        <div style={{ background: '#FFFFFF', borderRadius: 16, padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '1rem', fontWeight: 800, color: '#111827', textTransform: 'uppercase' }}>
            DAILY DIET PLAN
          </h3>

          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            <div style={{ background: '#EFF6FF', color: '#1E3A8A', padding: '6px 16px', borderRadius: 20, fontSize: '0.85rem', fontWeight: 700 }}>Breakfast</div>
            <div style={{ background: '#EFF6FF', color: '#1E3A8A', padding: '6px 16px', borderRadius: 20, fontSize: '0.85rem', fontWeight: 700 }}>Lunch</div>
            <div style={{ background: '#EFF6FF', color: '#1E3A8A', padding: '6px 16px', borderRadius: 20, fontSize: '0.85rem', fontWeight: 700 }}>Dinner</div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#374151', marginBottom: 8 }}>Hydration tracker</div>
            <div style={{ width: '100%', height: 12, background: '#E5E7EB', borderRadius: 6, overflow: 'hidden' }}>
              <div style={{ width: '70%', height: '100%', background: '#3B82F6', borderRadius: 6 }}></div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTop: '1px solid #F3F4F6' }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#4B5563', maxWidth: '60%' }}>
              Calorie tracking and Nutrition Score (85/100)
            </div>
            {/* Circular Progress (CSS approximate) */}
            <div style={{ width: 48, height: 48, borderRadius: 24, border: '4px solid #BBF7D0', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
              {/* Green active stroke could be SVG, keeping it simple with border trick or pure CSS */}
              <svg width="48" height="48" viewBox="0 0 48 48" style={{ position: 'absolute', top: -4, left: -4, transform: 'rotate(-90deg)' }}>
                <circle cx="24" cy="24" r="22" fill="none" stroke="#22C55E" strokeWidth="4" strokeDasharray="138" strokeDashoffset="20"></circle>
              </svg>
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#16A34A', zIndex: 1 }}>85<span style={{ fontSize: '0.5rem' }}>/100</span></div>
            </div>
          </div>
        </div>

        {/* 6. WEIGHT MANAGEMENT */}
        <div style={{ background: '#FFFFFF', borderRadius: 16, padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '1rem', fontWeight: 800, color: '#111827', textTransform: 'uppercase' }}>
            WEIGHT MANAGEMENT
          </h3>

          <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#374151', marginBottom: 8 }}>Weight Tracker</div>
              {/* Fake Graph */}
              <div style={{ height: 60, width: '100%', position: 'relative' }}>
                <svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none">
                  <path d="M0 30 Q 15 20 30 35 T 60 25 T 100 15 L 100 40 L 0 40 Z" fill="#DCFCE7" />
                  <path d="M0 30 Q 15 20 30 35 T 60 25 T 100 15" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#374151', marginBottom: 8 }}>Goal Setting</div>
              <div style={{ background: '#F3F4F6', borderRadius: 8, padding: 12 }}>
                <div style={{ fontSize: '0.8rem', color: '#4B5563', marginBottom: 4 }}>Goal: <span style={{ fontWeight: 800, color: '#111827' }}>70kg</span></div>
                <div style={{ fontSize: '0.8rem', color: '#4B5563' }}>Current: <span style={{ fontWeight: 800, color: '#111827' }}>73kg</span></div>
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: 16 }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#111827', marginBottom: 8 }}>BMI Calculator</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#111827', marginBottom: 4 }}>AI Recommendations</div>
            <ul style={{ margin: 0, paddingLeft: 20, color: '#4B5563', fontSize: '0.85rem' }}>
              <li>"Increase protein intake"</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}
