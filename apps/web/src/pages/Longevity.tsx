// ═══════════════════════════════════════════════════
// Mission100 — Longevity Page
// ═══════════════════════════════════════════════════

import { useEffect, useState } from 'react';
import api from '../services/api';

interface LongevityFactor {
    name: string;
    score: number;
    status: string;
}

interface BioMarker {
    name: string;
    value: string;
    status: string;
}

interface LongevityData {
    biologicalAge: number;
    actualAge: number;
    factors: LongevityFactor[];
    bioMarkers: BioMarker[];
    recommendations: string[];
}

const defaultFactors: LongevityFactor[] = [
    { name: 'Sleep Quality', score: 85, status: 'Optimal' },
    { name: 'Exercise', score: 72, status: 'Good' },
    { name: 'Nutrition', score: 55, status: 'Needs Work' },
    { name: 'Stress Levels', score: 60, status: 'Moderate' },
    { name: 'Social Connection', score: 78, status: 'Good' },
    { name: 'Hydration', score: 65, status: 'Moderate' },
];

const factorIcons: Record<string, string> = {
    'Sleep Quality': '😴',
    'Exercise': '🏋️',
    'Nutrition': '🥗',
    'Stress Levels': '🧘',
    'Social Connection': '🤝',
    'Hydration': '💧',
};

const getStatusStyle = (status: string) => {
    switch (status) {
        case 'Optimal': return { color: '#16A34A', bg: '#F0FDF4' };
        case 'Good': return { color: '#2563EB', bg: '#EFF6FF' };
        case 'Moderate': return { color: '#D97706', bg: '#FEF9C3' };
        case 'Needs Work': return { color: '#DC2626', bg: '#FEF2F2' };
        default: return { color: '#64748B', bg: '#F1F5F9' };
    }
};

export default function Longevity() {
    const [data, setData] = useState<LongevityData | null>(null);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState<{ biologicalAge: number; actualAge: number }>({
        biologicalAge: 0,
        actualAge: 0,
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await api.getLongevityProfile();
            const d = res?.data || res;
            // Transform API object-based factors to array-based
            const factorsArr: LongevityFactor[] = d?.factors
                ? Object.entries(d.factors as Record<string, { score: number; label: string; recommendation: string }>).map(([key, val]) => ({
                    name: key.replace(/([A-Z])/g, ' $1').replace(/^./, (c: string) => c.toUpperCase()),
                    score: val.score || 0,
                    status: val.label || 'Moderate',
                }))
                : defaultFactors;
            // Transform API object-based bioMarkers to array-based
            const bioMarkersArr: BioMarker[] = d?.bioMarkers
                ? Object.entries(d.bioMarkers as Record<string, string | number>).map(([key, val]) => ({
                    name: key.replace(/([A-Z])/g, ' $1').replace(/^./, (c: string) => c.toUpperCase()),
                    value: String(val),
                    status: 'Normal',
                }))
                : [];
            setData({
                ...d,
                factors: factorsArr,
                bioMarkers: bioMarkersArr,
            });
            setForm({
                biologicalAge: d?.biologicalAge || 0,
                actualAge: d?.actualAge || 0,
            });
        } catch (err) {
            console.error('Longevity fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await api.updateLongevityProfile(form);
            await fetchData();
            setShowForm(false);
        } catch (err) {
            console.error('Longevity update error:', err);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
                <p style={{ color: '#64748B' }}>Loading longevity data…</p>
            </div>
        );
    }

    const biologicalAge = data?.biologicalAge ?? 0;
    const actualAge = data?.actualAge ?? 0;
    const ageDiff = actualAge - biologicalAge;
    const agingPace = actualAge > 0 ? ((1 - biologicalAge / actualAge) * 100).toFixed(0) : '0';
    const isYounger = ageDiff > 0;

    const factors = data?.factors || defaultFactors;
    const bioMarkers = data?.bioMarkers || [];
    const recommendations = data?.recommendations || [];

    return (
        <div className="page-content">
            {/* Header */}
            <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', margin: '0 0 4px 0' }}>
                    🧬 Longevity
                </h2>
                <p style={{ fontSize: 13, color: '#64748B', margin: 0 }}>Track your biological age and optimize your healthspan</p>
            </div>

            {/* Biological Age Hero Card */}
            <div style={{
                background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
                borderRadius: 24,
                padding: 32,
                marginBottom: 24,
                textAlign: 'center',
                color: '#FFF',
            }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#94A3B8', marginBottom: 8 }}>
                    Biological Age
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 8, marginBottom: 12 }}>
                    <span style={{ fontSize: 64, fontWeight: 800, color: isYounger ? '#22C55E' : '#F59E0B', lineHeight: 1 }}>
                        {biologicalAge}
                    </span>
                    <span style={{ fontSize: 24, fontWeight: 600, color: '#64748B' }}>
                        / {actualAge} yrs
                    </span>
                </div>
                <div style={{
                    display: 'inline-block',
                    background: isYounger ? 'rgba(34,197,94,0.2)' : 'rgba(245,158,11,0.2)',
                    padding: '8px 16px',
                    borderRadius: 16,
                    marginBottom: 16,
                }}>
                    <span style={{
                        color: isYounger ? '#4ADE80' : '#FBBF24',
                        fontWeight: 700,
                        fontSize: 14,
                    }}>
                        {isYounger
                            ? `You are aging ${agingPace}% slower than your chronological age!`
                            : `Your biological age is ${Math.abs(ageDiff)} years above your actual age.`}
                    </span>
                </div>

                {/* Age visualization */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: 24 }}>
                    <div>
                        <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', marginBottom: 4 }}>Chronological</div>
                        <div style={{
                            width: 64,
                            height: 64,
                            borderRadius: '50%',
                            border: '3px solid #475569',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 18,
                            fontWeight: 800,
                            color: '#94A3B8',
                        }}>{actualAge}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', color: '#4ADE80', fontSize: 20 }}>→</div>
                    <div>
                        <div style={{ fontSize: 11, fontWeight: 600, color: '#4ADE80', marginBottom: 4 }}>Biological</div>
                        <div style={{
                            width: 64,
                            height: 64,
                            borderRadius: '50%',
                            border: `3px solid ${isYounger ? '#22C55E' : '#F59E0B'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 18,
                            fontWeight: 800,
                            color: isYounger ? '#4ADE80' : '#FBBF24',
                        }}>{biologicalAge}</div>
                    </div>
                </div>
            </div>

            {/* Longevity Factors */}
            <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: '0 0 12px 0' }}>
                Key Longevity Factors
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                {factors.map((factor, i) => {
                    const statusStyle = getStatusStyle(factor.status);
                    return (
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
                                width: 44,
                                height: 44,
                                borderRadius: 12,
                                background: '#F1F5F9',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 22,
                                flexShrink: 0,
                            }}>
                                {factorIcons[factor.name] || '📊'}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                    <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>{factor.name}</span>
                                    <span style={{
                                        fontSize: 11,
                                        fontWeight: 700,
                                        color: statusStyle.color,
                                        background: statusStyle.bg,
                                        padding: '3px 10px',
                                        borderRadius: 8,
                                    }}>
                                        {factor.status}
                                    </span>
                                </div>
                                <div style={{
                                    height: 6,
                                    background: '#E2E8F0',
                                    borderRadius: 3,
                                    overflow: 'hidden',
                                }}>
                                    <div style={{
                                        height: '100%',
                                        width: `${factor.score}%`,
                                        background: statusStyle.color,
                                        borderRadius: 3,
                                        transition: 'width 0.5s ease',
                                    }} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Bio Markers */}
            {bioMarkers.length > 0 && (
                <>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: '0 0 12px 0' }}>
                        🩺 Bio Markers
                    </h3>
                    <div style={{
                        background: '#FFF',
                        borderRadius: 20,
                        padding: 16,
                        border: '1px solid #E2E8F0',
                        marginBottom: 24,
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 12,
                    }}>
                        {bioMarkers.map((marker, i) => {
                            const style = getStatusStyle(marker.status);
                            return (
                                <div key={i} style={{
                                    background: '#F8FAFC',
                                    borderRadius: 12,
                                    padding: 12,
                                    textAlign: 'center',
                                }}>
                                    <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginBottom: 4 }}>
                                        {marker.name}
                                    </div>
                                    <div style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', marginBottom: 4 }}>
                                        {marker.value}
                                    </div>
                                    <span style={{
                                        fontSize: 10,
                                        fontWeight: 700,
                                        color: style.color,
                                        background: style.bg,
                                        padding: '2px 8px',
                                        borderRadius: 6,
                                    }}>
                                        {marker.status}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            {/* Recommendations */}
            {recommendations.length > 0 && (
                <>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: '0 0 12px 0' }}>
                        💡 Personalized Recommendations
                    </h3>
                    <div style={{
                        background: '#FFF',
                        borderRadius: 20,
                        padding: 16,
                        border: '1px solid #E2E8F0',
                        marginBottom: 24,
                    }}>
                        <ul style={{ margin: 0, padding: '0 0 0 18px' }}>
                            {recommendations.map((rec, i) => (
                                <li key={i} style={{ fontSize: 13, color: '#475569', marginBottom: 8, lineHeight: 1.5 }}>{rec}</li>
                            ))}
                        </ul>
                    </div>
                </>
            )}

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <button
                    onClick={() => setShowForm(!showForm)}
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
                    {showForm ? 'Cancel' : '📝 Update Profile'}
                </button>
                <button style={{
                    width: '100%',
                    padding: '16px 24px',
                    borderRadius: 16,
                    background: '#FFF',
                    color: '#475569',
                    fontSize: 14,
                    fontWeight: 600,
                    border: '1px solid #CBD5E1',
                    cursor: 'pointer',
                }}>
                    🎯 Get Personalized Plan
                </button>
            </div>

            {/* Update Form */}
            {showForm && (
                <div style={{
                    marginTop: 24,
                    background: '#FFF',
                    borderRadius: 20,
                    padding: 24,
                    border: '1px solid #E2E8F0',
                }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: '0 0 20px 0' }}>
                        Update Longevity Profile
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
                        <div>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#64748B', marginBottom: 6 }}>
                                Chronological Age (years)
                            </label>
                            <input
                                type="number"
                                value={form.actualAge}
                                onChange={(e) => setForm(prev => ({ ...prev, actualAge: Number(e.target.value) }))}
                                min="1" max="150"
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
                                }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#64748B', marginBottom: 6 }}>
                                Biological Age (years)
                            </label>
                            <input
                                type="number"
                                value={form.biologicalAge}
                                onChange={(e) => setForm(prev => ({ ...prev, biologicalAge: Number(e.target.value) }))}
                                min="1" max="150"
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
                                }}
                            />
                        </div>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        style={{
                            width: '100%',
                            padding: '14px 24px',
                            borderRadius: 14,
                            background: saving ? '#94A3B8' : '#20B2AA',
                            color: '#FFF',
                            fontSize: 15,
                            fontWeight: 700,
                            border: 'none',
                            cursor: saving ? 'not-allowed' : 'pointer',
                        }}
                    >
                        {saving ? 'Saving…' : '💾 Save Profile'}
                    </button>
                </div>
            )}
        </div>
    );
}