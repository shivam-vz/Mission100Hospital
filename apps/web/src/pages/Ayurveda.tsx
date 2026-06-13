// ═══════════════════════════════════════════════════
// Mission100 — Ayurveda Dosha Assessment Page
// ═══════════════════════════════════════════════════

import { useEffect, useState } from 'react';
import api from '../services/api';

interface DoshaRecommendations {
    diet: string[];
    lifestyle: string[];
    herbs: string[];
    yogaPractices: string[];
    exerciseTypes: string[];
}

interface AyurvedaData {
    primaryDosha: string;
    doshaScores: { vata: number; pitta: number; kapha: number };
    prakriti: string;
    recommendations: DoshaRecommendations;
}

const doshaQuestions = [
    {
        title: 'Body Frame',
        options: [
            { text: 'Thin, hard to gain weight', dosha: 'vata' },
            { text: 'Medium, muscular build', dosha: 'pitta' },
            { text: 'Broad, easily gain weight', dosha: 'kapha' },
        ],
    },
    {
        title: 'Digestion',
        options: [
            { text: 'Irregular, prone to gas', dosha: 'vata' },
            { text: 'Quick, strong hunger', dosha: 'pitta' },
            { text: 'Slow, heavy feeling', dosha: 'kapha' },
        ],
    },
    {
        title: 'Sleep Pattern',
        options: [
            { text: 'Light, easily interrupted', dosha: 'vata' },
            { text: 'Sound but short', dosha: 'pitta' },
            { text: 'Deep, hard to wake up', dosha: 'kapha' },
        ],
    },
    {
        title: 'Skin Type',
        options: [
            { text: 'Dry, rough, cool', dosha: 'vata' },
            { text: 'Sensitive, warm, oily', dosha: 'pitta' },
            { text: 'Thick, smooth, cool', dosha: 'kapha' },
        ],
    },
    {
        title: 'Mind & Emotions',
        options: [
            { text: 'Creative, anxious, quick', dosha: 'vata' },
            { text: 'Focused, driven, intense', dosha: 'pitta' },
            { text: 'Calm, steady, loyal', dosha: 'kapha' },
        ],
    },
];

const doshaInfo: Record<string, { color: string; bg: string; desc: string; icon: string }> = {
    Vata: { color: '#7C3AED', bg: '#F3E8FF', desc: 'Creative and energetic. Governed by air and space elements. Focus on warm, grounding foods and routines.', icon: '💨' },
    Pitta: { color: '#DC2626', bg: '#FEF2F2', desc: 'Driven and fiery with strong metabolism. Governed by fire and water. Focus on cooling foods and moderation.', icon: '🔥' },
    Kapha: { color: '#2563EB', bg: '#EFF6FF', desc: 'Calm and steady with strong endurance. Governed by earth and water. Focus on stimulation and light foods.', icon: '🌍' },
};

export default function Ayurveda() {
    const [data, setData] = useState<AyurvedaData | null>(null);
    const [loading, setLoading] = useState(true);
    const [step, setStep] = useState(-1); // -1 = show profile, >= 0 = assessment
    const [answers, setAnswers] = useState<string[]>([]);
    const [_submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState<string | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await api.getAyurvedaProfile();
            const d = res?.data || res;
            setData(d);
        } catch (err) {
            console.error('Ayurveda fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = (dosha: string) => {
        const newAnswers = [...answers, dosha];
        setAnswers(newAnswers);

        if (step < doshaQuestions.length - 1) {
            setStep(step + 1);
        } else {
            // Submit assessment
            handleSubmitAssessment(newAnswers);
        }
    };

    const handleSubmitAssessment = async (finalAnswers: string[]) => {
        setSubmitting(true);
        try {
            // Calculate dosha from answers
            const counts: Record<string, number> = { vata: 0, pitta: 0, kapha: 0 };
            finalAnswers.forEach(a => { counts[a] = (counts[a] || 0) + 1; });
            const primary = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
            const doshaMap: Record<string, string> = { vata: 'Vata', pitta: 'Pitta', kapha: 'Kapha' };

            await api.submitAyurvedaAssessment({
                primaryDosha: doshaMap[primary],
                doshaScores: {
                    vata: counts.vata,
                    pitta: counts.pitta,
                    kapha: counts.kapha,
                },
                answers: finalAnswers,
            });
            setResult(doshaMap[primary]);
            await fetchData();
        } catch (err) {
            console.error('Ayurveda submit error:', err);
        } finally {
            setSubmitting(false);
        }
    };

    const handleRetake = () => {
        setStep(0);
        setAnswers([]);
        setResult(null);
    };

    if (loading) {
        return (
            <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
                <p style={{ color: '#64748B' }}>Loading Ayurveda profile…</p>
            </div>
        );
    }

    const dosha = result || data?.primaryDosha || 'Unknown';
    const info = doshaInfo[dosha] || { color: '#64748B', bg: '#F1F5F9', desc: '', icon: '🌿' };

    // Assessment UI
    if (step >= 0 && !result) {
        const q = doshaQuestions[step];
        return (
            <div className="page-content">
                <div style={{ marginBottom: 32 }}>
                    <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', margin: '0 0 4px 0' }}>
                        🌿 Dosha Assessment
                    </h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 16 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B' }}>
                            Question {step + 1} of {doshaQuestions.length}
                        </span>
                        <div style={{ flex: 1, height: 6, background: '#E2E8F0', borderRadius: 3, overflow: 'hidden' }}>
                            <div style={{
                                height: '100%',
                                width: `${((step + 1) / doshaQuestions.length) * 100}%`,
                                background: '#20B2AA',
                                borderRadius: 3,
                                transition: 'width 0.3s',
                            }} />
                        </div>
                    </div>
                </div>

                <div style={{
                    background: '#FFF',
                    borderRadius: 24,
                    padding: 32,
                    border: '1px solid #E2E8F0',
                    marginBottom: 24,
                }}>
                    <h3 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', margin: '0 0 24px 0', textAlign: 'center' }}>
                        {q.title}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {q.options.map((opt, i) => (
                            <button
                                key={i}
                                onClick={() => handleAnswer(opt.dosha)}
                                style={{
                                    width: '100%',
                                    padding: '18px 20px',
                                    borderRadius: 16,
                                    background: '#F8FAFC',
                                    border: '2px solid #E2E8F0',
                                    cursor: 'pointer',
                                    fontSize: 15,
                                    fontWeight: 600,
                                    color: '#334155',
                                    textAlign: 'left',
                                    transition: 'all 0.15s',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = '#20B2AA';
                                    e.currentTarget.style.background = '#F0FDFA';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = '#E2E8F0';
                                    e.currentTarget.style.background = '#F8FAFC';
                                }}
                            >
                                {opt.text}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // Main profile view
    return (
        <div className="page-content">
            {/* Header */}
            <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', margin: '0 0 4px 0' }}>
                    🌿 Ayurveda
                </h2>
                <p style={{ fontSize: 13, color: '#64748B', margin: 0 }}>Understanding your mind-body constitution</p>
            </div>

            {/* Dosha Result Card */}
            <div style={{
                background: info.bg,
                borderRadius: 24,
                padding: 32,
                marginBottom: 24,
                textAlign: 'center',
                border: `2px solid ${info.color}20`,
            }}>
                <div style={{ fontSize: 48, marginBottom: 8 }}>{info.icon}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: info.color, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>
                    Dominant Dosha
                </div>
                <div style={{ fontSize: 40, fontWeight: 800, color: info.color, marginBottom: 12 }}>
                    {dosha}
                </div>
                <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.6, maxWidth: 280, margin: '0 auto' }}>
                    {info.desc}
                </p>

                {/* Dosha Scores */}
                {data?.doshaScores && (
                    <div style={{ display: 'flex', gap: 12, marginTop: 20, justifyContent: 'center' }}>
                        {(['vata', 'pitta', 'kapha'] as const).map((d) => (
                            <div key={d} style={{
                                background: '#FFF',
                                borderRadius: 12,
                                padding: '10px 16px',
                                border: `1px solid ${d === dosha.toLowerCase() ? info.color : '#E2E8F0'}`,
                                opacity: d === dosha.toLowerCase() ? 1 : 0.7,
                            }}>
                                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'capitalize' }}>{d}</div>
                                <div style={{ fontSize: 18, fontWeight: 800, color: '#0F172A' }}>{data.doshaScores[d]}</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Recommendations */}
            {data?.recommendations && (
                <>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: '0 0 14px 0' }}>
                        Recommendations
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
                        {[
                            { title: '🥗 Diet', items: data.recommendations.diet },
                            { title: '🧘 Lifestyle', items: data.recommendations.lifestyle },
                            { title: '🌱 Herbs', items: data.recommendations.herbs },
                            { title: '🧘‍♀️ Yoga', items: data.recommendations.yogaPractices },
                        ].map((cat, i) => (
                            <div key={i} style={{
                                background: '#FFF',
                                borderRadius: 16,
                                padding: 16,
                                border: '1px solid #E2E8F0',
                            }}>
                                <h4 style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', margin: '0 0 8px 0' }}>
                                    {cat.title}
                                </h4>
                                <ul style={{ margin: 0, padding: '0 0 0 16px' }}>
                                    {(cat.items || []).slice(0, 3).map((item: string, j: number) => (
                                        <li key={j} style={{ fontSize: 12, color: '#475569', marginBottom: 4, lineHeight: 1.4 }}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Exercise Recommendations */}
            {data?.recommendations?.exerciseTypes && (
                <div style={{ marginBottom: 24 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: '0 0 12px 0' }}>
                        🏃 Exercise
                    </h3>
                    <div style={{ background: '#FFF', borderRadius: 16, padding: 16, border: '1px solid #E2E8F0' }}>
                        <ul style={{ margin: 0, padding: '0 0 0 16px' }}>
                            {(data.recommendations.exerciseTypes || []).map((item: string, i: number) => (
                                <li key={i} style={{ fontSize: 13, color: '#475569', marginBottom: 6, lineHeight: 1.4 }}>{item}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <button
                    onClick={handleRetake}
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
                    📋 {data ? 'Retake Assessment' : 'Take Dosha Assessment'}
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
                    📞 Book Ayurveda Expert
                </button>
            </div>
        </div>
    );
}