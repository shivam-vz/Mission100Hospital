import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const BLOOD_GROUPS = [
  'A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE',
  'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE',
] as const;

const GENDERS = ['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'] as const;

interface EditForm {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  height: string;
  weight: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  emergencyContact: string;
  emergencyPhone: string;
}

export default function Profile() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const profile = user?.profile;
  const firstName = profile?.firstName || '';
  const lastName = profile?.lastName || '';
  const displayName = firstName ? `${firstName} ${lastName}`.trim().toUpperCase() : user?.email?.split('@')[0].toUpperCase() || 'USER';

  const [form, setForm] = useState<EditForm>({
    firstName: profile?.firstName || '',
    lastName: profile?.lastName || '',
    dateOfBirth: profile?.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().split('T')[0] : '',
    gender: profile?.gender || '',
    bloodGroup: profile?.bloodGroup || '',
    height: profile?.height?.toString() || '',
    weight: profile?.weight?.toString() || '',
    phone: (user as any)?.phone || '',
    address: profile?.address || '',
    city: profile?.city || '',
    state: profile?.state || '',
    pincode: profile?.pincode || '',
    emergencyContact: profile?.emergencyContact || '',
    emergencyPhone: profile?.emergencyPhone || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
    setSuccess('');
  };

  const handleEdit = () => {
    // Reset form to current user data when entering edit mode
    setForm({
      firstName: profile?.firstName || '',
      lastName: profile?.lastName || '',
      dateOfBirth: profile?.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().split('T')[0] : '',
      gender: profile?.gender || '',
      bloodGroup: profile?.bloodGroup || '',
      height: profile?.height?.toString() || '',
      weight: profile?.weight?.toString() || '',
      phone: (user as any)?.phone || '',
      address: profile?.address || '',
      city: profile?.city || '',
      state: profile?.state || '',
      pincode: profile?.pincode || '',
      emergencyContact: profile?.emergencyContact || '',
      emergencyPhone: profile?.emergencyPhone || '',
    });
    setEditing(true);
    setError('');
    setSuccess('');
  };

  const handleCancel = () => {
    setEditing(false);
    setError('');
    setSuccess('');
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const payload: Record<string, unknown> = {
        firstName: form.firstName,
        lastName: form.lastName,
        gender: form.gender || undefined,
        bloodGroup: form.bloodGroup || undefined,
        address: form.address || undefined,
        city: form.city || undefined,
        state: form.state || undefined,
        pincode: form.pincode || undefined,
        emergencyContact: form.emergencyContact || undefined,
        emergencyPhone: form.emergencyPhone || undefined,
      };
      if (form.dateOfBirth) payload.dateOfBirth = new Date(form.dateOfBirth).toISOString();
      if (form.height) payload.height = Number(form.height);
      if (form.weight) payload.weight = Number(form.weight);

      await api.updateProfile(payload);
      await refreshUser();
      setSuccess('Profile updated successfully!');
      setEditing(false);
    } catch (err: any) {
      setError(err?.message || 'Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 14px',
    borderRadius: 12,
    border: '1px solid #E2E8F0',
    fontSize: '0.95rem',
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    background: '#F8FAFC',
    color: '#111827',
    outline: 'none',
    boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '0.8rem',
    fontWeight: 700,
    color: '#64748B',
    marginBottom: 4,
    display: 'block',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  };

  return (
    <div className="screen" style={{
      background: '#F8FAFC',
      minHeight: '100%',
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      paddingBottom: 100,
      position: 'relative'
    }}>
      {/* ═══════════════════════════════════════
          HEADER AREA
          ═══════════════════════════════════════ */}
      <div style={{ padding: '32px 20px 16px' }}>
        {/* Top Logo & Bell */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ color: '#E02424', display: 'flex' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 10h-5V5h-4v5H5v4h5v5h4v-5h5v-4z" />
              </svg>
            </div>
            <span style={{ fontSize: '1.15rem', fontWeight: 900, letterSpacing: '-0.02em', color: '#111827' }}>
              MISSION100
            </span>
          </div>
          <button onClick={() => navigate('/dashboard')} style={{ background: 'transparent', border: 'none', color: '#4B5563', cursor: 'pointer', display: 'flex', position: 'relative' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            <div style={{ position: 'absolute', top: 2, right: 3, width: 8, height: 8, background: '#EF4444', borderRadius: 4, border: '2px solid #F8FAFC' }}></div>
          </button>
        </div>

        {/* Profile Identity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 32, padding: 3,
            background: 'linear-gradient(135deg, #FDE047, #F59E0B)',
            boxShadow: '0 4px 15px rgba(245, 158, 11, 0.4)'
          }}>
            <img
              src={profile?.avatarUrl || '/user-avatar.png'}
              alt={displayName}
              style={{ width: '100%', height: '100%', borderRadius: 32, objectFit: 'cover', border: '2px solid white' }}
            />
          </div>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#111827', margin: 0 }}>
              {displayName}
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#64748B' }}>{user?.email}</p>
          </div>
        </div>

        {/* Edit/Save Buttons */}
        {!editing ? (
          <button onClick={handleEdit} style={{
            width: '100%',
            background: 'linear-gradient(to right, #1E3A8A, #2563EB, #1E3A8A)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 24,
            padding: '12px 0',
            fontSize: '1rem',
            fontWeight: 700,
            boxShadow: '0 8px 20px rgba(37, 99, 235, 0.3)',
            cursor: 'pointer',
            marginBottom: 32
          }}>
            Edit Profile
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
            <button onClick={handleCancel} style={{
              flex: 1,
              background: '#F1F5F9',
              color: '#475569',
              border: '1px solid #E2E8F0',
              borderRadius: 24,
              padding: '12px 0',
              fontSize: '0.95rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}>
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving} style={{
              flex: 2,
              background: 'linear-gradient(to right, #059669, #10B981, #059669)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 24,
              padding: '12px 0',
              fontSize: '0.95rem',
              fontWeight: 700,
              boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)',
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.7 : 1,
            }}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}

        {/* Error / Success messages */}
        {error && (
          <div style={{
            background: '#FEF2F2', color: '#DC2626', padding: '10px 16px',
            borderRadius: 12, fontSize: '0.85rem', fontWeight: 600, marginBottom: 20,
            border: '1px solid #FECACA',
          }}>{error}</div>
        )}
        {success && (
          <div style={{
            background: '#F0FDF4', color: '#16A34A', padding: '10px 16px',
            borderRadius: 12, fontSize: '0.85rem', fontWeight: 600, marginBottom: 20,
            border: '1px solid #BBF7D0',
          }}>{success}</div>
        )}

        {/* ─── EDIT FORM ─── */}
        {editing && (
          <div style={{
            background: '#FFFFFF',
            borderRadius: 20,
            padding: '20px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.04)',
            marginBottom: 32,
          }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#111827', margin: '0 0 16px' }}>
              Personal Information
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>First Name</label>
                <input name="firstName" value={form.firstName} onChange={handleChange} style={inputStyle} placeholder="First name" />
              </div>
              <div>
                <label style={labelStyle}>Last Name</label>
                <input name="lastName" value={form.lastName} onChange={handleChange} style={inputStyle} placeholder="Last name" />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
              <div>
                <label style={labelStyle}>Date of Birth</label>
                <input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Gender</label>
                <select name="gender" value={form.gender} onChange={handleChange} style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="">Select...</option>
                  {GENDERS.map(g => <option key={g} value={g}>{g.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
              <div>
                <label style={labelStyle}>Blood Group</label>
                <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange} style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="">Select...</option>
                  {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Phone</label>
                <input name="phone" value={form.phone} onChange={handleChange} style={inputStyle} placeholder="+91..." />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
              <div>
                <label style={labelStyle}>Height (cm)</label>
                <input name="height" type="number" value={form.height} onChange={handleChange} style={inputStyle} placeholder="e.g. 170" />
              </div>
              <div>
                <label style={labelStyle}>Weight (kg)</label>
                <input name="weight" type="number" value={form.weight} onChange={handleChange} style={inputStyle} placeholder="e.g. 65" />
              </div>
            </div>

            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#111827', margin: '20px 0 12px' }}>
              Address
            </h3>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>Address</label>
              <input name="address" value={form.address} onChange={handleChange} style={inputStyle} placeholder="Street address" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>City</label>
                <input name="city" value={form.city} onChange={handleChange} style={inputStyle} placeholder="City" />
              </div>
              <div>
                <label style={labelStyle}>State</label>
                <input name="state" value={form.state} onChange={handleChange} style={inputStyle} placeholder="State" />
              </div>
              <div>
                <label style={labelStyle}>Pincode</label>
                <input name="pincode" value={form.pincode} onChange={handleChange} style={inputStyle} placeholder="6 digits" maxLength={6} />
              </div>
            </div>

            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#111827', margin: '20px 0 12px' }}>
              Emergency Contact
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Contact Name</label>
                <input name="emergencyContact" value={form.emergencyContact} onChange={handleChange} style={inputStyle} placeholder="Name" />
              </div>
              <div>
                <label style={labelStyle}>Contact Phone</label>
                <input name="emergencyPhone" value={form.emergencyPhone} onChange={handleChange} style={inputStyle} placeholder="+91..." />
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════
            PREMIUM CARDS (only when not editing)
            ═══════════════════════════════════════ */}
        {!editing && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 40 }}>

              {/* Card 1: Medical History */}
              <Link to="/records" style={{ textDecoration: 'none', display: 'block' }}>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: 30,
                  padding: '12px 20px',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  border: '1px solid rgba(234, 179, 8, 0.2)',
                  boxShadow: '0 8px 20px rgba(234, 179, 8, 0.08)',
                  cursor: 'pointer'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 20, background: '#ECFEFF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0F766E' }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <path d="M14 2v6h6"></path>
                        <path d="M12 18v-6"></path>
                        <path d="M9 15h6"></path>
                      </svg>
                    </div>
                    <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0F766E' }}>Medical History</span>
                  </div>
                  <div style={{ color: '#94A3B8', display: 'flex' }}>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                      <circle cx="9" cy="7" r="4"></circle>
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                    </svg>
                  </div>
                </div>
              </Link>

              {/* Card 2: Prescriptions */}
              <Link to="/prescriptions" style={{ textDecoration: 'none', display: 'block' }}>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: 30,
                  padding: '12px 20px',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  border: '1px solid rgba(234, 179, 8, 0.2)',
                  boxShadow: '0 8px 20px rgba(234, 179, 8, 0.08)',
                  cursor: 'pointer'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 20, background: '#ECFEFF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0F766E' }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M10.5 20.5l-6-6a4.5 4.5 0 0 1 6.5-6.5l6 6a4.5 4.5 0 0 1-6.5 6.5z"></path>
                        <line x1="14" y1="9.5" x2="9.5" y2="14"></line>
                      </svg>
                    </div>
                    <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0F766E' }}>Prescriptions</span>
                  </div>
                  <div style={{ color: '#94A3B8', display: 'flex', alignItems: 'center', position: 'relative' }}>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="7" y="7" width="10" height="14" rx="2" ry="2"></rect>
                      <path d="M6 3h12v4H6z"></path>
                    </svg>
                    <div style={{ position: 'absolute', right: 0, bottom: 2, fontSize: '0.6rem', fontWeight: 900, color: '#38BDF8' }}>Rx</div>
                  </div>
                </div>
              </Link>

              {/* Card 3: Health Hub */}
              <Link to="/health" style={{ textDecoration: 'none', display: 'block' }}>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: 30,
                  padding: '12px 20px',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  border: '1px solid rgba(234, 179, 8, 0.4)',
                  boxShadow: '0 8px 25px rgba(234, 179, 8, 0.15)',
                  cursor: 'pointer'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 20, background: '#ECFEFF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0F766E' }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
                      </svg>
                    </div>
                    <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0F766E' }}>Health Hub</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontSize: '0.5rem', color: '#64748B', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', lineHeight: 1.1 }}>
                      <span>Blood Pressure</span>
                      <span style={{ fontWeight: 800, color: '#0F766E' }}>120/80</span>
                    </div>
                    <svg width="40" height="24" viewBox="0 0 40 24" fill="none">
                      <path d="M0 20 L 10 10 L 20 15 L 30 5 L 40 12" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M0 24 L 10 14 L 20 19 L 30 9 L 40 16" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div style={{ width: 24, height: 24, borderRadius: 12, border: '2px solid #22C55E', borderTopColor: '#EF4444', borderRightColor: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.5rem', fontWeight: 800, color: '#111827', transform: 'rotate(-45deg)' }}>
                      <span style={{ transform: 'rotate(45deg)' }}>85</span>
                    </div>
                  </div>
                </div>
              </Link>

              {/* Card 4: Privacy & Security */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(10px)',
                borderRadius: 30,
                padding: '12px 20px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                border: '1px solid rgba(234, 179, 8, 0.2)',
                boxShadow: '0 8px 20px rgba(234, 179, 8, 0.08)',
                cursor: 'pointer'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 20, background: '#ECFEFF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0F766E' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    </svg>
                  </div>
                  <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0F766E' }}>Privacy & Security</span>
                </div>
                <div style={{ color: '#94A3B8', display: 'flex' }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    <rect x="9" y="11" width="6" height="4" rx="1" ry="1"></rect>
                    <path d="M10 11V9a2 2 0 0 1 4 0v2"></path>
                  </svg>
                </div>
              </div>

            </div>

            {/* ═══════════════════════════════════════
                ACCOUNT & MORE
                ═══════════════════════════════════════ */}
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#111827', margin: '0 0 16px', paddingLeft: 8 }}>
              Account & More
            </h3>

            <div style={{
              background: '#FFFFFF',
              borderRadius: 20,
              boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
              overflow: 'hidden'
            }}>
              {/* Item 1: Help & Support */}
              <div onClick={() => navigate('/dashboard')} style={{
                display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px',
                borderBottom: '1px solid #F3F4F6', cursor: 'pointer'
              }}>
                <div style={{ width: 36, height: 36, borderRadius: 18, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563EB' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                  </svg>
                </div>
                <span style={{ fontSize: '1rem', fontWeight: 600, color: '#111827' }}>Help & Support</span>
              </div>

              {/* Item 2: Terms & Conditions */}
              <div onClick={() => navigate('/dashboard')} style={{
                display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px',
                borderBottom: '1px solid #F3F4F6', cursor: 'pointer'
              }}>
                <div style={{ width: 36, height: 36, borderRadius: 18, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563EB' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                    <polyline points="10 9 9 9 8 9"></polyline>
                  </svg>
                </div>
                <span style={{ fontSize: '1rem', fontWeight: 600, color: '#111827' }}>Terms & Conditions</span>
              </div>

              {/* Item 3: Logout */}
              <div onClick={handleLogout} style={{
                display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', cursor: 'pointer'
              }}>
                <div style={{ width: 36, height: 36, borderRadius: 18, background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#EF4444' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path>
                    <line x1="12" y1="2" x2="12" y2="12"></line>
                  </svg>
                </div>
                <span style={{ fontSize: '1rem', fontWeight: 600, color: '#EF4444' }}>Logout</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
