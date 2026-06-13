// ═══════════════════════════════════════════════════
// Mission100 — Happiness / Mental Well-being Page
// ═══════════════════════════════════════════════════

import { useEffect, useState } from 'react';
import api from '../services/api';

interface HappinessEntry {
    date: string;
    mood: number;
    energy: number;
    sleepHours: number;
    stressLevel: number;
    happinessScore: number;
}

interface HappinessData {
    happinessScore: number;
    trend: string;
    latest: HappinessEntry;
    entries: HappinessEntry[];
    average: number;
}

const recommendations = [
    { icon: '🧘‍♀️', title: 'Guided Meditation', desc: '10 mins • Reduces anxiety', bg: '#F0FDF4', color: '#166534' },
    { icon: '🎶', title: 'Focus Music', desc: 'Binaural beats for calm', bg: '#EFF6FF', color: '#1E40AF' },
    { icon: '📖', title: 'Gratitude Journal', desc: '5 mins daily practice', bg: '#FEF9C3', color: '#854D0E' },
    { icon: '🚶', title: 'Nature Walk', desc: '20 mins outdoors', bg: '#F3E8FF', color: '#6B21A8' },
];

const moodEmojis = ['😢', '😟', '😐', '🙂', '😊', '😄', '🥳', '😍', '🤩', '🌟'];

export default function Happiness() {
    const [data, setData] = useState<HappinessData | null>(null);
    const [loading, setLoading] = useState(true);
    const [showAssessment, setShowAssessment] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    // Assessment form state
    const [mood, setMood] = useState(7);
    const [energy, setEnergy] = useState(6);
    const [sleepHours, setSleepHours] = useState(7);
    const [stressLevel, setStressLevel] = useState(4);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await api.getHappinessIndex();
            const d = res?.data || res;
            // Transform API response to frontend shape
            setData({
                happinessScore: d?.average ?? d?.latest?.happinessScore ?? 0,
                trend: d?.trend || 'stable',
                average: d?.average || 0,
                latest: d?.latest || null,
                entries: (d?.history || []).map((e: any) => ({
                    date: e.date,
                    mood: e.mood || 0,
                    energy: e.energyLevel || 0,
                    sleepHours: e.sleepHours || 0,
                    stressLevel: e.stressLevel || 0,
                    happinessScore: e.score || e.happinessScore || 0,
                })),
            });
        } catch (err) {
            console.error('Happiness fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        try {
            await api.submitHappiness({
                mood,
                energyLevel: energy,
                sleepHours,
                stressLevel,
            });
            setSubmitted(true);
            await fetchData();
            setTimeout(() => {
                setSubmitted(false);
                setShowAssessment(false);
            }, 2500);
        } catch (err) {
            console.error('Happiness submit error:', err);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
                <p style={{ color: '#64748B' }}>Loading well-being data…</p>
            </div>
        );
    }

    const score = data?.happinessScore ?? data?.latest?.happinessScore ?? 0;
    const trend = data?.trend || 'stable';
    const trendEmoji = trend === 'improving' ? '📈' : trend === 'declining' ? '📉' : '📊';
    const trendColor = trend === 'improving' ? '#16A34A' : trend === 'declining' ? '#DC2626' : '#64748B';

    const getStatus = (s: number) => {
        if (s >= 80) return { label: 'Excellent', color: '#16A34A', bg: '#F0FDF4' };
        if (s >= 60) return { label: 'Good', color: '#2563EB', bg: '#EFF6FF' };
        if (s >= 40) return { label: 'Fair', color: '#D97706', bg: '#FEF9C3' };
        return { label: 'Needs Attention', color: '#DC2626', bg: '#FEF2F2' };
    };

    const status = getStatus(score);

    return (
        <div className="page-content">
            {/* Header */}
            <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', margin: '0 0 4px 0' }}>
                    😊 Mental Well-being
                </h2>
                <p style={{ fontSize: 13, color: '#64748B', margin: 0 }}>Track your happiness and emotional health</p>
            </div>

            {/* Score Card */}
            <div style={{
                background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
                borderRadius: 24,
                padding: 32,
                marginBottom: 24,
                textAlign: 'center',
                color: '#FFF',
            }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#94A3B8', marginBottom: 8 }}>
                    Happiness Index
                </div>
                <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1, marginBottom: 4 }}>
                    {score}
                    <span style={{ fontSize: 22, fontWeight: 600, color: '#94A3B8' }}>/100</span>
                </div>
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 14px',
                    borderRadius: 12,
                    background: status.bg,
                    color: status.color,
                    fontSize: 14,
                    fontWeight: 800,
                    marginBottom: 12,
                }}>
                    {status.label}
                </div>
                <div style={{
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: 14,
                    padding: 14,
                    fontSize: 13,
                    color: '#E2E8F0',
                    lineHeight: 1.6,
                }}>
                    {score >= 80
                        ? 'You\'re thriving! Keep up the amazing work maintaining your well-being.'
                        : score >= 60
                            ? 'You\'re doing well. A few small adjustments can boost your happiness further.'
                            : score >= 40
                                ? 'Your well-being needs attention. Try incorporating self-care activities.'
                                : 'It\'s okay to not be okay. Consider reaching out to a professional for support.'}
                </div>
            </div>

            {/* Quick Stats */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                marginBottom: 24,
            }}>
                <div style={{ background: '#FFF', borderRadius: 16, padding: 16, border: '1px solid #E2E8F0', textAlign: 'center' }}>
                    <div style={{ fontSize: 24, marginBottom: 4 }}>{trendEmoji}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Trend</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: trendColor, textTransform: 'capitalize' }}>{trend}</div>
                </div>
                <div style={{ background: '#FFF', borderRadius: 16, padding: 16, border: '1px solid #E2E8F0', textAlign: 'center' }}>
                    <div style={{ fontSize: 24, marginBottom: 4 }}>📊</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Average</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>{data?.average || score}/100</div>
                </div>
                <div style={{ background: '#FFF', borderRadius: 16, padding: 16, border: '1px solid #E2E8F0', textAlign: 'center' }}>
                    <div style={{ fontSize: 24, marginBottom: 4 }}>😴</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Sleep</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>
                        {data?.latest?.sleepHours || '—'} hrs
                    </div>
                </div>
                <div style={{ background: '#FFF', borderRadius: 16, padding: 16, border: '1px solid #E2E8F0', textAlign: 'center' }}>
                    <div style={{ fontSize: 24, marginBottom: 4 }}>⚡</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Energy</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>
                        {data?.latest?.energy || '—'}/10
                    </div>
                </div>
            </div>

            {/* History */}
            {data?.entries && data.entries.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: '0 0 12px 0' }}>
                        Recent History
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {data.entries.slice(0, 5).map((entry, i) => (
                            <div key={i} style={{
                                background: '#FFF',
                                borderRadius: 14,
                                padding: '12px 16px',
                                border: '1px solid #E2E8F0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <span style={{ fontSize: 20 }}>{moodEmojis[Math.min(entry.mood - 1, 9)] || '😐'}</span>
                                    <div>
                                        <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
                                            {new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        </div>
                                        <div style={{ fontSize: 11, color: '#64748B' }}>
                                            Stress: {entry.stressLevel}/10
                                        </div>
                                    </div>
                                </div>
                                <span style={{
                                    fontSize: 14,
                                    fontWeight: 800,
                                    color: entry.happinessScore >= 70 ? '#16A34A' : entry.happinessScore >= 40 ? '#D97706' : '#DC2626',
                                    background: entry.happinessScore >= 70 ? '#F0FDF4' : entry.happinessScore >= 40 ? '#FEF9C3' : '#FEF2F2',
                                    padding: '4px 10px',
                                    borderRadius: 10,
                                }}>
                                    {entry.happinessScore}/100
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Recommendations */}
            <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: '0 0 12px 0' }}>
                Recommendations
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                {recommendations.map((rec, i) => (
                    <div key={i} style={{
                        background: '#FFF',
                        borderRadius: 16,
                        padding: 16,
                        border: '1px solid #E2E8F0',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                    }}>
                        <div style={{
                            width: 48,
                            height: 48,
                            borderRadius: 14,
                            background: rec.bg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 24,
                            flexShrink: 0,
                        }}>
                            {rec.icon}
                        </div>
                        <div>
                            <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>{rec.title}</div>
                            <div style={{ fontSize: 12, color: '#64748B' }}>{rec.desc}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Assessment Form Toggle */}
            {!showAssessment ? (
                <button
                    onClick={() => setShowAssessment(true)}
                    style={{
                        width: '100%',
                        padding: '16px 24px',
                        borderRadius: 16,
                        background: 'linear-gradient(135deg, #20B2AA, #0D9488)',
                        color: '#FFF',
                        fontSize: 15,
                        fontWeight: 700,
                        border: 'none',
                        cursor: 'pointer',
                    }}
                >
                    📋 Take Assessment
                </button>
            ) : submitted ? (
                <div style={{
                    background: '#F0FDF4',
                    borderRadius: 16,
                    padding: 24,
                    textAlign: 'center',
                    border: '1px solid #BBF7D0',
                }}>
                    <div style={{ fontSize: 40, marginBottom: 8 }}>✅</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: '#166534' }}>Assessment Submitted!</div>
                    <div style={{ fontSize: 13, color: '#16A34A', marginTop: 4 }}>Your response has been recorded.</div>
                </div>
            ) : (
                <div style={{
                    background: '#FFF',
                    borderRadius: 20,
                    padding: 24,
                    border: '1px solid #E2E8F0',
                    marginTop: 24,
                }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: '0 0 20px 0' }}>
                        Daily Check-in
                    </h3>

                    {/* Mood */}
                    <div style={{ marginBottom: 20 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>😊 Mood</span>
                            <span style={{ fontSize: 13, fontWeight: 700, color: '#20B2AA' }}>{mood}/10</span>
                        </div>
                        <input type="range" min="1" max="10" value={mood} onChange={(e) => setMood(Number(e.target.value))}
                            style={{ width: '100%', accentColor: '#20B2AA' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, marginTop: 4 }}>
                            {moodEmojis.map((e, i) => (
                                <span key={i} style={{ opacity: i + 1 === mood ? 1 : 0.3, fontSize: i + 1 === mood ? 22 : 16, transition: 'all 0.2s' }}>{e}</span>
                            ))}
                        </div>
                    </div>

                    {/* Energy */}
                    <div style={{ marginBottom: 20 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>⚡ Energy</span>
                            <span style={{ fontSize: 13, fontWeight: 700, color: '#20B2AA' }}>{energy}/10</span>
                        </div>
                        <input type="range" min="1" max="10" value={energy} onChange={(e) => setEnergy(Number(e.target.value))}
                            style={{ width: '100%', accentColor: '#20B2AA' }} />
                    </div>

                    {/* Sleep */}
                    <div style={{ marginBottom: 20 }}>
                        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>
                            😴 Sleep (hours)
                        </label>
                        <input type="number" value={sleepHours} onChange={(e) => setSleepHours(Number(e.target.value))}
                            min="0" max="24" step="0.5"
                            style={{
                                width: '100%',
                                padding: '10px 14px',
                                borderRadius: 12,
                                border: '1px solid #CBD5E1',
                                fontSize: 14,
                                fontWeight: 600,
                                color: '#0F172A',
                                outline: 'none',
                                boxSizing: 'border-box',
                            }} />
                    </div>

                    {/* Stress */}
                    <div style={{ marginBottom: 24 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>😰 Stress Level</span>
                            <span style={{ fontSize: 13, fontWeight: 700, color: '#20B2AA' }}>{stressLevel}/10</span>
                        </div>
                        <input type="range" min="1" max="10" value={stressLevel} onChange={(e) => setStressLevel(Number(e.target.value))}
                            style={{ width: '100%', accentColor: '#20B2AA' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#94A3B8' }}>
                            <span>Relaxed</span>
                            <span>Very Stressed</span>
                        </div>
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={submitting}
                        style={{
                            width: '100%',
                            padding: '14px 24px',
                            borderRadius: 14,
                            background: submitting ? '#94A3B8' : '#20B2AA',
                            color: '#FFF',
                            fontSize: 15,
                            fontWeight: 700,
                            border: 'none',
                            cursor: submitting ? 'not-allowed' : 'pointer',
                        }}
                    >
                        {submitting ? 'Submitting…' : '💾 Submit Assessment'}
                    </button>
                </div>
            )}
        </div>
    );
}