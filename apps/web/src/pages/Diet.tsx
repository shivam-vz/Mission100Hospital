// ═══════════════════════════════════════════════════
// Mission100 — Diet Plan Page
// ═══════════════════════════════════════════════════

import { useEffect, useState } from 'react';
import api from '../services/api';

interface MealItem {
    name: string;
    portion: string;
    calories: number;
}

interface Meal {
    title: string;
    time: string;
    icon: string;
    items: MealItem[];
}

interface DietPlan {
    planType: string;
    meals: Meal[];
    dailyTargets: {
        calories: number;
        protein: number;
        carbs: number;
        fats: number;
    };
    caloriesConsumed: number;
}

const defaultMeals: Meal[] = [
    {
        title: 'Breakfast', time: '08:00 AM', icon: '🥣',
        items: [
            { name: 'Oatmeal with Berries', portion: '1 bowl', calories: 250 },
            { name: 'Banana', portion: '1 medium', calories: 105 },
            { name: 'Green Tea', portion: '1 cup', calories: 0 },
        ],
    },
    {
        title: 'Lunch', time: '01:00 PM', icon: '🥗',
        items: [
            { name: 'Grilled Chicken Breast', portion: '150g', calories: 280 },
            { name: 'Quinoa', portion: '1 cup', calories: 220 },
            { name: 'Mixed Green Salad', portion: '1 bowl', calories: 150 },
        ],
    },
    {
        title: 'Snack', time: '04:30 PM', icon: '🍎',
        items: [
            { name: 'Almonds', portion: 'Handful (30g)', calories: 175 },
            { name: 'Apple', portion: '1 medium', calories: 95 },
        ],
    },
    {
        title: 'Dinner', time: '08:00 PM', icon: '🐟',
        items: [
            { name: 'Grilled Salmon', portion: '150g', calories: 320 },
            { name: 'Steamed Broccoli', portion: '1 cup', calories: 55 },
            { name: 'Sweet Potato', portion: '1 medium', calories: 115 },
        ],
    },
];

export default function Diet() {
    const [plan, setPlan] = useState<DietPlan | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeMeal, setActiveMeal] = useState<number | null>(null);

    useEffect(() => {
        const fetchDiet = async () => {
            try {
                const res = await api.getDietPlan();
                const d = res?.data || res;
                if (d && d.meals) {
                    // Transform API meal structure to frontend Meal interface
                    const mealIcons: Record<string, string> = {
                        BREAKFAST: '🥣', LUNCH: '🥗', DINNER: '🍽️', SNACK: '🍎',
                        SNACK_1: '🍎', SNACK_2: '🥜',
                    };
                    const meals: Meal[] = d.meals.map((m: any) => ({
                        title: m.type ? m.type.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) : (m.title || 'Meal'),
                        time: m.time || '—',
                        icon: mealIcons[m.type] || m.icon || '🍽️',
                        items: (m.items || []).map((item: any) => ({
                            name: item.name || item.label || '',
                            portion: item.quantity || item.portion || '',
                            calories: item.calories || 0,
                        })),
                    }));
                    setPlan({
                        planType: d.title || d.planType || 'Balanced',
                        meals,
                        dailyTargets: {
                            calories: d.dailyTargets?.calories || 2000,
                            protein: d.dailyTargets?.protein || 150,
                            carbs: d.dailyTargets?.carbs || 200,
                            fats: d.dailyTargets?.fats || 65,
                        },
                        caloriesConsumed: d.totalDailyCalories || d.caloriesConsumed || 0,
                    });
                } else {
                    setPlan({
                        planType: 'Balanced',
                        meals: defaultMeals,
                        dailyTargets: { calories: 2000, protein: 150, carbs: 200, fats: 65 },
                        caloriesConsumed: 1700,
                    });
                }
            } catch (err) {
                console.error('Diet fetch error:', err);
                setPlan({
                    planType: 'Balanced',
                    meals: defaultMeals,
                    dailyTargets: { calories: 2000, protein: 150, carbs: 200, fats: 65 },
                    caloriesConsumed: 1700,
                });
            } finally {
                setLoading(false);
            }
        };
        fetchDiet();
    }, []);

    if (loading) {
        return (
            <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
                <p style={{ color: '#64748B' }}>Loading diet plan…</p>
            </div>
        );
    }

    const totalCalories = plan?.caloriesConsumed || 0;
    const targetCalories = plan?.dailyTargets?.calories || 2000;
    const progressPct = Math.min((totalCalories / targetCalories) * 100, 100);

    return (
        <div className="page-content">
            {/* Header */}
            <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', margin: '0 0 4px 0' }}>
                    🥗 Diet Plan
                </h2>
                <p style={{ fontSize: 13, color: '#64748B', margin: 0 }}>{plan?.planType || 'Balanced'} diet</p>
            </div>

            {/* Nutrition Summary Card */}
            <div style={{
                background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
                borderRadius: 24,
                padding: 24,
                marginBottom: 24,
                color: '#FFF',
            }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#94A3B8', marginBottom: 8 }}>
                    Daily Nutrition Target
                </div>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    marginBottom: 16,
                }}>
                    <div>
                        <span style={{ fontSize: 32, fontWeight: 800 }}>{totalCalories.toLocaleString()}</span>
                        <span style={{ fontSize: 16, color: '#64748B', marginLeft: 4 }}>/ {targetCalories.toLocaleString()} kcal</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <span style={{
                            background: 'rgba(255,255,255,0.1)',
                            padding: '4px 10px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 700,
                        }}>
                            P: {plan?.dailyTargets?.protein || 0}g
                        </span>
                        <span style={{
                            background: 'rgba(255,255,255,0.1)',
                            padding: '4px 10px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 700,
                        }}>
                            C: {plan?.dailyTargets?.carbs || 0}g
                        </span>
                        <span style={{
                            background: 'rgba(255,255,255,0.1)',
                            padding: '4px 10px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 700,
                        }}>
                            F: {plan?.dailyTargets?.fats || 0}g
                        </span>
                    </div>
                </div>
                <div style={{
                    height: 8,
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: 4,
                    overflow: 'hidden',
                }}>
                    <div style={{
                        height: '100%',
                        width: `${progressPct}%`,
                        background: progressPct > 90 ? '#F59E0B' : '#22C55E',
                        borderRadius: 4,
                        transition: 'width 0.6s ease',
                    }} />
                </div>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: 6,
                    fontSize: 11,
                    color: '#94A3B8',
                    fontWeight: 600,
                }}>
                    <span>{progressPct.toFixed(0)}% consumed</span>
                    <span>{(targetCalories - totalCalories).toLocaleString()} kcal remaining</span>
                </div>
            </div>

            {/* Today's Meals */}
            <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: '0 0 14px 0' }}>
                Today's Meals
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                {(plan?.meals || []).map((meal, idx) => (
                    <div key={idx}>
                        <button
                            onClick={() => setActiveMeal(activeMeal === idx ? null : idx)}
                            style={{
                                width: '100%',
                                background: '#FFF',
                                borderRadius: 18,
                                padding: '16px',
                                border: activeMeal === idx ? '2px solid #20B2AA' : '1px solid #E2E8F0',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 14,
                                textAlign: 'left',
                            }}
                        >
                            <div style={{
                                width: 50,
                                height: 50,
                                borderRadius: 14,
                                background: '#F0FDF4',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 24,
                                flexShrink: 0,
                            }}>
                                {meal.icon}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: 15, fontWeight: 800, color: '#0F172A' }}>{meal.title}</span>
                                    <span style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>{meal.time}</span>
                                </div>
                                <div style={{ fontSize: 13, color: '#475569', marginTop: 2 }}>
                                    {meal.items?.map(i => i.name).join(', ')}
                                </div>
                            </div>
                            <div style={{
                                fontSize: 14,
                                fontWeight: 700,
                                color: '#16A34A',
                                background: '#F0FDF4',
                                padding: '4px 10px',
                                borderRadius: 10,
                            }}>
                                {meal.items?.reduce((s, i) => s + (i.calories || 0), 0)} kcal
                            </div>
                        </button>

                        {/* Expanded meal details */}
                        {activeMeal === idx && (
                            <div style={{
                                background: '#F8FAFC',
                                borderRadius: '0 0 16px 16px',
                                padding: '12px 16px 16px',
                                marginTop: -4,
                                border: '1px solid #E2E8F0',
                                borderTop: 'none',
                            }}>
                                {(meal.items || []).map((item, j) => (
                                    <div key={j} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '8px 0',
                                        borderBottom: j < (meal.items?.length || 0) - 1 ? '1px solid #E2E8F0' : 'none',
                                    }}>
                                        <div>
                                            <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>{item.name}</div>
                                            <div style={{ fontSize: 12, color: '#94A3B8' }}>{item.portion}</div>
                                        </div>
                                        <span style={{ fontSize: 13, fontWeight: 700, color: '#16A34A' }}>{item.calories} kcal</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <button style={{
                    width: '100%',
                    padding: '16px 24px',
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #20B2AA, #0D9488)',
                    color: '#FFF',
                    fontSize: 15,
                    fontWeight: 700,
                    border: 'none',
                    cursor: 'pointer',
                }}>
                    + Add Meal
                </button>
                <button style={{
                    width: '100%',
                    padding: '16px 24px',
                    borderRadius: 16,
                    background: '#FFF',
                    color: '#0369A1',
                    fontSize: 14,
                    fontWeight: 700,
                    border: '2px solid #E0F2FE',
                    cursor: 'pointer',
                }}>
                    🤖 Generate AI Diet Plan
                </button>
            </div>
        </div>
    );
}