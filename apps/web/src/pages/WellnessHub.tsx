// ═══════════════════════════════════════════════════
// Mission100 — Wellness Hub Dashboard
// ═══════════════════════════════════════════════════

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

interface WellnessStats {
    fitness: { steps: number; calories: number } | null;
    diet: { caloriesConsumed: number; target: number } | null;
    happiness: { score: number; trend: string } | null;
    ayurveda: { dosha: string } | null;
    longevity: { biologicalAge: number; actualAge: number } | null;
}

const wellnessCards = [
    {
        id: 'fitness',
        title: 'Fitness',
        subtitle: 'Steps, Calories, Activity',
        icon: (
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 20V10M12 20V4M6 20v-4" />
            </svg>
        ),
        bg: '#DCFCE7',
        color: '#166534',
        route: '/wellness/fitness',
        metric: 'steps',
    },
    {
        id: 'diet',
        title: 'Diet Plan',
        subtitle: 'Nutrition & Meals',
        icon: (
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8Z" />
                <line x1="6" y1="1" x2="6" y2="4" />
                <line x1="10" y1="1" x2="10" y2="4" />
                <line x1="14" y1="1" x2="14" y2="4" />
            </svg>
        ),
        bg: '#FEF9C3',
        color: '#854D0E',
        route: '/wellness/diet',
        metric: 'calories',
    },
    {
        id: 'happiness',
        title: 'Happiness',
        subtitle: 'Mental Well-being',
        icon: (
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                <line x1="9" y1="9" x2="9.01" y2="9" />
                <line x1="15" y1="9" x2="15.01" y2="9" />
            </svg>
        ),
        bg: '#E0F2FE',
        color: '#075985',
        route: '/wellness/happiness',
        metric: 'happiness',
    },
    {
        id: 'ayurveda',
        title: 'Ayurveda',
        subtitle: 'Dosha Assessment',
        icon: (
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5Z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
            </svg>
        ),
        bg: '#FCE7F3',
        color: '#831843',
        route: '/wellness/ayurveda',
        metric: 'dosha',
    },
    {
        id: 'longevity',
        title: 'Longevity',
        subtitle: 'Biological Age',
        icon: (
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10Z" />
                <path d="M12 6v6l4 2" />
            </svg>
        ),
        bg: '#E0E7FF',
        color: '#3730A3',
        route: '/wellness/longevity',
        metric: 'age',
    },
];

export default function WellnessHub() {
    const [stats, setStats] = useState<WellnessStats>({
        fitness: null,
        diet: null,
        happiness: null,
        ayurveda: null,
        longevity: null,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [fitnessRes, dietRes, happinessRes, ayurvedaRes, longevityRes] =
                    await Promise.allSettled([
                        api.getFitnessData(),
                        api.getDietPlan(),
                        api.getHappinessIndex(),
                        api.getAyurvedaProfile(),
                        api.getLongevityProfile(),
                    ]);

                setStats({
                    fitness: fitnessRes.status === 'fulfilled'
                        ? { steps: (fitnessRes.value as any)?.data?.today?.steps || 0, calories: (fitnessRes.value as any)?.data?.today?.calories || 0 }
                        : null,
                    diet: dietRes.status === 'fulfilled'
                        ? {
                            caloriesConsumed: (dietRes.value as any)?.data?.totalDailyCalories || 0,
                            target: (dietRes.value as any)?.data?.dailyTargets?.calories || 2000,
                        }
                        : null,
                    happiness: happinessRes.status === 'fulfilled'
                        ? { score: (happinessRes.value as any)?.data?.average || 0, trend: (happinessRes.value as any)?.data?.trend || 'stable' }
                        : null,
                    ayurveda: ayurvedaRes.status === 'fulfilled'
                        ? { dosha: (ayurvedaRes.value as any)?.data?.primaryDosha || 'Unknown' }
                        : null,
                    longevity: longevityRes.status === 'fulfilled'
                        ? {
                            biologicalAge: (longevityRes.value as any)?.data?.biologicalAge || 0,
                            actualAge: (longevityRes.value as any)?.data?.actualAge || 0,
                        }
                        : null,
                });
            } catch (err) {
                console.error('Wellness fetch failed:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const getCardMetric = (card: typeof wellnessCards[number]) => {
        switch (card.metric) {
            case 'steps':
                return stats.fitness ? `${(stats.fitness.steps / 1000).toFixed(1)}k steps` : '—';
            case 'calories':
                return stats.diet ? `${stats.diet.caloriesConsumed} / ${stats.diet.target} kcal` : '—';
            case 'happiness':
                return stats.happiness ? `${stats.happiness.score}/100` : '—';
            case 'dosha':
                return stats.ayurveda ? stats.ayurveda.dosha : '—';
            case 'age':
                return stats.longevity
                    ? `${stats.longevity.biologicalAge} / ${stats.longevity.actualAge} yrs`
                    : '—';
            default:
                return '';
        }
    };

    if (loading) {
        return (
            <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#20B2AA" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    <p style={{ color: '#64748B', fontSize: 14, fontWeight: 500 }}>Loading wellness data…</p>
                </div>
            </div>
        );
    }

    return (
        <div className="page-content">
            {/* Hero Banner */}
            <div style={{
                background: 'linear-gradient(135deg, #20B2AA 0%, #0F766E 40%, #0D9488 100%)',
                borderRadius: 24,
                padding: '28px 24px',
                marginBottom: 24,
                color: '#FFF',
                position: 'relative',
                overflow: 'hidden',
            }}>
                <div style={{
                    position: 'absolute',
                    top: -20,
                    right: -20,
                    width: 140,
                    height: 140,
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.08)',
                }} />
                <div style={{
                    position: 'absolute',
                    bottom: -30,
                    left: '50%',
                    width: 200,
                    height: 200,
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.05)',
                }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h2 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 6px 0', letterSpacing: '-0.3px' }}>
                        Holistic Wellness
                    </h2>
                    <p style={{ fontSize: 14, opacity: 0.85, margin: 0, lineHeight: 1.5, maxWidth: 280 }}>
                        Unlock your best self through data-driven health and traditional wisdom.
                    </p>
                </div>
            </div>

            {/* Wellness Cards Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 14,
            }}>
                {wellnessCards.map((card) => (
                    <Link
                        key={card.id}
                        to={card.route}
                        style={{
                            backgroundColor: card.bg,
                            borderRadius: 20,
                            padding: '20px 16px',
                            textDecoration: 'none',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            gap: 10,
                            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                            border: '1px solid rgba(0,0,0,0.04)',
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-3px)';
                            e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = 'none';
                        }}
                    >
                        <div style={{
                            width: 52,
                            height: 52,
                            borderRadius: 16,
                            background: 'rgba(255,255,255,0.7)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: card.color,
                        }}>
                            {card.icon}
                        </div>
                        <div>
                            <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: '0 0 2px 0' }}>
                                {card.title}
                            </h3>
                            <p style={{ fontSize: 12, color: '#475569', margin: '0 0 4px 0', lineHeight: 1.4 }}>
                                {card.subtitle}
                            </p>
                            <span style={{
                                fontSize: 12,
                                fontWeight: 700,
                                color: card.color,
                                background: 'rgba(255,255,255,0.6)',
                                padding: '3px 10px',
                                borderRadius: 10,
                            }}>
                                {getCardMetric(card)}
                            </span>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Wellness Tip */}
            <div style={{
                marginTop: 24,
                background: '#FFF',
                borderRadius: 20,
                padding: 20,
                border: '1px solid #E2E8F0',
                display: 'flex',
                gap: 14,
                alignItems: 'center',
            }}>
                <div style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    background: '#FEF3C7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 22,
                    flexShrink: 0,
                }}>
                    💡
                </div>
                <div>
                    <h4 style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0' }}>
                        Daily Wellness Tip
                    </h4>
                    <p style={{ fontSize: 13, color: '#475569', margin: 0, lineHeight: 1.5 }}>
                        Stay hydrated! Drinking 8 glasses of water daily can improve energy levels, brain function, and skin health.
                    </p>
                </div>
            </div>
        </div>
    );
}