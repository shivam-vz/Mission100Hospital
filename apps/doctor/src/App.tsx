// ═══════════════════════════════════════════════════
// Mission100 — Doctor Panel App
// ═══════════════════════════════════════════════════

import { useState, useEffect, createContext, useContext, ReactNode, useCallback, useRef } from 'react';
import { Routes, Route, Navigate, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
// Dynamic loader for Zoom Embedded SDK
const loadZoomSDK = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if ((window as any).ZoomMtgEmbedded) {
      resolve((window as any).ZoomMtgEmbedded);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://source.zoom.us/3.1.6/lib/ZoomMtgEmbedded.js';
    script.onload = () => {
      if ((window as any).ZoomMtgEmbedded) {
        resolve((window as any).ZoomMtgEmbedded);
      } else {
        reject(new Error('Zoom SDK loaded but not found on window'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load Zoom SDK script'));
    document.head.appendChild(script);
  });
};
import api from './services/api';
import { formatTime, formatDate, formatCurrency } from '@mission100/utils';

// ─── Auth Context ───
interface DoctorUser { id: string; email: string; role: string; profile?: any; doctor?: any; }
const AuthCtx = createContext<{ user: DoctorUser | null; login: (e: string, p: string) => Promise<void>; logout: () => void; loading: boolean }>({ user: null, login: async () => { }, logout: () => { }, loading: true });
function useAuth() { return useContext(AuthCtx); }

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DoctorUser | null>(() => { const s = localStorage.getItem('user'); return s ? JSON.parse(s) : null; });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = localStorage.getItem('accessToken');
    if (t) { api.getMe().then(r => { setUser(r.data); localStorage.setItem('user', JSON.stringify(r.data)); }).catch(() => { localStorage.clear(); setUser(null); }).finally(() => setLoading(false)); }
    else setLoading(false);
  }, []);
  const login = useCallback(async (email: string, password: string) => {
    const r = await api.login(email, password);
    if (r.data.user.role !== 'DOCTOR' && r.data.user.role !== 'ADMIN' && r.data.user.role !== 'SUPER_ADMIN') { throw new Error('Access denied. Doctor account required.'); }
    localStorage.setItem('accessToken', r.data.accessToken); localStorage.setItem('refreshToken', r.data.refreshToken); localStorage.setItem('user', JSON.stringify(r.data.user));
    setUser(r.data.user);
  }, []);
  const logout = useCallback(() => { try { api.logout(); } catch { } localStorage.clear(); setUser(null); }, []);
  return <AuthCtx.Provider value={{ user, login, logout, loading }}>{children}</AuthCtx.Provider>;
}

// ─── Layout ───
function DoctorLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navItems = [
    { path: '/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/queue', icon: '👥', label: 'Patient Queue' },
    { path: '/consultations', icon: '💬', label: 'Consultations' },
    { path: '/prescriptions', icon: '📝', label: 'Prescriptions' },
    { path: '/schedule', icon: '📅', label: 'My Schedule' },
    { path: '/patients', icon: '🏥', label: 'My Patients' },
    { path: '/profile', icon: '👤', label: 'Profile' },
  ];
  const initials = user?.profile ? `${user.profile.firstName?.[0] || ''}${user.profile.lastName?.[0] || ''}` : '?';
  return (
    <div className="app-layout">
      <aside className="app-sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon" style={{ background: 'linear-gradient(135deg, #6366f1, #0d9488)' }}>D</div>
          <h1 style={{ background: 'linear-gradient(135deg, #6366f1, #0d9488)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Doctor Panel</h1>
        </div>
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Menu</div>
          {navItems.map(item => (
            <NavLink key={item.path} to={item.path} className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">{item.icon}</span><span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div style={{ padding: 'var(--space-4)', borderTop: '1px solid var(--border-color)' }}>
          <button className="sidebar-nav-item" onClick={logout} style={{ color: 'var(--color-danger)' }}>
            <span className="nav-icon">🚪</span><span>Logout</span>
          </button>
        </div>
      </aside>
      <div className="app-main">
        <header className="app-header">
          <h2 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700 }}>{navItems.find(n => n.path === location.pathname)?.label || 'Doctor Panel'}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <button className="btn-ghost btn-icon">🔔</button>
            <div className="avatar">{initials}</div>
          </div>
        </header>
        <main className="app-content animate-fade-in"><Outlet /></main>
      </div>
    </div>
  );
}

// ─── Dashboard ───
function DoctorDashboard() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await api.getDoctorDashboard();
      setDashboard(res.data);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-12)' }}><div className="spinner" /></div>;
  if (error) return <div className="card" style={{ padding: 'var(--space-6)', textAlign: 'center', color: 'var(--color-danger)' }}><p>{error}</p><button className="btn btn-outline btn-sm" onClick={fetchDashboard} style={{ marginTop: 'var(--space-3)' }}>Retry</button></div>;

  const todayApps = dashboard?.todayAppointments || [];
  const completedToday = todayApps.filter((a: any) => a.status === 'COMPLETED').length;
  const inProgress = todayApps.filter((a: any) => a.status === 'IN_PROGRESS').length;

  return (
    <div className="animate-slide-up">
      <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, marginBottom: 'var(--space-6)' }}>Doctor Dashboard 👨‍⚕️</h1>
      <div className="kpi-grid">
        <div className="kpi-card"><div className="kpi-icon blue">📅</div><div className="kpi-content"><h3>Today's Appointments</h3><div className="kpi-value">{todayApps.length}</div><div className="kpi-change" style={{ color: 'var(--text-tertiary)' }}>{inProgress} in progress</div></div></div>
        <div className="kpi-card"><div className="kpi-icon green">✅</div><div className="kpi-content"><h3>Completed</h3><div className="kpi-value">{completedToday}</div><div className="kpi-change" style={{ color: 'var(--text-tertiary)' }}>today</div></div></div>
        <div className="kpi-card"><div className="kpi-icon purple">👥</div><div className="kpi-content"><h3>Total Patients</h3><div className="kpi-value">{dashboard?.totalPatients || 0}</div><div className="kpi-change" style={{ color: 'var(--text-tertiary)' }}>all time</div></div></div>
        <div className="kpi-card"><div className="kpi-icon orange">💰</div><div className="kpi-content"><h3>Monthly Revenue</h3><div className="kpi-value">{formatCurrency(dashboard?.monthlyRevenue || 0)}</div><div className="kpi-change" style={{ color: 'var(--text-tertiary)' }}>⭐ {dashboard?.rating?.toFixed(1) || '0.0'} rating</div></div></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-4)' }}>Today's Queue</h3>
          {todayApps.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', padding: 'var(--space-4)', textAlign: 'center' }}>No appointments today.</p>
          ) : (
            todayApps.slice(0, 5).map((a: any, i: number) => {
              const name = a.patientId?.profile?.firstName ? `${a.patientId.profile.firstName} ${a.patientId.profile.lastName || ''}` : a.patientId?.email || 'Patient';
              return (
                <div key={a._id || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3)', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                    <div className="avatar avatar-sm" style={{ background: `hsl(${i * 120}, 60%, 50%)` }}>{name[0]}</div>
                    <div><div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{name}</div><div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>{formatTime(a.startTime)} • {a.type || 'OFFLINE'}</div></div>
                  </div>
                  <span className={`badge ${a.status === 'IN_PROGRESS' ? 'badge-purple' : a.status === 'CONFIRMED' ? 'badge-blue' : a.status === 'COMPLETED' ? 'badge-green' : 'badge-yellow'}`}>{a.status.replace('_', ' ')}</span>
                </div>
              );
            })
          )}
        </div>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-4)' }}>Recent Reviews</h3>
          {(!dashboard?.recentReviews || dashboard.recentReviews.length === 0) ? (
            <p style={{ color: 'var(--text-secondary)', padding: 'var(--space-4)', textAlign: 'center' }}>No reviews yet.</p>
          ) : (
            dashboard.recentReviews.slice(0, 5).map((r: any, i: number) => (
              <div key={r._id || i} style={{ padding: 'var(--space-3)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{r.patientId?.profile?.firstName || 'Patient'}</span><span style={{ color: 'var(--color-warning)' }}>{'⭐'.repeat(r.rating || 0)}</span></div>
                {r.comment && <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', marginTop: 4 }}>{r.comment}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Patient Queue ───
function PatientQueue() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchQueue = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const today = new Date().toISOString().split('T')[0];
      const [apptRes, consRes] = await Promise.all([
        api.getAppointments({ date: today }),
        api.getMyConsultations(),
      ]);
      setAppointments(apptRes.data || []);
      setConsultations(consRes.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load queue');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchQueue(); }, [fetchQueue]);

  const handleStartConsultation = async (appointment: any) => {
    try {
      // Find or create consultation
      const consultation = consultations.find((c: any) => c.appointmentId?._id === appointment._id);
      if (consultation) {
        await api.startConsultation(consultation._id);
      }
      fetchQueue();
    } catch (err: any) {
      alert(err.message || 'Failed to start consultation');
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-12)' }}><div className="spinner" /></div>;
  if (error) return <div className="card" style={{ padding: 'var(--space-6)', textAlign: 'center', color: 'var(--color-danger)' }}><p>{error}</p><button className="btn btn-outline btn-sm" onClick={fetchQueue} style={{ marginTop: 'var(--space-3)' }}>Retry</button></div>;

  return (
    <div className="animate-slide-up">
      <div className="page-header"><div><h1 className="page-title">Patient Queue</h1><p className="page-subtitle">Today's patient appointments in order</p></div></div>
      <div className="table-container">
        <table className="table">
          <thead><tr><th>#</th><th>Patient</th><th>Time</th><th>Type</th><th>Reason</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {appointments.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-secondary)' }}>No appointments today.</td></tr>
            ) : (
              appointments.map((a, i) => {
                const name = a.patientId?.profile?.firstName ? `${a.patientId.profile.firstName} ${a.patientId.profile.lastName || ''}` : (a.patientId?.email || 'Patient');
                return (
                  <tr key={a._id || i}>
                    <td style={{ fontWeight: 600 }}>{i + 1}</td>
                    <td>{name}</td>
                    <td>{formatTime(a.startTime)}</td>
                    <td><span className={`badge ${a.type === 'ONLINE' ? 'badge-blue' : 'badge-purple'}`}>{a.type}</span></td>
                    <td>{a.reason || '-'}</td>
                    <td><span className={`badge ${a.status === 'IN_PROGRESS' ? 'badge-purple' : a.status === 'CONFIRMED' ? 'badge-blue' : a.status === 'COMPLETED' ? 'badge-green' : 'badge-yellow'}`}>{a.status.replace('_', ' ')}</span></td>
                    <td style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
                      {a.status === 'CONFIRMED' ? <button className="btn btn-primary btn-sm" onClick={() => handleStartConsultation(a)}>Start</button>
                        : a.status === 'IN_PROGRESS' ? <button className="btn btn-outline btn-sm">In Progress</button>
                          : <span style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-xs)' }}>—</span>}
                      {a.type === 'ONLINE' && (a.status === 'CONFIRMED' || a.status === 'IN_PROGRESS') && (
                        <a href={`/video-call?appointmentId=${a._id}&doctorId=${a.doctorId || a.doctorId?._id || ''}&patientId=${a.patientId?._id || ''}&doctorName=Doctor`} className="btn btn-sm" style={{ background: '#2D8CFF', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 'var(--font-size-xs)', textDecoration: 'none' }}>📹 Join Call</a>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Consultations ───
function Consultations() {
  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchConsultations = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await api.getMyConsultations();
      setConsultations(res.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load consultations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchConsultations(); }, [fetchConsultations]);

  const handleStart = async (id: string) => {
    try { await api.startConsultation(id); fetchConsultations(); } catch (err: any) { alert(err.message); }
  };

  const handleEnd = async (id: string) => {
    if (!confirm('End this consultation?')) return;
    try { await api.endConsultation(id); fetchConsultations(); } catch (err: any) { alert(err.message); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-12)' }}><div className="spinner" /></div>;
  if (error) return <div className="card" style={{ padding: 'var(--space-6)', textAlign: 'center', color: 'var(--color-danger)' }}><p>{error}</p><button className="btn btn-outline btn-sm" onClick={fetchConsultations} style={{ marginTop: 'var(--space-3)' }}>Retry</button></div>;

  return (
    <div className="animate-slide-up">
      <div className="page-header"><div><h1 className="page-title">Consultations</h1><p className="page-subtitle">Manage active and past consultations</p></div></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {consultations.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-secondary)' }}>No consultations found.</div>
        ) : (
          consultations.map((c, i) => {
            const appt = c.appointmentId || {};
            const name = appt?.patientId?.profile?.firstName ? `${appt.patientId.profile.firstName} ${appt.patientId.profile.lastName || ''}` : (appt?.patientId?.email || 'Patient');
            const dateStr = appt?.date ? formatDate(new Date(appt.date).toISOString()) : '';
            const timeStr = appt?.startTime ? formatTime(appt.startTime) : '';
            return (
              <div key={c._id || i} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                  <div className="avatar" style={{ background: `hsl(${i * 100}, 60%, 50%)` }}>{name[0]}</div>
                  <div>
                    <h4 style={{ fontWeight: 600 }}>{name}</h4>
                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>{dateStr}{timeStr ? ` • ${timeStr}` : ''}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  {c.aiSummary && <span className="badge badge-teal">🤖 AI Summary</span>}
                  <span className={`badge ${c.status === 'IN_PROGRESS' ? 'badge-purple' : c.status === 'WAITING' ? 'badge-yellow' : c.status === 'COMPLETED' ? 'badge-green' : 'badge-gray'}`}>{c.status.replace('_', ' ')}</span>
                  {c.status === 'IN_PROGRESS' && <button className="btn btn-danger btn-sm" onClick={() => handleEnd(c._id)}>End</button>}
                  {c.status === 'WAITING' && <button className="btn btn-primary btn-sm" onClick={() => handleStart(c._id)}>Start</button>}
                  {c.status === 'COMPLETED' && <button className="btn btn-ghost btn-sm" onClick={() => {/* view details */ }}>View</button>}
                  {(c.status === 'IN_PROGRESS' || c.status === 'WAITING') && appt?.type === 'ONLINE' && (
                    <a href={`/video-call?appointmentId=${appt._id || ''}&doctorId=${appt.doctorId?._id || appt.doctorId || ''}&patientId=${appt.patientId?._id || ''}&doctorName=Doctor`} className="btn btn-sm" style={{ background: '#2D8CFF', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 'var(--font-size-xs)', textDecoration: 'none' }}>📹 Join Call</a>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ─── Prescriptions ───
function PrescriptionWriter() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);

  // New prescription form state
  const [formPatientId, setFormPatientId] = useState('');
  const [formDiagnosis, setFormDiagnosis] = useState('');
  const [formMedicines, setFormMedicines] = useState([{ name: '', dosage: '', frequency: '', duration: '' }]);
  const [formNotes, setFormNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPrescriptions = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await api.getPrescriptions();
      setPrescriptions(res.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load prescriptions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPrescriptions(); }, [fetchPrescriptions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPatientId || !formDiagnosis || formMedicines.some(m => !m.name)) {
      alert('Please fill in all required fields.');
      return;
    }
    setSubmitting(true);
    try {
      await api.createPrescription({
        patientId: formPatientId,
        diagnosis: formDiagnosis,
        medicines: formMedicines.filter(m => m.name),
        notes: formNotes,
      });
      setShowNewForm(false);
      resetForm();
      fetchPrescriptions();
    } catch (err: any) {
      alert(err.message || 'Failed to create prescription');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormPatientId('');
    setFormDiagnosis('');
    setFormMedicines([{ name: '', dosage: '', frequency: '', duration: '' }]);
    setFormNotes('');
  };

  const addMedicineRow = () => setFormMedicines([...formMedicines, { name: '', dosage: '', frequency: '', duration: '' }]);
  const removeMedicineRow = (idx: number) => setFormMedicines(formMedicines.filter((_, i) => i !== idx));
  const updateMedicine = (idx: number, field: string, value: string) => {
    const updated = [...formMedicines];
    (updated[idx] as any)[field] = value;
    setFormMedicines(updated);
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-12)' }}><div className="spinner" /></div>;
  if (error) return <div className="card" style={{ padding: 'var(--space-6)', textAlign: 'center', color: 'var(--color-danger)' }}><p>{error}</p><button className="btn btn-outline btn-sm" onClick={fetchPrescriptions} style={{ marginTop: 'var(--space-3)' }}>Retry</button></div>;

  return (
    <div className="animate-slide-up">
      <div className="page-header"><div><h1 className="page-title">Prescriptions</h1><p className="page-subtitle">Write and manage prescriptions</p></div><button className="btn btn-primary" onClick={() => setShowNewForm(!showNewForm)}>{showNewForm ? 'Cancel' : '+ New Prescription'}</button></div>

      {showNewForm && (
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-4)' }}>New Prescription</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group"><label className="form-label">Patient ID</label><input className="form-input" value={formPatientId} onChange={e => setFormPatientId(e.target.value)} placeholder="Enter patient ID" required /></div>
            <div className="form-group"><label className="form-label">Diagnosis</label><input className="form-input" value={formDiagnosis} onChange={e => setFormDiagnosis(e.target.value)} placeholder="e.g. Upper Respiratory Infection" required /></div>
            <div className="form-group">
              <label className="form-label">Medicines</label>
              {formMedicines.map((m, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                  <input className="form-input" placeholder="Name" value={m.name} onChange={e => updateMedicine(i, 'name', e.target.value)} />
                  <input className="form-input" placeholder="Dosage" value={m.dosage} onChange={e => updateMedicine(i, 'dosage', e.target.value)} />
                  <input className="form-input" placeholder="Frequency" value={m.frequency} onChange={e => updateMedicine(i, 'frequency', e.target.value)} />
                  <input className="form-input" placeholder="Duration" value={m.duration} onChange={e => updateMedicine(i, 'duration', e.target.value)} />
                  {formMedicines.length > 1 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeMedicineRow(i)} style={{ color: 'var(--color-danger)' }}>✕</button>}
                </div>
              ))}
              <button type="button" className="btn btn-outline btn-sm" onClick={addMedicineRow}>+ Add Medicine</button>
            </div>
            <div className="form-group"><label className="form-label">Notes</label><textarea className="form-input form-textarea" value={formNotes} onChange={e => setFormNotes(e.target.value)} placeholder="Additional notes..." /></div>
            <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Create Prescription'}</button>
          </form>
        </div>
      )}

      <div className="card">
        {prescriptions.length === 0 ? (
          <p style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-secondary)' }}>No prescriptions yet.</p>
        ) : (
          <div className="table-container"><table className="table"><thead><tr><th>Patient</th><th>Diagnosis</th><th>Medicines</th><th>Date</th><th>Action</th></tr></thead><tbody>
            {prescriptions.map((p: any) => (
              <tr key={p._id}>
                <td style={{ fontWeight: 600 }}>{p.patientId?.profile?.firstName ? `${p.patientId.profile.firstName} ${p.patientId.profile.lastName || ''}` : (p.patientId?.email || 'Patient')}</td>
                <td>{p.diagnosis || '-'}</td>
                <td><span className="badge badge-teal">{p.medicines?.length || 0} medicines</span></td>
                <td>{p.createdAt ? formatDate(p.createdAt) : '-'}</td>
                <td><button className="btn btn-ghost btn-sm">View</button></td>
              </tr>
            ))}
          </tbody></table></div>
        )}
      </div>
    </div>
  );
}

// ─── Schedule ───
function ScheduleManager() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSlot, setNewSlot] = useState({ dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '17:00', slotDuration: 30, consultationType: 'BOTH' });
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
  const dayLabels: Record<string, string> = { MONDAY: 'MON', TUESDAY: 'TUE', WEDNESDAY: 'WED', THURSDAY: 'THU', FRIDAY: 'FRI', SATURDAY: 'SAT', SUNDAY: 'SUN' };

  const fetchSchedules = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await api.getMySchedules();
      setSchedules(res.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load schedules');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSchedules(); }, [fetchSchedules]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.addSchedule(newSlot);
      setShowAddForm(false);
      setNewSlot({ dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '17:00', slotDuration: 30, consultationType: 'BOTH' });
      fetchSchedules();
    } catch (err: any) {
      alert(err.message || 'Failed to add schedule');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this schedule?')) return;
    setDeletingId(id);
    try {
      await api.deleteSchedule(id);
      fetchSchedules();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-12)' }}><div className="spinner" /></div>;
  if (error) return <div className="card" style={{ padding: 'var(--space-6)', textAlign: 'center', color: 'var(--color-danger)' }}><p>{error}</p><button className="btn btn-outline btn-sm" onClick={fetchSchedules} style={{ marginTop: 'var(--space-3)' }}>Retry</button></div>;

  const getScheduleForDay = (day: string) => schedules.filter((s: any) => s.dayOfWeek === day);

  return (
    <div className="animate-slide-up">
      <div className="page-header"><div><h1 className="page-title">My Schedule</h1><p className="page-subtitle">Manage your availability</p></div><button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>{showAddForm ? 'Cancel' : '+ Add Slot'}</button></div>

      {showAddForm && (
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-4)' }}>Add Schedule Slot</h3>
          <form onSubmit={handleAdd}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <div className="form-group"><label className="form-label">Day</label><select className="form-input form-select" value={newSlot.dayOfWeek} onChange={e => setNewSlot({ ...newSlot, dayOfWeek: e.target.value })}>{days.map(d => <option key={d} value={d}>{d}</option>)}</select></div>
              <div className="form-group"><label className="form-label">Type</label><select className="form-input form-select" value={newSlot.consultationType} onChange={e => setNewSlot({ ...newSlot, consultationType: e.target.value })}><option value="BOTH">Both</option><option value="ONLINE">Online</option><option value="OFFLINE">Offline</option></select></div>
              <div className="form-group"><label className="form-label">Start Time</label><input className="form-input" type="time" value={newSlot.startTime} onChange={e => setNewSlot({ ...newSlot, startTime: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">End Time</label><input className="form-input" type="time" value={newSlot.endTime} onChange={e => setNewSlot({ ...newSlot, endTime: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Slot Duration (min)</label><input className="form-input" type="number" min="10" max="120" value={newSlot.slotDuration} onChange={e => setNewSlot({ ...newSlot, slotDuration: Number(e.target.value) })} /></div>
            </div>
            <button className="btn btn-primary" type="submit" disabled={submitting} style={{ marginTop: 'var(--space-4)' }}>{submitting ? 'Adding...' : 'Add Schedule'}</button>
          </form>
        </div>
      )}

      <div className="card">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 'var(--space-3)' }}>
          {days.map(day => {
            const daySchedules = getScheduleForDay(day);
            return (
              <div key={day} style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 700, marginBottom: 'var(--space-3)', color: daySchedules.length > 0 ? 'var(--color-primary)' : 'var(--text-tertiary)' }}>{dayLabels[day]}</div>
                {daySchedules.length === 0 ? (
                  <div style={{ padding: 'var(--space-3)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>No slots</div>
                ) : (
                  daySchedules.map((s: any) => (
                    <div key={s._id} style={{ padding: 'var(--space-3)', background: 'var(--color-primary-50)', borderRadius: 'var(--radius-md)', fontSize: 'var(--font-size-xs)', marginBottom: 'var(--space-2)' }}>
                      <div>{s.startTime}</div><div>–</div><div>{s.endTime}</div>
                      <div style={{ marginTop: 'var(--space-1)', fontWeight: 600, color: 'var(--color-primary)' }}>{s.slotDuration}min</div>
                      <div style={{ fontSize: 'var(--font-size-2xs)', color: 'var(--text-secondary)' }}>{s.consultationType}</div>
                      <button className="btn btn-ghost btn-sm" style={{ fontSize: 'var(--font-size-2xs)', color: 'var(--color-danger)', marginTop: 2 }} onClick={() => handleDelete(s._id)} disabled={deletingId === s._id}>Remove</button>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Patients ───
function MyPatients() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPatients = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await api.getMyPatients();
      setPatients(res.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load patients');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-12)' }}><div className="spinner" /></div>;
  if (error) return <div className="card" style={{ padding: 'var(--space-6)', textAlign: 'center', color: 'var(--color-danger)' }}><p>{error}</p><button className="btn btn-outline btn-sm" onClick={fetchPatients} style={{ marginTop: 'var(--space-3)' }}>Retry</button></div>;

  return (
    <div className="animate-slide-up">
      <div className="page-header"><div><h1 className="page-title">My Patients</h1><p className="page-subtitle">Patients you've consulted with</p></div></div>
      <div className="table-container">
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Last Visit</th><th>Total Visits</th><th>Action</th></tr></thead>
          <tbody>
            {patients.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-secondary)' }}>No patients yet.</td></tr>
            ) : (
              patients.map((p: any, i: number) => {
                const profile = p.userId?.profile || p.profile || {};
                const name = profile.firstName ? `${profile.firstName} ${profile.lastName || ''}` : (p.userId?.email || 'Patient');
                return (
                  <tr key={p._id || i}>
                    <td style={{ fontWeight: 600 }}>{name}</td>
                    <td>{p.userId?.email || '-'}</td>
                    <td>{profile.phone || '-'}</td>
                    <td>{p.lastVisit ? formatDate(p.lastVisit) : '-'}</td>
                    <td><span className="badge badge-blue">{p.visitCount || 0}</span></td>
                    <td><button className="btn btn-ghost btn-sm">View History</button></td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Profile ───
function DoctorProfile() {
  const { user } = useAuth();
  const [doctor, setDoctor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ specialization: '', experience: 0, consultationFee: 0, bio: '', registrationNumber: '' });

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getMyDoctorProfile();
      const d = res.data;
      setDoctor(d);
      setForm({
        specialization: d.specialization || '',
        experience: d.experience || 0,
        consultationFee: d.consultationFee || 500,
        bio: d.bio || '',
        registrationNumber: d.registrationNumber || '',
      });
    } catch (err: any) {
      // Fallback: use user profile only
      setDoctor(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateDoctorProfile(form);
      alert('Profile updated!');
      fetchProfile();
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-12)' }}><div className="spinner" /></div>;

  return (
    <div className="animate-slide-up">
      <div className="page-header"><div><h1 className="page-title">Doctor Profile</h1></div></div>
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-6)', marginBottom: 'var(--space-6)' }}>
        <div className="avatar avatar-xl">{user?.profile?.firstName?.[0]}{user?.profile?.lastName?.[0]}</div>
        <div>
          <h2 style={{ fontWeight: 700, fontSize: 'var(--font-size-xl)' }}>{user?.profile?.firstName} {user?.profile?.lastName}</h2>
          <p style={{ color: 'var(--text-secondary)' }}>{user?.email}</p>
          <span className="badge badge-teal">{doctor?.isVerified ? '✅ Verified' : 'DOCTOR'}</span>
          {doctor?.rating > 0 && <span style={{ marginLeft: 'var(--space-2)', color: 'var(--color-warning)' }}>{'⭐'.repeat(Math.round(doctor.rating))} {doctor.rating.toFixed(1)}</span>}
        </div>
      </div>
      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-5)' }}>Professional Info</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          <div className="form-group"><label className="form-label">Specialization</label><input className="form-input" value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Registration No.</label><input className="form-input" value={form.registrationNumber} onChange={e => setForm({ ...form, registrationNumber: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Experience (Years)</label><input className="form-input" type="number" value={form.experience} onChange={e => setForm({ ...form, experience: Number(e.target.value) })} /></div>
          <div className="form-group"><label className="form-label">Consultation Fee (₹)</label><input className="form-input" type="number" value={form.consultationFee} onChange={e => setForm({ ...form, consultationFee: Number(e.target.value) })} /></div>
        </div>
        <div className="form-group"><label className="form-label">Bio</label><textarea className="form-input form-textarea" value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} placeholder="Write your bio..." /></div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
      </div>
    </div>
  );
}

// ─── Login ───
function DoctorLogin() {
  const { login } = useAuth();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => { e.preventDefault(); setError(''); setLoading(true); try { await login(email, password); } catch (err: any) { setError(err.message); } finally { setLoading(false); } };
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', padding: 'var(--space-6)' }}>
      <div className="card animate-scale-in" style={{ maxWidth: 440, width: '100%', padding: 'var(--space-8)', borderTop: '4px solid var(--color-primary)' }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <div style={{ width: 56, height: 56, background: 'var(--color-primary-100)', color: 'var(--color-primary-700)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.5rem', margin: '0 auto var(--space-4)' }}>D</div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800 }}>Doctor Login</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>Mission100 Doctor Panel</p>
        </div>
        {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-5)', fontSize: 'var(--font-size-sm)' }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
          <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} required /></div>
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading} type="submit">{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
        <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>
          <strong>Demo:</strong> dr.priya@mission100.health / Mission100@2025
        </div>
      </div>
    </div>
  );
}

// ─── Doctor Video Call (Embedded Zoom SDK) ───
function DoctorVideoCall() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const appointmentId = searchParams.get('appointmentId') || '';
  const doctorName = searchParams.get('doctorName') || 'Doctor';

  const [phase, setPhase] = useState<'loading' | 'ready' | 'joining' | 'incall' | 'error'>('loading');
  const [callDuration, setCallDuration] = useState(0);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [meetingNumber, setMeetingNumber] = useState('');
  const [meetingPassword, setMeetingPassword] = useState('');
  const [sdkKey, setSdkKey] = useState('');
  const [signature, setSignature] = useState('');

  const zoomContainerRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<any>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const meetingEndedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const setup = async () => {
      try {
        const doctorId = searchParams.get('doctorId') || '';
        const patientId = searchParams.get('patientId') || '';
        if (!appointmentId || !doctorId || !patientId) {
          if (!cancelled) { setSetupError('Missing appointment data.'); setPhase('error'); }
          return;
        }
        const createRes = await api.createZoomMeeting({ appointmentId, doctorId, patientId, topic: `Consultation with ${doctorName}`, duration: 60 });
        if (cancelled) return;
        if (!createRes?.success) { setSetupError(createRes?.error || 'Failed to create meeting.'); setPhase('error'); return; }
        const joinRes = await api.joinZoomMeeting(appointmentId);
        if (cancelled) return;
        if (!joinRes?.success || !joinRes.data) { setSetupError(joinRes?.error || 'Failed to get join details.'); setPhase('error'); return; }
        const join = joinRes.data;
        setMeetingNumber(join.meetingNumber); setMeetingPassword(join.meetingPassword || '');
        setSdkKey(join.sdkKey); setSignature(join.signature);
        try { await api.startZoomMeeting(appointmentId); } catch {}
        if (!cancelled) setPhase('ready');
      } catch (err: any) {
        if (!cancelled) { setSetupError(err.message || 'Setup failed.'); setPhase('error'); }
      }
    };
    setup();
    return () => { cancelled = true; if (timerRef.current) clearInterval(timerRef.current); };
  }, [appointmentId, doctorName, searchParams]);

  const fmtTime = (s: number) => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

  const handleJoin = useCallback(async () => {
    if (!zoomContainerRef.current || !meetingNumber || !signature || !sdkKey) return;
    setPhase('joining');
    try {
      const ZoomMtgEmbedded = await loadZoomSDK();
      const client = ZoomMtgEmbedded.createClient();
      clientRef.current = client;
      await client.init({ zoomAppRoot: zoomContainerRef.current, language: 'en-US', patchJsMedia: true, leaveOnPageUnload: true });
      await client.join({ sdkKey, signature, meetingNumber, password: meetingPassword, userName: 'Doctor' });
      setPhase('incall');
      if (!timerRef.current) { timerRef.current = setInterval(() => setCallDuration(p => p + 1), 1000); }
    } catch (err: any) {
      setSetupError(typeof err === 'string' ? err : err?.reason || err?.message || 'Failed to join.');
      setPhase('error');
    }
  }, [meetingNumber, meetingPassword, sdkKey, signature]);

  const handleEnd = useCallback(async () => {
    if (meetingEndedRef.current) return;
    meetingEndedRef.current = true;
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    if (clientRef.current) { try { clientRef.current.leaveMeeting(); } catch {} }
    try { if (appointmentId) await api.endZoomMeeting(appointmentId); } catch {}
    navigate('/consultations');
  }, [appointmentId, navigate]);

  const VS: Record<string, React.CSSProperties> = {
    page: { minHeight: '100vh', background: 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)', display: 'flex', flexDirection: 'column', fontFamily: '"Inter", sans-serif', position: 'relative', overflow: 'hidden' },
    center: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '24px', textAlign: 'center' },
  };

  if (phase === 'loading' || phase === 'joining') {
    return (
      <div style={VS.page}>
        <div style={VS.center}>
          <div style={{ width: 48, height: 48, border: '4px solid #334155', borderTop: '4px solid #2D8CFF', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: 20 }} />
          <p style={{ color: '#E2E8F0', fontSize: '1.05rem', fontWeight: 600 }}>{phase === 'loading' ? 'Preparing consultation...' : 'Connecting to Zoom...'}</p>
          <p style={{ color: '#64748B', fontSize: '0.85rem' }}>Setting up embedded Zoom meeting</p>
        </div>
        <div ref={zoomContainerRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1 }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div style={VS.page}>
        <div style={VS.center}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>⚠️</div>
          <h2 style={{ color: '#FFF', fontSize: '1.3rem', fontWeight: 800, marginBottom: 8 }}>Setup Failed</h2>
          <p style={{ color: '#94A3B8', fontSize: '0.9rem', maxWidth: 340, textAlign: 'center', lineHeight: 1.6, marginBottom: 24 }}>{setupError}</p>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => navigate('/consultations')} style={{ background: 'rgba(255,255,255,0.05)', color: '#E2E8F0', padding: '14px 24px', borderRadius: 14, border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' }}>Go Back</button>
            <button onClick={() => window.location.reload()} style={{ background: 'linear-gradient(135deg, #2563EB, #2D8CFF)', color: '#FFF', padding: '14px 24px', borderRadius: 14, border: 'none', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer' }}>Retry</button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'ready') {
    return (
      <div style={VS.page}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <button onClick={() => navigate('/consultations')} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: '#60A5FA', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' }}>← Back</button>
          <span style={{ fontSize: '1rem', fontWeight: 800, color: '#E2E8F0' }}>Video Consultation</span>
          <div style={{ width: 70 }} />
        </div>
        <div style={VS.center}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(45,140,255,0.1)', border: '2px solid rgba(45,140,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="#2D8CFF"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" /></svg>
          </div>
          <h2 style={{ color: '#FFF', fontSize: '1.35rem', fontWeight: 800, margin: '0 0 6px' }}>Ready to Join</h2>
          <p style={{ color: '#94A3B8', fontSize: '0.9rem' }}>Meeting ID: <span style={{ fontFamily: 'monospace', color: '#E2E8F0' }}>{meetingNumber}</span></p>
          <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '14px 18px', margin: '24px 0', display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 320 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#94A3B8', fontSize: '0.8rem' }}><span style={{ color: '#22C55E' }}>●</span> Camera & microphone will be enabled</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#94A3B8', fontSize: '0.8rem' }}><span style={{ color: '#3B82F6' }}>●</span> Cloud recording auto-starts</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#94A3B8', fontSize: '0.8rem' }}><span style={{ color: '#F59E0B' }}>●</span> Meeting opens inside this page</div>
          </div>
          <button onClick={handleJoin} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, background: 'linear-gradient(135deg, #2563EB 0%, #2D8CFF 100%)', color: '#FFF', padding: '16px 40px', borderRadius: 16, border: 'none', fontSize: '1.05rem', fontWeight: 700, cursor: 'pointer', boxShadow: '0 6px 24px rgba(45,140,255,0.35)', width: '100%', maxWidth: 320 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" /></svg>
            Join Zoom Meeting
          </button>
          <p style={{ color: '#475569', fontSize: '0.75rem', marginTop: 12, maxWidth: 300, textAlign: 'center' }}>The meeting will open right here — no new tabs or external apps.</p>
        </div>
        <div ref={zoomContainerRef} style={{ display: 'none' }} />
      </div>
    );
  }

  // IN CALL
  return (
    <div style={VS.page}>
      <div ref={zoomContainerRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1 }} />
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 100%)', pointerEvents: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,0,0,0.5)', padding: '6px 14px', borderRadius: 20, pointerEvents: 'auto', backdropFilter: 'blur(8px)' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#EF4444', boxShadow: '0 0 8px rgba(239,68,68,0.6)', animation: 'pulse 2s ease-in-out infinite' }} />
          <span style={{ color: '#FFF', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.06em', fontFamily: 'monospace' }}>{fmtTime(callDuration)}</span>
        </div>
        <span style={{ color: '#E2E8F0', fontSize: '0.8rem', fontWeight: 600, background: 'rgba(0,0,0,0.4)', padding: '6px 12px', borderRadius: 12, backdropFilter: 'blur(8px)', pointerEvents: 'auto' }}>Doctor Panel</span>
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 10, display: 'flex', justifyContent: 'center', padding: '20px 20px 32px', background: 'linear-gradient(0deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 100%)', pointerEvents: 'none' }}>
        <button onClick={() => { if (confirm('End this consultation?')) handleEnd(); }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: '#EF4444', color: '#FFF', padding: '14px 32px', borderRadius: 16, border: 'none', fontSize: '0.95rem', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 24px rgba(239,68,68,0.4)', pointerEvents: 'auto' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08c-.18-.17-.29-.42-.29-.7 0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.71l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28-.79-.74-1.69-1.36-2.67-1.85-.33-.16-.56-.5-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z" /></svg>
          End Consultation
        </button>
      </div>
      <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } } @keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── App ───
export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading...</p></div>;
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <DoctorLogin />} />
      <Route element={user ? <DoctorLayout /> : <Navigate to="/login" />}>
        <Route path="/dashboard" element={<DoctorDashboard />} />
        <Route path="/queue" element={<PatientQueue />} />
        <Route path="/consultations" element={<Consultations />} />
        <Route path="/prescriptions" element={<PrescriptionWriter />} />
        <Route path="/schedule" element={<ScheduleManager />} />
        <Route path="/patients" element={<MyPatients />} />
        <Route path="/profile" element={<DoctorProfile />} />
      </Route>
      {/* Video Call — full screen, no sidebar */}
      {user && <Route path="/video-call" element={<DoctorVideoCall />} />}
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
    </Routes>
  );
}
