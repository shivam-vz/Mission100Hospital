// ═══════════════════════════════════════════════════
// Mission100 — Fitness Tracker Page
// ═══════════════════════════════════════════════════

import { useEffect, useState } from 'react';
import api from '../services/api';

interface Exercise {
    name: string;
    duration: number;
    calories: number;
}

interface FitnessData {
    steps: number;
    calories: number;
    distance: number;
    activeMinutes: number;
    heartRate: number;
    sleep: number;
    waterIntake: number;
    exercises: Exercise[];
    weeklySteps: { day: string; steps: number }[];
}

interface FitnessForm {
    steps: number;
    calories: number;
    distance: number;
    activeMinutes: number;
    sleep: number;
    waterIntake: number;
}

const getDefaultWeekly = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days.map(day => ({ day, steps: 0 }));
};

export default function Fitness() {
    const [data, setData] = useState<FitnessData | null>(null);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState<FitnessForm>({
        steps: 0,
        calories: 0,
        distance: 0,
        activeMinutes: 0,
        sleep: 0,
        waterIntake: 0,
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await api.getFitnessData();
            const d = res?.data || res;
            const today = d?.today || {};
            setData({
                steps: today.steps || 0,
                calories: today.calories || 0,
                distance: today.distance || 0,
                activeMinutes: today.activeMinutes || 0,
                heartRate: today.heartRate?.avg || 0,
                sleep: today.sleep?.hours || 0,
                waterIntake: today.waterIntake || 0,
                exercises: today.exercises || [],
                weeklySteps: d?.weekly || getDefaultWeekly(),
            });
            setForm({
                steps: today.steps || 0,
                calories: today.calories || 0,
                distance: today.distance || 0,
                activeMinutes: today.activeMinutes || 0,
                sleep: today.sleep?.hours || 0,
                waterIntake: today.waterIntake || 0,
            });
        } catch (err) {
            console.error('Fitness fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await api.updateFitnessData(form);
            await fetchData();
            setShowForm(false);
        } catch (err) {
            console.error('Fitness update error:', err);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
                <p style={{ color: '#64748B' }}>Loading fitness data…</p>
            </div>
        );
    }

    const stats = [
        { icon: '👟', label: 'Steps', value: (data?.steps || 0).toLocaleString(), unit: 'steps' },
        { icon: '🔥', label: 'Calories', value: (data?.calories || 0).toLocaleString(), unit: 'kcal' },
        { icon: '📍', label: 'Distance', value: (data?.distance || 0).toFixed(1), unit: 'km' },
        { icon: '⏱️', label: 'Active Min', value: data?.activeMinutes || 0, unit: 'min' },
        { icon: '❤️', label: 'Heart Rate', value: data?.heartRate || 0, unit: 'bpm' },
        { icon: '😴', label: 'Sleep', value: (data?.sleep || 0).toFixed(1), unit: 'hrs' },
        { icon: '💧', label: 'Water', value: data?.waterIntake || 0, unit: 'glasses' },
    ];

    const weeklyMax = Math.max(...(data?.weeklySteps?.map(w => w.steps) || [1]));

    return (
        <div className="page-content">
            {/* Header */}
            <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', margin: '0 0 4px 0' }}>
                    🏃 Fitness Tracker
                </h2>
                <p style={{ fontSize: 13, color: '#64748B', margin: 0 }}>Track your daily activity and progress</p>
            </div>

            {/* Stats Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                marginBottom: 24,
            }}>
                {stats.map((s, i) => (
                    <div key={i} style={{
                        background: '#FFF',
                        borderRadius: 18,
                        padding: 18,
                        border: '1px solid #E2E8F0',
                    }}>
                        <div style={{ fontSize: 22, marginBottom: 8 }}>{s.icon}</div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>
                            {s.value}
                            <span style={{ fontSize: 12, fontWeight: 500, color: '#94A3B8', marginLeft: 4 }}>{s.unit}</span>
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B', marginTop: 2 }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Weekly Chart */}
            {data?.weeklySteps && data.weeklySteps.length > 0 && (
                <div style={{
                    background: '#FFF',
                    borderRadius: 20,
                    padding: 20,
                    border: '1px solid #E2E8F0',
                    marginBottom: 24,
                }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: '0 0 20px 0' }}>
                        Weekly Activity
                    </h3>
                    <div style={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        height: 130,
                        gap: 6,
                        paddingBottom: 24,
                        borderBottom: '1px solid #F1F5F9',
                    }}>
                        {data.weeklySteps.map((w, i) => (
                            <div key={i} style={{
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: 6,
                            }}>
                                <span style={{
                                    fontSize: 10,
                                    fontWeight: 700,
                                    color: '#64748B',
                                }}>{((w.steps / weeklyMax) * 100).toFixed(0)}%</span>
                                <div style={{
                                    width: '100%',
                                    maxWidth: 36,
                                    background: w.steps === weeklyMax
                                        ? 'linear-gradient(180deg, #20B2AA, #0D9488)'
                                        : '#E2E8F0',
                                    borderRadius: '8px 8px 0 0',
                                    height: `${Math.max((w.steps / weeklyMax) * 100, 6)}%`,
                                    transition: 'height 0.5s ease',
                                    minHeight: 8,
                                }} />
                                <span style={{
                                    fontSize: 11,
                                    fontWeight: 600,
                                    color: '#94A3B8',
                                    marginTop: 8,
                                }}>{w.day}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Recent Exercises */}
            {data?.exercises && data.exercises.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: '0 0 12px 0' }}>
                        Recent Exercises
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {data.exercises.map((ex, i) => (
                            <div key={i} style={{
                                background: '#FFF',
                                borderRadius: 16,
                                padding: '14px 16px',
                                border: '1px solid #E2E8F0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            }}>
                                <div>
                                    <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>{ex.name}</div>
                                    <div style={{ fontSize: 12, color: '#64748B' }}>{ex.duration} min</div>
                                </div>
                                <div style={{
                                    fontSize: 14,
                                    fontWeight: 700,
                                    color: '#16A34A',
                                    background: '#F0FDF4',
                                    padding: '4px 12px',
                                    borderRadius: 10,
                                }}>
                                    {ex.calories} kcal
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Buttons */}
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
                        transition: 'opacity 0.2s',
                    }}
                >
                    {showForm ? 'Cancel' : '📝 Log Activity'}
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
                    ⌚ Connect Device (Google Fit / Apple Health)
                </button>
            </div>

            {/* Log Activity Form */}
            {showForm && (
                <div style={{
                    marginTop: 24,
                    background: '#FFF',
                    borderRadius: 20,
                    padding: 24,
                    border: '1px solid #E2E8F0',
                }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: '0 0 20px 0' }}>
                        Log Today's Activity
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                        {([
                            { key: 'steps', label: 'Steps', min: 0, max: 50000 },
                            { key: 'calories', label: 'Calories (kcal)', min: 0, max: 5000 },
                            { key: 'distance', label: 'Distance (km)', min: 0, max: 100, step: 0.1 },
                            { key: 'activeMinutes', label: 'Active Min', min: 0, max: 300 },
                            { key: 'sleep', label: 'Sleep (hrs)', min: 0, max: 24, step: 0.5 },
                            { key: 'waterIntake', label: 'Water (glasses)', min: 0, max: 20 },
                        ] as const).map((field) => (
                            <div key={field.key}>
                                <label style={{
                                    display: 'block',
                                    fontSize: 12,
                                    fontWeight: 600,
                                    color: '#64748B',
                                    marginBottom: 6,
                                }}>
                                    {field.label}
                                </label>
                                <input
                                    type="number"
                                    value={form[field.key]}
                                    onChange={(e) => setForm(prev => ({ ...prev, [field.key]: Number(e.target.value) }))}
                                    min={field.min}
                                    max={field.max}
                                    step={'step' in field ? (field as typeof field & { step?: number }).step || 1 : 1}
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
                        ))}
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
                        {saving ? 'Saving…' : '💾 Save Activity'}
                    </button>
                </div>
            )}
        </div>
    );
}