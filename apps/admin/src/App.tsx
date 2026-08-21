// ═══════════════════════════════════════════════════
// Mission100 — Admin Panel App
// All pages connected to live backend APIs
// ═══════════════════════════════════════════════════

import { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react';
import { Routes, Route, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import api from '../../web/src/services/api';
import { formatDate, formatCurrency, getRelativeTime } from '@mission100/utils';

// ─── Types ───
interface AdminUser { id: string; email: string; role: string; profile?: any; }
interface KpiData {
  totalPatients: number; totalDoctors: number; activeConsultations: number;
  todayAppointments: number; monthlyRevenue: number; revenueGrowth: number;
  activeUsers: number; newUsersThisMonth: number;
  platformHealth: { uptime: number; apiLatency: number; errorRate: number; activeUsers: number; };
  recentActivity: Array<{ id: string; userName: string; action: string; resource: string; resourceId?: string; ipAddress?: string; timestamp: string; }>;
}
interface Pagination { page: number; limit: number; total: number; totalPages: number; }

// ─── Auth Context ───
const AuthCtx = createContext<{ user: AdminUser | null; login: (e: string, p: string) => Promise<void>; logout: () => void; loading: boolean }>({ user: null, login: async () => { }, logout: () => { }, loading: true });
function useAuth() { return useContext(AuthCtx); }

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(() => { const s = localStorage.getItem('user'); return s ? JSON.parse(s) : null; });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = localStorage.getItem('accessToken');
    if (t) { api.getMe().then(r => { setUser(r.data); localStorage.setItem('user', JSON.stringify(r.data)); }).catch(() => { localStorage.clear(); setUser(null); }).finally(() => setLoading(false)); }
    else setLoading(false);
  }, []);
  const login = useCallback(async (email: string, password: string) => {
    const r = await api.login(email, password);
    if (!r?.data?.user) {
      throw new Error(r?.error || r?.message || 'Unable to connect to backend server. Please verify the API is running and MONGODB_URI is configured.');
    }
    if (r.data.user.role !== 'ADMIN' && r.data.user.role !== 'SUPER_ADMIN') throw new Error('Admin access required.');
    localStorage.setItem('accessToken', r.data.accessToken); localStorage.setItem('refreshToken', r.data.refreshToken); localStorage.setItem('user', JSON.stringify(r.data.user));
    setUser(r.data.user);
  }, []);
  const logout = useCallback(() => { try { api.logout(); } catch { } localStorage.clear(); setUser(null); }, []);
  return <AuthCtx.Provider value={{ user, login, logout, loading }}>{children}</AuthCtx.Provider>;
}

// ─── Layout ───
function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navItems = [
    { path: '/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/users', icon: '👥', label: 'Users' },
    { path: '/doctors', icon: '👨‍⚕️', label: 'Doctors' },
    { path: '/appointments', icon: '📅', label: 'Appointments' },
    { path: '/payments', icon: '💳', label: 'Payments' },
    { path: '/medical-records', icon: '🗂️', label: 'Medical Records' },
    { path: '/content', icon: '📚', label: 'Content' },
    { path: '/ai-logs', icon: '🤖', label: 'AI Logs' },
    { path: '/audit', icon: '🔍', label: 'Audit Logs' },
    { path: '/plans', icon: '📝', label: 'Health Plans' },
    { path: '/checkups', icon: '🩺', label: 'Checkups' },
  ];
  return (
    <div className="app-layout">
      <aside className="app-sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon" style={{ background: 'linear-gradient(135deg, #ef4444, #6366f1)' }}>A</div>
          <h1 style={{ background: 'linear-gradient(135deg, #ef4444, #6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Admin Panel</h1>
        </div>
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Management</div>
          {navItems.map(item => (
            <NavLink key={item.path} to={item.path} className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">{item.icon}</span><span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div style={{ padding: 'var(--space-4)', borderTop: '1px solid var(--border-color)' }}>
          <button className="sidebar-nav-item" onClick={logout} style={{ color: 'var(--color-danger)' }}><span className="nav-icon">🚪</span><span>Logout</span></button>
        </div>
      </aside>
      <div className="app-main">
        <header className="app-header">
          <h2 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700 }}>{navItems.find(n => n.path === location.pathname)?.label || 'Admin Panel'}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <span className="badge badge-red">SUPER ADMIN</span>
            <div className="avatar" style={{ background: 'linear-gradient(135deg, #ef4444, #6366f1)' }}>{user?.profile?.firstName?.[0] || 'A'}</div>
          </div>
        </header>
        <main className="app-content animate-fade-in"><Outlet /></main>
      </div>
    </div>
  );
}

// ─── Shared: Role Badge Helper ───
const roleBadgeMap: Record<string, string> = { PATIENT: 'badge-blue', DOCTOR: 'badge-teal', ADMIN: 'badge-purple', SUPER_ADMIN: 'badge-red', STAFF_OPERATOR: 'badge-yellow' };

// ──────────────────────────────────────────────────────
// Dashboard
// ──────────────────────────────────────────────────────
function AdminDashboard() {
  const [kpi, setKpi] = useState<KpiData | null>(null);
  const [revenueTrend, setRevenueTrend] = useState<Array<{ month: string; revenue: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [dashRes, revRes] = await Promise.all([
          api.getAdminDashboard(),
          api.getRevenueReport(6),
        ]);
        setKpi(dashRes.data);
        setRevenueTrend(revRes.data || []);
      } catch (err: any) {
        setError(err.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading dashboard...</p></div>;
  if (error) return <div style={{ padding: 'var(--space-8)', color: 'var(--color-danger)', textAlign: 'center' }}>⚠️ {error}</div>;
  if (!kpi) return null;

  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const revenueMax = Math.max(...revenueTrend.map(r => r.revenue), 1);

  return (
    <div className="animate-slide-up">
      <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, marginBottom: 'var(--space-6)' }}>Platform Overview 🏥</h1>
      <div className="kpi-grid">
        <div className="kpi-card"><div className="kpi-icon teal">👥</div><div className="kpi-content"><h3>Total Patients</h3><div className="kpi-value">{kpi.totalPatients.toLocaleString()}</div><div className="kpi-change positive">↑ {kpi.newUsersThisMonth} this month</div></div></div>
        <div className="kpi-card"><div className="kpi-icon blue">👨‍⚕️</div><div className="kpi-content"><h3>Active Doctors</h3><div className="kpi-value">{kpi.totalDoctors.toLocaleString()}</div><div className="kpi-change positive">Verified & active</div></div></div>
        <div className="kpi-card"><div className="kpi-icon green">💰</div><div className="kpi-content"><h3>Monthly Revenue</h3><div className="kpi-value">{formatCurrency(kpi.monthlyRevenue)}</div><div className="kpi-change" style={{ color: kpi.revenueGrowth >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>{kpi.revenueGrowth >= 0 ? '↑' : '↓'} {Math.abs(kpi.revenueGrowth)}%</div></div></div>
        <div className="kpi-card"><div className="kpi-icon purple">📅</div><div className="kpi-content"><h3>Today's Appointments</h3><div className="kpi-value">{kpi.todayAppointments}</div><div className="kpi-change" style={{ color: 'var(--text-tertiary)' }}>{kpi.activeConsultations} online now</div></div></div>
        <div className="kpi-card"><div className="kpi-icon orange">🟢</div><div className="kpi-content"><h3>Active Now</h3><div className="kpi-value">{kpi.activeUsers.toLocaleString()}</div><div className="kpi-change positive">Users online today</div></div></div>
        <div className="kpi-card"><div className="kpi-icon pink">💬</div><div className="kpi-content"><h3>In Consultations</h3><div className="kpi-value">{kpi.activeConsultations}</div><div className="kpi-change" style={{ color: 'var(--text-tertiary)' }}>Live sessions</div></div></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-4)' }}>Revenue Trend (6 Months)</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'var(--space-3)', height: 200, padding: 'var(--space-4) 0' }}>
            {revenueTrend.length === 0 ? (
              <p style={{ color: 'var(--text-tertiary)', padding: 'var(--space-4)' }}>No revenue data yet</p>
            ) : (
              revenueTrend.map((r, i) => {
                const monthNum = parseInt(r.month.split('-')[1], 10);
                return (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <div style={{ width: '100%', height: `${(r.revenue / revenueMax) * 160}px`, background: 'var(--gradient-primary)', borderRadius: 'var(--radius-sm)', transition: 'height 0.5s ease', minHeight: 4 }} />
                    <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>{monthLabels[monthNum - 1]}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-4)' }}>Recent Activity</h3>
          {kpi.recentActivity.length === 0 ? (
            <p style={{ color: 'var(--text-tertiary)', padding: 'var(--space-4)' }}>No recent activity</p>
          ) : (
            kpi.recentActivity.slice(0, 8).map((a, i) => (
              <div key={a.id || i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-2) 0', borderBottom: i < Math.min(kpi.recentActivity.length, 8) - 1 ? '1px solid var(--border-color)' : 'none' }}>
                <span style={{ fontSize: '1.2rem' }}>{a.resource === 'payments' ? '💰' : a.resource === 'appointments' ? '📅' : a.resource === 'prescriptions' ? '📝' : a.resource === 'doctors' ? '✅' : a.resource === 'users' ? '👤' : '📋'}</span>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 500 }}>{a.action}</span>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', marginLeft: 'var(--space-2)' }}>— {a.userName || 'System'}</span>
                </div>
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>{a.timestamp ? getRelativeTime(a.timestamp) : ''}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 'var(--space-6)' }}>
        <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-4)' }}>Platform Health</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
          {[
            { label: 'API Uptime', value: `${Math.floor(kpi.platformHealth.uptime / 3600)}h ${Math.floor((kpi.platformHealth.uptime % 3600) / 60)}m`, color: 'var(--color-success)' },
            { label: 'Avg Response', value: `${kpi.platformHealth.apiLatency || '<50'}ms`, color: 'var(--color-primary)' },
            { label: 'Error Rate', value: `${kpi.platformHealth.errorRate || 0}%`, color: 'var(--color-success)' },
            { label: 'Active Today', value: kpi.platformHealth.activeUsers.toLocaleString(), color: 'var(--color-accent)' },
          ].map((m, i) => (
            <div key={i} style={{ textAlign: 'center', padding: 'var(--space-4)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: m.color }}>{m.value}</div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────
// Users
// ──────────────────────────────────────────────────────
function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string> = { page: String(page), limit: '20' };
      if (roleFilter) params.role = roleFilter;
      if (search) params.search = search;
      const res = await api.getAdminUsers(params);
      setUsers(res.data || []);
      setPagination(res.pagination || null);
    } catch (err: any) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search, page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const [plans, setPlans] = useState<any[]>([]);
  useEffect(() => {
    api.getPlans().then(res => setPlans(res.data || []));
  }, []);

  const toggleStatus = async (userId: string, currentStatus: boolean) => {
    try {
      await api.updateUser(userId, { isActive: !currentStatus });
      fetchUsers();
    } catch (err: any) {
      alert(err.message || 'Failed to update user');
    }
  };

  if (loading && users.length === 0) return <div className="loading-page"><div className="spinner" /><p>Loading users...</p></div>;

  return (
    <div className="animate-slide-up">
      <div className="page-header">
        <div><h1 className="page-title">User Management</h1><p className="page-subtitle">{pagination?.total ?? users.length} total users</p></div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <input className="form-input" placeholder="Search..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ maxWidth: 200 }} />
          <select className="form-input form-select" style={{ maxWidth: 180 }} value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1); }}>
            <option value="">All Roles</option>
            <option value="PATIENT">Patients</option>
            <option value="DOCTOR">Doctors</option>
            <option value="ADMIN">Admins</option>
            <option value="SUPER_ADMIN">Super Admins</option>
          </select>
        </div>
      </div>
      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)' }}>{error}</div>}
      <div className="table-container">
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-tertiary)' }}>No users found</td></tr>
            ) : users.map(u => (
              <tr key={u._id || u.id}>
                <td style={{ fontWeight: 600 }}>{u.profile ? `${u.profile.firstName || ''} ${u.profile.lastName || ''}`.trim() || u.email : u.email}</td>
                <td>{u.email}</td>
                <td><span className={`badge ${roleBadgeMap[u.role] || 'badge-gray'}`}>{u.role}</span></td>
                <td><span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                <td>{u.createdAt ? formatDate(u.createdAt) : '—'}</td>
                <td>
                  <button className="btn btn-outline btn-sm" onClick={() => setSelectedUser(u)}>
                    View Details
                  </button>
                  <button className="btn btn-ghost btn-sm" style={{ marginLeft: 8 }} onClick={() => toggleStatus(u._id, u.isActive)}>
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button className="btn btn-primary btn-sm" style={{ marginLeft: 8 }} onClick={async () => {
                    const freePlan = plans.find(p => p.name.toLowerCase().includes('free'));
                    if (!freePlan) return alert('No Free Health Checkup Plan found. Please create one in Health Plans first.');
                    try {
                      await api.assignPlan(u._id, freePlan._id);
                      alert('Plan assigned successfully!');
                    } catch (err: any) {
                      alert(err.message || 'Failed to assign plan');
                    }
                  }}>
                    Free Checkup
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
          <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>← Prev</button>
          <span style={{ padding: 'var(--space-2)', fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Page {page} of {pagination.totalPages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
      {/* User Details Modal */}
      {selectedUser && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
          <div className="card animate-scale-in" style={{ width: '100%', maxWidth: 600, maxHeight: '90vh', overflowY: 'auto', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontWeight: 800, fontSize: '1.5rem', marginBottom: '0.25rem' }}>
                  {selectedUser.profile ? `${selectedUser.profile.firstName || ''} ${selectedUser.profile.lastName || ''}`.trim() : 'User Details'}
                </h2>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.5rem' }}>
                  <span className={`badge ${roleBadgeMap[selectedUser.role] || 'badge-gray'}`}>{selectedUser.role}</span>
                  <span className={`badge ${selectedUser.isActive ? 'badge-green' : 'badge-red'}`}>{selectedUser.isActive ? 'Active' : 'Inactive'}</span>
                  {selectedUser.isVerified && <span className="badge badge-teal">Verified</span>}
                </div>
              </div>
              <button onClick={() => setSelectedUser(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
              <div>
                <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-tertiary)', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Contact Information</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.95rem' }}>
                  <div><strong>Email:</strong> {selectedUser.email}</div>
                  <div><strong>Phone:</strong> {selectedUser.phone || 'Not provided'}</div>
                </div>
              </div>
              <div>
                <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-tertiary)', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Account Details</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.95rem' }}>
                  <div><strong>Joined:</strong> {selectedUser.createdAt ? formatDate(selectedUser.createdAt) : 'Unknown'}</div>
                  <div><strong>Last Login:</strong> {selectedUser.lastLoginAt ? formatDate(selectedUser.lastLoginAt) : 'Never'}</div>
                </div>
              </div>
            </div>

            <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
              <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-tertiary)', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Address</h4>
              <div style={{ fontSize: '0.95rem', lineHeight: '1.5' }}>
                {selectedUser.profile?.address ? (
                  <>
                    {selectedUser.profile.address}<br />
                    {selectedUser.profile.city ? `${selectedUser.profile.city}, ` : ''}
                    {selectedUser.profile.state || ''} {selectedUser.profile.pincode || ''}
                  </>
                ) : (
                  <span style={{ color: 'var(--text-tertiary)' }}>No address provided</span>
                )}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-tertiary)', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Personal Profile</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.95rem' }}>
                  <div><strong>DOB:</strong> {selectedUser.profile?.dateOfBirth ? formatDate(selectedUser.profile.dateOfBirth) : 'N/A'}</div>
                  <div><strong>Gender:</strong> {selectedUser.profile?.gender || 'N/A'}</div>
                  <div><strong>Blood Group:</strong> {selectedUser.profile?.bloodGroup?.replace('_', ' ') || 'N/A'}</div>
                  <div><strong>Height/Weight:</strong> {selectedUser.profile?.height ? `${selectedUser.profile.height}cm` : '--'} / {selectedUser.profile?.weight ? `${selectedUser.profile.weight}kg` : '--'}</div>
                </div>
              </div>
              <div>
                <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-tertiary)', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Emergency Contact</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.95rem' }}>
                  <div><strong>Name:</strong> {selectedUser.profile?.emergencyContact || 'N/A'}</div>
                  <div><strong>Phone:</strong> {selectedUser.profile?.emergencyPhone || 'N/A'}</div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedUser(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────
// Doctors
// ──────────────────────────────────────────────────────
function DoctorsPage() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string> = { page: String(page), limit: '20' };
      if (filter === 'verified') params.verified = 'true';
      else if (filter === 'unverified') params.verified = 'false';
      if (search) params.search = search;
      const res = await api.getAdminDoctors(params);
      setDoctors(res.data || []);
      setPagination(res.pagination || null);
    } catch (err: any) {
      setError(err.message || 'Failed to load doctors');
    } finally {
      setLoading(false);
    }
  }, [filter, search, page]);

  useEffect(() => { fetchDoctors(); }, [fetchDoctors]);

  const handleVerify = async (doctorId: string) => {
    try {
      await api.verifyDoctor(doctorId);
      fetchDoctors();
    } catch (err: any) {
      alert(err.message || 'Failed to verify doctor');
    }
  };

  if (loading && doctors.length === 0) return <div className="loading-page"><div className="spinner" /><p>Loading doctors...</p></div>;

  return (
    <div className="animate-slide-up">
      <div className="page-header">
        <div><h1 className="page-title">Doctor Management</h1><p className="page-subtitle">{pagination?.total ?? doctors.length} doctors</p></div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <input className="form-input" placeholder="Search specialization..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ maxWidth: 220 }} />
          <select className="form-input form-select" style={{ maxWidth: 180 }} value={filter} onChange={e => { setFilter(e.target.value); setPage(1); }}>
            <option value="">All Doctors</option>
            <option value="verified">Verified</option>
            <option value="unverified">Pending</option>
          </select>
        </div>
      </div>
      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)' }}>{error}</div>}
      <div className="table-container">
        <table className="table">
          <thead><tr><th>Doctor</th><th>Specialization</th><th>Experience</th><th>Fee</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {doctors.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-tertiary)' }}>No doctors found</td></tr>
            ) : doctors.map(d => (
              <tr key={d._id}>
                <td style={{ fontWeight: 600 }}>{(d.userId as any)?.profile ? `${(d.userId as any).profile.firstName || ''} ${(d.userId as any).profile.lastName || ''}`.trim() || (d.userId as any)?.email : d._id}</td>
                <td>{d.specialization || '—'}</td>
                <td>{d.experience ? `${d.experience} yrs` : '—'}</td>
                <td>{d.consultationFee ? formatCurrency(d.consultationFee) : '—'}</td>
                <td><span className={`badge ${d.isVerified ? 'badge-green' : 'badge-yellow'}`}>{d.isVerified ? '✅ Verified' : '⏳ Pending'}</span></td>
                <td>
                  {!d.isVerified && <button className="btn btn-primary btn-sm" onClick={() => handleVerify(d._id)}>Verify</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
          <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>← Prev</button>
          <span style={{ padding: 'var(--space-2)', fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Page {page} of {pagination.totalPages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────
// Health Checkups Bookings
// ──────────────────────────────────────────────────────
function HealthCheckupsPage() {
  const [checkups, setCheckups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCheckups = useCallback(async () => {
    try {
      const res = await api.getHealthCheckups();
      setCheckups(res.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load checkups');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCheckups(); }, [fetchCheckups]);

  const handleUpdateStatus = async (id: string, status: string) => {
    if (!window.confirm(`Mark this checkup as ${status}?`)) return;
    try {
      await api.updateHealthCheckupStatus(id, status);
      fetchCheckups();
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  if (loading && checkups.length === 0) return <div className="loading-page"><div className="spinner" /><p>Loading checkups...</p></div>;
  if (error) return <div style={{ padding: 'var(--space-8)', color: 'var(--color-danger)', textAlign: 'center' }}>⚠️ {error}</div>;

  return (
    <div className="animate-slide-up">
      <div className="table-header">
        <div><h1 className="page-title">Health Checkup Bookings</h1></div>
      </div>
      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Patient Info</th>
              <th>Focus Area</th>
              <th>Preferred Date</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {checkups.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-tertiary)' }}>No checkup bookings found</td></tr>
            ) : checkups.map(c => (
              <tr key={c._id}>
                <td>{formatDate(c.createdAt)}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{c.user?.name || 'Unknown User'}</div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>{c.user?.email}</div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>{c.user?.phone}</div>
                </td>
                <td><span className="badge badge-purple">{c.focusArea}</span></td>
                <td><div style={{ fontWeight: 500 }}>{c.preferredDate}</div></td>
                <td>
                  <span className={`badge ${c.status === 'PENDING' ? 'badge-yellow' : c.status === 'REVIEWED' ? 'badge-teal' : 'badge-red'}`}>
                    {c.status}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: 'var(--space-2)', justifyContent: 'flex-end' }}>
                    {c.status === 'PENDING' && (
                      <button className="btn btn-outline btn-sm" onClick={() => handleUpdateStatus(c._id, 'REVIEWED')}>Mark Reviewed</button>
                    )}
                    {c.status !== 'CANCELLED' && (
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-danger)' }} onClick={() => handleUpdateStatus(c._id, 'CANCELLED')}>Cancel</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────
// Appointments
// ──────────────────────────────────────────────────────
function AppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string> = { page: String(page), limit: '20' };
      if (statusFilter) params.status = statusFilter;
      const res = await api.getAdminAppointments(params);
      setAppointments(res.data || []);
      setPagination(res.pagination || null);
    } catch (err: any) {
      setError(err.message || 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  const statusCounts = { CONFIRMED: 0, PENDING: 0, CANCELLED: 0, COMPLETED: 0 };
  appointments.forEach(a => { if (statusCounts.hasOwnProperty(a.status)) (statusCounts as any)[a.status]++; });

  const statusBadgeMap: Record<string, string> = { CONFIRMED: 'badge-green', PENDING: 'badge-yellow', CANCELLED: 'badge-red', COMPLETED: 'badge-blue' };

  if (loading && appointments.length === 0) return <div className="loading-page"><div className="spinner" /><p>Loading appointments...</p></div>;

  return (
    <div className="animate-slide-up">
      <div className="page-header">
        <div><h1 className="page-title">Appointment Monitoring</h1></div>
        <select className="form-input form-select" style={{ maxWidth: 180 }} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="PENDING">Pending</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>
      <div className="kpi-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="kpi-card"><div className="kpi-icon green">✅</div><div className="kpi-content"><h3>Confirmed</h3><div className="kpi-value">{statusCounts.CONFIRMED}</div></div></div>
        <div className="kpi-card"><div className="kpi-icon yellow">⏳</div><div className="kpi-content"><h3>Pending</h3><div className="kpi-value">{statusCounts.PENDING}</div></div></div>
        <div className="kpi-card"><div className="kpi-icon red">❌</div><div className="kpi-content"><h3>Cancelled</h3><div className="kpi-value">{statusCounts.CANCELLED}</div></div></div>
        <div className="kpi-card"><div className="kpi-icon blue">🏁</div><div className="kpi-content"><h3>Completed</h3><div className="kpi-value">{statusCounts.COMPLETED}</div></div></div>
      </div>
      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)' }}>{error}</div>}
      <div className="table-container">
        <table className="table">
          <thead><tr><th>Patient</th><th>Doctor</th><th>Date</th><th>Type</th><th>Status</th></tr></thead>
          <tbody>
            {appointments.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-tertiary)' }}>No appointments found</td></tr>
            ) : appointments.map(a => (
              <tr key={a._id}>
                <td>{(a.patientId as any)?.profile ? `${(a.patientId as any).profile.firstName || ''} ${(a.patientId as any).profile.lastName || ''}`.trim() || (a.patientId as any)?.email : '—'}</td>
                <td>{(a.doctorId as any)?.specialization || '—'}</td>
                <td>{a.date ? `${formatDate(a.date)} ${a.startTime || ''}` : '—'}</td>
                <td><span className={`badge ${a.type === 'ONLINE' ? 'badge-blue' : 'badge-purple'}`}>{a.type || 'OFFLINE'}</span></td>
                <td><span className={`badge ${statusBadgeMap[a.status] || 'badge-gray'}`}>{a.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
          <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>← Prev</button>
          <span style={{ padding: 'var(--space-2)', fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Page {page} of {pagination.totalPages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────
// Payments
// ──────────────────────────────────────────────────────
function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string> = { page: String(page), limit: '20' };
      if (statusFilter) params.status = statusFilter;
      const res = await api.getAdminPayments(params);
      setPayments(res.data || []);
      setTotalRevenue(res.totalRevenue || 0);
      setPagination(res.pagination || null);
    } catch (err: any) {
      setError(err.message || 'Failed to load payments');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  const completedCount = payments.filter(p => p.status === 'COMPLETED').length;
  const pendingCount = payments.filter(p => p.status === 'PENDING').length;

  const payStatusBadgeMap: Record<string, string> = { COMPLETED: 'badge-green', PENDING: 'badge-yellow', FAILED: 'badge-red', REFUNDED: 'badge-purple' };

  if (loading && payments.length === 0) return <div className="loading-page"><div className="spinner" /><p>Loading payments...</p></div>;

  return (
    <div className="animate-slide-up">
      <div className="page-header">
        <div><h1 className="page-title">Payments & Revenue</h1></div>
        <select className="form-input form-select" style={{ maxWidth: 180 }} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          <option value="COMPLETED">Completed</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>
      </div>
      <div className="kpi-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="kpi-card"><div className="kpi-icon green">💰</div><div className="kpi-content"><h3>Total Revenue</h3><div className="kpi-value">{formatCurrency(totalRevenue)}</div></div></div>
        <div className="kpi-card"><div className="kpi-icon blue">✅</div><div className="kpi-content"><h3>Completed</h3><div className="kpi-value">{completedCount}</div></div></div>
        <div className="kpi-card"><div className="kpi-icon yellow">⏳</div><div className="kpi-content"><h3>Pending</h3><div className="kpi-value">{pendingCount}</div></div></div>
      </div>
      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)' }}>{error}</div>}
      <div className="table-container">
        <table className="table">
          <thead><tr><th>Payment ID</th><th>Patient</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {payments.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-tertiary)' }}>No payments found</td></tr>
            ) : payments.map(p => (
              <tr key={p._id}>
                <td style={{ fontFamily: 'monospace', fontSize: 'var(--font-size-xs)', fontWeight: 600 }}>{(p.razorpayOrderId || p._id).slice(0, 12)}...</td>
                <td>{(p.userId as any)?.profile ? `${(p.userId as any).profile.firstName || ''} ${(p.userId as any).profile.lastName || ''}`.trim() || (p.userId as any)?.email : '—'}</td>
                <td style={{ fontWeight: 600 }}>{formatCurrency(p.amount)}</td>
                <td><span className={`badge ${payStatusBadgeMap[p.status] || 'badge-gray'}`}>{p.status}</span></td>
                <td>{p.createdAt ? formatDate(p.createdAt) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
          <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>← Prev</button>
          <span style={{ padding: 'var(--space-2)', fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Page {page} of {pagination.totalPages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────
// Content (uses public content API + admin operations)
// ──────────────────────────────────────────────────────
function ContentPage() {
  const [content, setContent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchContent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getContent({ limit: '20' });
      setContent(res.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load content');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchContent(); }, [fetchContent]);

  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading content...</p></div>;

  return (
    <div className="animate-slide-up">
      <div className="page-header"><div><h1 className="page-title">Content Management</h1></div></div>
      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)' }}>{error}</div>}
      <div className="table-container">
        <table className="table">
          <thead><tr><th>Title</th><th>Type</th><th>Category</th><th>Author</th><th>Status</th></tr></thead>
          <tbody>
            {content.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-tertiary)' }}>No content found</td></tr>
            ) : content.map(c => (
              <tr key={c._id}>
                <td style={{ fontWeight: 600 }}>{c.title}</td>
                <td><span className="badge badge-teal">{c.type || 'ARTICLE'}</span></td>
                <td>{c.category || '—'}</td>
                <td>{(c.authorId as any)?.email || '—'}</td>
                <td><span className={`badge ${c.published ? 'badge-green' : 'badge-yellow'}`}>{c.published ? 'Published' : 'Draft'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────
// AI Logs
// ──────────────────────────────────────────────────────
function AILogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string> = { page: String(page), limit: '20' };
      if (typeFilter) params.type = typeFilter;
      const res = await api.getAILogs(params);
      setLogs(res.data || []);
      setPagination(res.pagination || null);
    } catch (err: any) {
      setError(err.message || 'Failed to load AI logs');
    } finally {
      setLoading(false);
    }
  }, [typeFilter, page]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const symptomCount = logs.filter(l => l.type === 'SYMPTOM_CHECKER').length;
  const preConsultCount = logs.filter(l => l.type === 'PRE_CONSULTATION').length;

  if (loading && logs.length === 0) return <div className="loading-page"><div className="spinner" /><p>Loading AI logs...</p></div>;

  return (
    <div className="animate-slide-up">
      <div className="page-header">
        <div><h1 className="page-title">AI Conversation Logs</h1><p className="page-subtitle">Monitor AI health assistant interactions</p></div>
        <select className="form-input form-select" style={{ maxWidth: 200 }} value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1); }}>
          <option value="">All Types</option>
          <option value="SYMPTOM_CHECKER">Symptom Checker</option>
          <option value="PRE_CONSULTATION">Pre-Consultation</option>
          <option value="WELLNESS_COACH">Wellness Coach</option>
        </select>
      </div>
      <div className="kpi-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="kpi-card"><div className="kpi-icon teal">🤖</div><div className="kpi-content"><h3>Total Conversations</h3><div className="kpi-value">{pagination?.total ?? logs.length}</div></div></div>
        <div className="kpi-card"><div className="kpi-icon blue">🔍</div><div className="kpi-content"><h3>Symptom Checks</h3><div className="kpi-value">{symptomCount}</div></div></div>
        <div className="kpi-card"><div className="kpi-icon green">📋</div><div className="kpi-content"><h3>Pre-Consultations</h3><div className="kpi-value">{preConsultCount}</div></div></div>
      </div>
      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)' }}>{error}</div>}
      <div className="table-container">
        <table className="table">
          <thead><tr><th>User</th><th>Type</th><th>Messages</th><th>Date</th></tr></thead>
          <tbody>
            {logs.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-tertiary)' }}>No AI conversations found</td></tr>
            ) : logs.map(l => (
              <tr key={l._id}>
                <td>{(l.userId as any)?.profile ? `${(l.userId as any).profile.firstName || ''} ${(l.userId as any).profile.lastName || ''}`.trim() || (l.userId as any)?.email : 'Anonymous'}</td>
                <td><span className="badge badge-teal">{(l.type || '').replace(/_/g, ' ')}</span></td>
                <td>{l.messages?.length || 0}</td>
                <td>{l.createdAt ? formatDate(l.createdAt) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
          <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>← Prev</button>
          <span style={{ padding: 'var(--space-2)', fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Page {page} of {pagination.totalPages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────
// Audit Logs
// ──────────────────────────────────────────────────────
function AuditPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [resourceFilter, setResourceFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string> = { page: String(page), limit: '50' };
      if (resourceFilter) params.resource = resourceFilter;
      const res = await api.getAuditLogs(params);
      setLogs(res.data || []);
      setPagination(res.pagination || null);
    } catch (err: any) {
      setError(err.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [resourceFilter, page]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const actionBadgeMap: Record<string, string> = {
    LOGIN: 'badge-blue', LOGOUT: 'badge-gray', CREATE: 'badge-green', UPDATE: 'badge-yellow',
    DELETE: 'badge-red', VERIFY: 'badge-teal', PAYMENT: 'badge-purple', BOOK: 'badge-blue',
    CANCEL: 'badge-red', COMPLETE: 'badge-green',
  };

  if (loading && logs.length === 0) return <div className="loading-page"><div className="spinner" /><p>Loading audit logs...</p></div>;

  return (
    <div className="animate-slide-up">
      <div className="page-header">
        <div><h1 className="page-title">Audit Trail</h1><p className="page-subtitle">HIPAA-compliant activity log — {pagination?.total ?? logs.length} entries</p></div>
        <select className="form-input form-select" style={{ maxWidth: 180 }} value={resourceFilter} onChange={e => { setResourceFilter(e.target.value); setPage(1); }}>
          <option value="">All Resources</option>
          <option value="users">Users</option>
          <option value="doctors">Doctors</option>
          <option value="appointments">Appointments</option>
          <option value="payments">Payments</option>
          <option value="prescriptions">Prescriptions</option>
          <option value="consultations">Consultations</option>
        </select>
      </div>
      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)' }}>{error}</div>}
      <div className="table-container">
        <table className="table">
          <thead><tr><th>Timestamp</th><th>User</th><th>Action</th><th>Resource</th><th>IP Address</th></tr></thead>
          <tbody>
            {logs.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-tertiary)' }}>No audit logs found</td></tr>
            ) : logs.map(l => (
              <tr key={l._id}>
                <td style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>{l.timestamp ? getRelativeTime(l.timestamp) : '—'}</td>
                <td style={{ fontWeight: 600 }}>{(l.userId as any)?.profile ? `${(l.userId as any).profile.firstName || ''} ${(l.userId as any).profile.lastName || ''}`.trim() || (l.userId as any)?.email : 'System'}</td>
                <td><span className={`badge ${actionBadgeMap[l.action] || 'badge-blue'}`}>{l.action}</span></td>
                <td>{l.resource}</td>
                <td style={{ fontFamily: 'monospace', fontSize: 'var(--font-size-xs)' }}>{l.ipAddress || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
          <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>← Prev</button>
          <span style={{ padding: 'var(--space-2)', fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Page {page} of {pagination.totalPages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────
// Medical Records Page
// ──────────────────────────────────────────────────────
function MedicalRecordsPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [userSearch, setUserSearch] = useState('');
  const [records, setRecords] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [form, setForm] = useState({ title: '', type: 'OTHER', date: new Date().toISOString().slice(0, 10), facility: '', doctorName: '', notes: '' });
  const [file, setFile] = useState<File | null>(null);

  const searchUsers = async () => {
    if (!userSearch.trim()) return;
    setLoadingUsers(true);
    try {
      const BASE = 'http://localhost:4000/api';
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${BASE}/admin/users?search=${encodeURIComponent(userSearch)}&role=PATIENT&limit=20`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setUsers(data.data || []);
    } catch { setUsers([]); } finally { setLoadingUsers(false); }
  };

  const fetchRecords = async (userId: string) => {
    setLoadingRecords(true);
    try {
      const BASE = 'http://localhost:4000/api';
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${BASE}/admin/medical-records?userId=${userId}`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setRecords(data.data || []);
    } catch { setRecords([]); } finally { setLoadingRecords(false); }
  };

  const selectUser = (u: any) => { setSelectedUser(u); fetchRecords(u._id || u.id); };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !selectedUser) return;
    setUploading(true); setUploadError(''); setUploadSuccess('');
    try {
      const BASE = 'http://localhost:4000/api';
      const token = localStorage.getItem('accessToken');
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', form.title);
      fd.append('type', form.type);
      fd.append('date', form.date);
      fd.append('facility', form.facility);
      fd.append('doctorName', form.doctorName);
      fd.append('notes', form.notes);
      const res = await fetch(`${BASE}/admin/users/${selectedUser._id || selectedUser.id}/medical-records`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (data.success) {
        setUploadSuccess('Record uploaded successfully!');
        setFile(null); setForm({ title: '', type: 'OTHER', date: new Date().toISOString().slice(0, 10), facility: '', doctorName: '', notes: '' });
        setShowUploadModal(false);
        fetchRecords(selectedUser._id || selectedUser.id);
      } else { setUploadError(data.error || 'Upload failed.'); }
    } catch (err: any) { setUploadError(err.message); } finally { setUploading(false); }
  };

  const deleteRecord = async (id: string) => {
    if (!confirm('Delete this medical record?')) return;
    const BASE = 'http://localhost:4000/api';
    const token = localStorage.getItem('accessToken');
    await fetch(`${BASE}/admin/medical-records/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    fetchRecords(selectedUser._id || selectedUser.id);
  };

  const RECORD_TYPES = ['LAB_REPORT', 'IMAGING', 'DISCHARGE_SUMMARY', 'VACCINATION', 'PROCEDURE', 'OTHER'];

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">🗂️ Medical Records</h2>
        <p className="page-subtitle">Upload and manage patient medical records & PDF reports</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem', alignItems: 'start' }}>

        {/* Patient Search Panel */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>🔍 Find Patient</h3>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <input
              className="form-input"
              placeholder="Search by name or email..."
              value={userSearch}
              onChange={e => setUserSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && searchUsers()}
            />
            <button className="btn btn-primary" onClick={searchUsers} disabled={loadingUsers}>
              {loadingUsers ? '...' : '🔍'}
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 400, overflowY: 'auto' }}>
            {users.length === 0 && <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem' }}>Search for a patient above</p>}
            {users.map(u => (
              <button
                key={u._id || u.id}
                onClick={() => selectUser(u)}
                style={{
                  padding: '0.75rem 1rem', borderRadius: 10, border: selectedUser?._id === u._id ? '2px solid #6366f1' : '1.5px solid var(--border-color)',
                  background: selectedUser?._id === u._id ? '#eef2ff' : 'var(--bg-secondary)',
                  cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s'
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{u.profile?.firstName} {u.profile?.lastName}</div>
                <div style={{ color: 'var(--text-tertiary)', fontSize: '0.78rem', marginTop: 2 }}>{u.email}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Records Panel */}
        <div>
          {!selectedUser ? (
            <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📂</div>
              <p>Select a patient to view or upload their medical records</p>
            </div>
          ) : (
            <>
              {/* Patient Header */}
              <div className="card" style={{ padding: '1rem 1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>{selectedUser.profile?.firstName} {selectedUser.profile?.lastName}</p>
                  <p style={{ color: 'var(--text-tertiary)', fontSize: '0.82rem' }}>{selectedUser.email} &bull; {records.length} record{records.length !== 1 ? 's' : ''}</p>
                </div>
                <button className="btn btn-primary" style={{ gap: '0.4rem' }} onClick={() => { setShowUploadModal(true); setUploadError(''); setUploadSuccess(''); }}>
                  ➕ Upload PDF
                </button>
              </div>

              {uploadSuccess && <div style={{ background: '#dcfce7', color: '#166534', padding: '0.75rem 1rem', borderRadius: 10, marginBottom: '1rem', fontWeight: 500 }}>✅ {uploadSuccess}</div>}

              {/* Records List */}
              {loadingRecords ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" /></div>
              ) : records.length === 0 ? (
                <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📄</div>
                  <p>No medical records found for this patient.</p>
                  <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>Click "Upload PDF" to add the first record.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {records.map((rec: any) => (
                    <div key={rec._id} className="card" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ width: 44, height: 44, background: '#f1f5f9', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }}>
                        {rec.files?.[0]?.fileType === 'pdf' ? '📄' : '🖼️'}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontWeight: 600, fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{rec.title}</p>
                        <p style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem', marginTop: 2 }}>
                          {rec.type.replace('_', ' ')} &bull; {new Date(rec.date).toLocaleDateString()}
                          {rec.facility && ` · ${rec.facility}`}
                          {rec.doctorName && ` · Dr. ${rec.doctorName}`}
                        </p>
                        {rec.extractedData?.summary && <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: 3, fontStyle: 'italic' }}>{rec.extractedData.summary}</p>}
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                        <a
                          href={`http://localhost:4000/api/admin/medical-records/${rec._id}/file`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary"
                          style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
                        >👁️ View</a>
                        <button
                          className="btn"
                          style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem', background: '#fee2e2', color: '#b91c1c', border: 'none' }}
                          onClick={() => deleteRecord(rec._id)}
                        >🗑️</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
          <div className="card animate-scale-in" style={{ width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto', padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>📤 Upload Medical Record</h3>
              <button onClick={() => setShowUploadModal(false)} style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>✕</button>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>Uploading for: <strong>{selectedUser?.profile?.firstName} {selectedUser?.profile?.lastName}</strong></p>
            {uploadError && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '0.65rem 1rem', borderRadius: 8, marginBottom: '1rem', fontSize: '0.85rem' }}>{uploadError}</div>}
            <form onSubmit={handleUpload}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-input" placeholder="e.g. Blood Test Report - July 2026" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                    {RECORD_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input type="date" className="form-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Facility</label>
                  <input className="form-input" placeholder="Hospital / Lab name" value={form.facility} onChange={e => setForm(f => ({ ...f, facility: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Doctor Name</label>
                  <input className="form-input" placeholder="Dr. Sharma" value={form.doctorName} onChange={e => setForm(f => ({ ...f, doctorName: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Notes / Summary</label>
                <textarea className="form-input" rows={2} placeholder="Optional notes about this record..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} style={{ resize: 'vertical' }} />
              </div>
              <div className="form-group">
                <label className="form-label">PDF / Image File *</label>
                <div style={{ border: '2px dashed var(--border-color)', borderRadius: 10, padding: '1.25rem', textAlign: 'center', background: 'var(--bg-tertiary)', cursor: 'pointer' }}
                  onDragOver={e => { e.preventDefault(); }}
                  onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) setFile(f); }}
                  onClick={() => document.getElementById('mr-file-input')?.click()}
                >
                  <input id="mr-file-input" type="file" accept="application/pdf,image/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files?.[0]; if (f) setFile(f); }} />
                  {file ? (
                    <div>
                      <div style={{ fontSize: '1.8rem', marginBottom: '0.25rem' }}>📄</div>
                      <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{file.name}</p>
                      <p style={{ color: 'var(--text-tertiary)', fontSize: '0.78rem' }}>{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>📁</div>
                      <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>Click or drag & drop</p>
                      <p style={{ color: 'var(--text-tertiary)', fontSize: '0.78rem' }}>PDF or image files up to 20MB</p>
                    </div>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowUploadModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={uploading || !file}>
                  {uploading ? '⏳ Uploading...' : '📤 Upload Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────
// Login
// ──────────────────────────────────────────────────────
function AdminLogin() {
  const { login } = useAuth();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => { e.preventDefault(); setError(''); setLoading(true); try { await login(email, password); } catch (err: any) { setError(err.message); } finally { setLoading(false); } };
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', padding: 'var(--space-6)' }}>
      <div className="card animate-scale-in" style={{ maxWidth: 440, width: '100%', padding: 'var(--space-8)', borderTop: '4px solid var(--color-danger)' }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <div style={{ width: 56, height: 56, background: 'var(--color-danger-bg)', color: 'var(--color-danger-text)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.5rem', margin: '0 auto var(--space-4)' }}>A</div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800 }}>Admin Login</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>Mission100 Admin Panel</p>
        </div>
        {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-5)', fontSize: 'var(--font-size-sm)' }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
          <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} required /></div>
          <button className="btn btn-primary btn-lg" style={{ width: '100%', backgroundColor: 'var(--color-danger)' }} disabled={loading} type="submit">{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────
// Health Plans
// ──────────────────────────────────────────────────────
function HealthPlansPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getPlans();
      setPlans(res.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load plans');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPlans(); }, [fetchPlans]);

  const handleCreateFreePlan = async () => {
    try {
      await api.createPlan({
        name: 'Free Health Checkup',
        description: 'A complimentary comprehensive health checkup for new users.',
        price: 0,
        features: ['General Consultation', 'Vitals Check', 'Basic Blood Panel']
      });
      fetchPlans();
    } catch (err: any) {
      alert(err.message || 'Failed to create plan');
    }
  };

  const handleDeletePlan = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this plan?')) return;
    try {
      await api.deletePlan(id);
      fetchPlans();
    } catch (err: any) {
      alert(err.message || 'Failed to delete plan');
    }
  };

  if (loading && plans.length === 0) return <div className="loading-page"><div className="spinner" /><p>Loading plans...</p></div>;

  return (
    <div className="animate-slide-up">
      <div className="page-header">
        <div><h1 className="page-title">Health Plans</h1></div>
        <button className="btn btn-primary" onClick={handleCreateFreePlan}>Create Free Checkup Plan</button>
      </div>
      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)' }}>{error}</div>}
      <div className="table-container">
        <table className="table">
          <thead><tr><th>Name</th><th>Description</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {plans.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-tertiary)' }}>No plans found</td></tr>
            ) : plans.map(p => (
              <tr key={p._id}>
                <td style={{ fontWeight: 600 }}>{p.name}</td>
                <td>{p.description}</td>
                <td>₹{p.price}</td>
                <td><span className={`badge ${p.isActive ? 'badge-green' : 'badge-gray'}`}>{p.isActive ? 'Active' : 'Inactive'}</span></td>
                <td>
                  <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-danger)' }} onClick={() => handleDeletePlan(p._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────
// App Routes
// ──────────────────────────────────────────────────────
export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>;
}

function AppRoutes() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading...</p></div>;
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <AdminLogin />} />
      <Route element={user ? <AdminLayout /> : <Navigate to="/login" />}>
        <Route path="/dashboard" element={<AdminDashboard />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/doctors" element={<DoctorsPage />} />
        <Route path="/appointments" element={<AppointmentsPage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/medical-records" element={<MedicalRecordsPage />} />
        <Route path="/content" element={<ContentPage />} />
        <Route path="/ai-logs" element={<AILogsPage />} />
        <Route path="/audit" element={<AuditPage />} />
        <Route path="/plans" element={<HealthPlansPage />} />
        <Route path="/checkups" element={<HealthCheckupsPage />} />
      </Route>
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
    </Routes>
  );
}
