// ═══════════════════════════════════════════════════
// Mission100 — Prescriptions (Mobile App Style)
// ═══════════════════════════════════════════════════

import { useState, useEffect } from 'react';
import { api } from '../services/api';

export default function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        const res = await api.getPrescriptions();
        if (res.success) {
          setPrescriptions(res.data);
        }
      } catch (err) {
        console.error('Failed to fetch prescriptions', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPrescriptions();
  }, []);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ background: 'var(--white)', padding: '12px 20px 16px', borderBottom: '1px solid var(--border)' }}>
        <h1 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Prescriptions</h1>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>Your digital prescriptions</p>
      </div>

      <div style={{ padding: 16, flex: 1, overflowY: 'auto' }}>
        {loading ? (
          <div className="loading-screen" style={{ marginTop: 40 }}><div className="spinner"></div></div>
        ) : prescriptions.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {prescriptions.map((rx: any) => (
              <div key={rx._id} className="card" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--yellow-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
                      💊
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                        Dr. {rx.doctor?.user?.profile?.firstName} {rx.doctor?.user?.profile?.lastName}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {new Date(rx.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
                <div style={{ background: 'var(--gray-50)', padding: 12, borderRadius: 12, fontSize: '0.85rem' }}>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>Diagnosis:</div>
                  <div style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>{rx.diagnosis}</div>
                  
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>Medicines:</div>
                  <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--text-secondary)' }}>
                    {rx.medicines?.map((m: any, i: number) => (
                      <li key={i}>{m.name} - {m.dosage} ({m.frequency})</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state" style={{ paddingTop: 60 }}>
            <div className="empty-state-icon">💊</div>
            <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 6 }}>No prescriptions yet</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Your prescriptions from consultations will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
