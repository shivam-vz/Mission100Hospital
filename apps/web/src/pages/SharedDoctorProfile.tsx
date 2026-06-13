// ═══════════════════════════════════════════════════
// Mission100 — Shared Doctor Profile (Public View)
// Accessible via shared link without authentication
// ═══════════════════════════════════════════════════

import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';

interface DoctorData {
    _id: string;
    specialization: string;
    department: string;
    experience: number;
    qualification: string;
    bio: string;
    consultationFee: number;
    rating: number;
    totalReviews: number;
    totalConsultations: number;
    languages: string[];
    isAvailableOnline: boolean;
    isAvailableOffline: boolean;
    schedules: Array<{
        dayOfWeek: string;
        startTime: string;
        endTime: string;
        isActive: boolean;
    }>;
    userId?: {
        profile?: {
            firstName?: string;
            lastName?: string;
            avatarUrl?: string;
        };
    };
    reviews?: Array<{
        rating: number;
        comment: string;
        createdAt: string;
        patientId?: {
            profile?: {
                firstName?: string;
                lastName?: string;
                avatarUrl?: string;
            };
        };
    }>;
}

export default function SharedDoctorProfile() {
    const { token } = useParams<{ token: string }>();
    const [doctor, setDoctor] = useState<DoctorData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDoctor = async () => {
            if (!token) return;
            setLoading(true);
            try {
                const res = await api.getDoctorByShareToken(token);
                if (res.success && res.data) {
                    setDoctor(res.data);
                } else {
                    setError('Doctor not found or link has expired.');
                }
            } catch (err: any) {
                setError(err.message || 'Failed to load doctor profile.');
            } finally {
                setLoading(false);
            }
        };
        fetchDoctor();
    }, [token]);

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#F8FAFC' }}>
                <div className="spinner" />
            </div>
        );
    }

    if (error || !doctor) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#F8FAFC', padding: 24, gap: 16 }}>
                <div style={{ fontSize: 48 }}>😔</div>
                <h2 style={{ color: '#0F172A', fontWeight: 800 }}>{error || 'Doctor not found'}</h2>
                <p style={{ color: '#64748B', textAlign: 'center' }}>
                    The profile you're looking for may have been removed or the link is invalid.
                </p>
                <Link to="/" style={{ color: '#20B2AA', fontWeight: 700, textDecoration: 'none', marginTop: 8 }}>
                    Go to Mission100 →
                </Link>
            </div>
        );
    }

    const name = doctor.userId?.profile
        ? `Dr. ${doctor.userId.profile.firstName || ''} ${doctor.userId.profile.lastName || ''}`.trim()
        : 'Doctor';
    const avatarUrl = doctor.userId?.profile?.avatarUrl;
    const initials = doctor.userId?.profile
        ? `${doctor.userId.profile.firstName?.[0] || ''}${doctor.userId.profile.lastName?.[0] || ''}`.toUpperCase()
        : 'DR';

    const dayLabels: Record<string, string> = {
        MONDAY: 'Mon', TUESDAY: 'Tue', WEDNESDAY: 'Wed',
        THURSDAY: 'Thu', FRIDAY: 'Fri', SATURDAY: 'Sat', SUNDAY: 'Sun',
    };

    return (
        <div style={{ minHeight: '100vh', background: '#F8FAFC', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
            {/* Top bar */}
            <div style={{ background: '#FFF', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0' }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
                    <span style={{ fontSize: 20 }}>🏥</span>
                    <span style={{ fontWeight: 800, color: '#20B2AA', fontSize: '1.1rem' }}>Mission100</span>
                </Link>
                <Link to="/login" style={{ background: '#20B2AA', color: '#FFF', border: 'none', padding: '10px 20px', borderRadius: 12, fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer', textDecoration: 'none' }}>
                    Book Consultation
                </Link>
            </div>

            {/* Content */}
            <div style={{ maxWidth: 720, margin: '0 auto', padding: '32px 24px' }}>
                {/* Profile Header */}
                <div style={{ background: '#FFF', borderRadius: 20, padding: 32, marginBottom: 20, textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <div style={{
                        width: 100, height: 100, borderRadius: 50, margin: '0 auto 16px',
                        background: avatarUrl ? 'transparent' : '#E0F2FE',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '2rem', fontWeight: 800, color: '#0F172A',
                        overflow: 'hidden',
                    }}>
                        {avatarUrl ? (
                            <img src={avatarUrl} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            <span>{initials || '👨‍⚕️'}</span>
                        )}
                    </div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0F172A', marginBottom: 4 }}>{name}</h1>
                    <p style={{ fontSize: '0.95rem', color: '#64748B', marginBottom: 4 }}>
                        {doctor.specialization} · {doctor.experience} Years Experience
                    </p>
                    {doctor.qualification && (
                        <span style={{ display: 'inline-block', background: '#D1FAE5', color: '#065F46', padding: '4px 14px', borderRadius: 12, fontSize: '0.8rem', fontWeight: 700, marginTop: 8 }}>
                            {doctor.qualification}
                        </span>
                    )}

                    {/* Stats */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 40, marginTop: 24 }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0F172A' }}>⭐ {doctor.rating.toFixed(1)}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: 2 }}>Rating ({doctor.totalReviews})</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0F172A' }}>{doctor.totalConsultations}+</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: 2 }}>Consultations</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#20B2AA' }}>₹{doctor.consultationFee}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: 2 }}>Per Session</div>
                        </div>
                    </div>
                </div>

                {/* About */}
                {doctor.bio && (
                    <div style={{ background: '#FFF', borderRadius: 20, padding: 24, marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0F172A', marginBottom: 12 }}>About</h2>
                        <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.7 }}>{doctor.bio}</p>
                    </div>
                )}

                {/* Availability */}
                {doctor.schedules && doctor.schedules.filter(s => s.isActive).length > 0 && (
                    <div style={{ background: '#FFF', borderRadius: 20, padding: 24, marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0F172A', marginBottom: 12 }}>Availability</h2>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {doctor.schedules.filter(s => s.isActive).map((s, i) => (
                                <div key={i} style={{ background: '#DBEAFE', padding: '8px 14px', borderRadius: 12 }}>
                                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1D4ED8' }}>
                                        {dayLabels[s.dayOfWeek] || s.dayOfWeek}
                                    </span>
                                </div>
                            ))}
                        </div>
                        {doctor.schedules.filter(s => s.isActive).length > 0 && (
                            <p style={{ fontSize: '0.85rem', color: '#475569', marginTop: 12 }}>
                                {doctor.schedules.filter(s => s.isActive)[0].startTime} - {doctor.schedules.filter(s => s.isActive)[0].endTime}
                            </p>
                        )}
                    </div>
                )}

                {/* Languages */}
                {doctor.languages && doctor.languages.length > 0 && (
                    <div style={{ background: '#FFF', borderRadius: 20, padding: 24, marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0F172A', marginBottom: 12 }}>Languages</h2>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {doctor.languages.map((lang, i) => (
                                <span key={i} style={{ background: '#F1F5F9', padding: '6px 14px', borderRadius: 8, fontSize: '0.85rem', color: '#475569', fontWeight: 600 }}>
                                    {lang}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Reviews */}
                {doctor.reviews && doctor.reviews.length > 0 && (
                    <div style={{ background: '#FFF', borderRadius: 20, padding: 24, marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0F172A', marginBottom: 16 }}>Patient Reviews</h2>
                        {doctor.reviews.slice(0, 5).map((review, i) => (
                            <div key={i} style={{ padding: '12px 0', borderBottom: i < Math.min(doctor.reviews!.length, 5) - 1 ? '1px solid #F1F5F9' : 'none' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                    <div style={{
                                        width: 32, height: 32, borderRadius: '50%', background: '#E0F2FE',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '0.75rem', fontWeight: 700, color: '#0F172A',
                                    }}>
                                        {review.patientId?.profile?.firstName?.[0] || 'P'}
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0F172A' }}>
                                            {review.patientId?.profile?.firstName || 'Patient'} {review.patientId?.profile?.lastName || ''}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: '#F59E0B' }}>{'⭐'.repeat(review.rating)}</div>
                                    </div>
                                </div>
                                {review.comment && (
                                    <p style={{ fontSize: '0.85rem', color: '#475569', margin: '8px 0 0', lineHeight: 1.5 }}>{review.comment}</p>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* CTA */}
                <div style={{ textAlign: 'center', padding: '24px 0 48px' }}>
                    <p style={{ fontSize: '0.9rem', color: '#64748B', marginBottom: 16 }}>
                        Ready to consult with {name}?
                    </p>
                    <Link
                        to="/login"
                        style={{
                            display: 'inline-block', background: '#20B2AA', color: '#FFF',
                            padding: '14px 40px', borderRadius: 16, fontWeight: 800, fontSize: '1rem',
                            textDecoration: 'none',
                        }}
                    >
                        Book an Appointment →
                    </Link>
                </div>
            </div>
        </div>
    );
}