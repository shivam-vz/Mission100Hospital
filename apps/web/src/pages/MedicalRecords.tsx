// ═══════════════════════════════════════════════════
// Mission100 — Medical Records Page
// ═══════════════════════════════════════════════════

import { useEffect, useState } from 'react';
import api from '../services/api';

interface MedicalRecord {
    _id: string;
    type: string;
    title: string;
    description: string;
    date: string;
    doctor?: string;
    facility?: string;
    attachments?: string[];
}

interface Allergy {
    name: string;
    severity: string;
    reaction: string;
}

interface Medication {
    name: string;
    dosage: string;
    frequency: string;
    startDate: string;
    endDate?: string;
}

export default function MedicalRecords() {
    const [records, setRecords] = useState<MedicalRecord[]>([]);
    const [allergies, setAllergies] = useState<Allergy[]>([]);
    const [medications, setMedications] = useState<Medication[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'records' | 'allergies' | 'medications'>('records');

    const handleAddRecord = () => { setActiveTab('records'); };
    const handleAddAllergy = () => { setActiveTab('allergies'); };
    const handleAddMedication = () => { setActiveTab('medications'); };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [recordsRes, allergiesRes, medicationsRes] = await Promise.allSettled([
                    api.getMedicalHistory(),
                    api.getAllergies(),
                    api.getMedications(),
                ]);

                if (recordsRes.status === 'fulfilled') {
                    setRecords(recordsRes.value?.data || recordsRes.value || []);
                }
                if (allergiesRes.status === 'fulfilled') {
                    setAllergies(allergiesRes.value?.data || allergiesRes.value || []);
                }
                if (medicationsRes.status === 'fulfilled') {
                    setMedications(medicationsRes.value?.data || medicationsRes.value || []);
                }
            } catch (err) {
                console.error('Medical records fetch error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
                <p style={{ color: '#64748B' }}>Loading medical records…</p>
            </div>
        );
    }

    const recordTypes = [
        { icon: '🩺', label: 'Check-up' },
        { icon: '🔬', label: 'Lab Report' },
        { icon: '💉', label: 'Vaccination' },
        { icon: '🏥', label: 'Surgery' },
        { icon: '📋', label: 'Other' },
    ];

    const getTypeIcon = (type: string) => {
        return recordTypes.find(r => r.label.toLowerCase() === type?.toLowerCase())?.icon || '📄';
    };

    const tabs = [
        { key: 'records' as const, label: 'Records', count: records.length },
        { key: 'allergies' as const, label: 'Allergies', count: allergies.length },
        { key: 'medications' as const, label: 'Medications', count: medications.length },
    ];

    const severityColors: Record<string, { bg: string; color: string }> = {
        severe: { bg: '#FEF2F2', color: '#DC2626' },
        moderate: { bg: '#FEF9C3', color: '#D97706' },
        mild: { bg: '#F0FDF4', color: '#16A34A' },
        none: { bg: '#F1F5F9', color: '#64748B' },
    };

    return (
        <div className="page-content">
            {/* Header */}
            <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', margin: '0 0 4px 0' }}>
                    📋 Medical Records
                </h2>
                <p style={{ fontSize: 13, color: '#64748B', margin: 0 }}>Your complete health history</p>
            </div>

            {/* Tab Navigation */}
            <div style={{
                display: 'flex',
                background: '#F1F5F9',
                borderRadius: 14,
                padding: 4,
                marginBottom: 24,
            }}>
                {tabs.map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        style={{
                            flex: 1,
                            padding: '10px 16px',
                            borderRadius: 12,
                            border: 'none',
                            background: activeTab === tab.key ? '#FFF' : 'transparent',
                            color: activeTab === tab.key ? '#0F172A' : '#64748B',
                            fontSize: 13,
                            fontWeight: 700,
                            cursor: 'pointer',
                            transition: 'all 0.15s',
                            boxShadow: activeTab === tab.key ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                        }}
                    >
                        {tab.label}
                        {tab.count > 0 && (
                            <span style={{
                                background: activeTab === tab.key ? '#20B2AA' : '#CBD5E1',
                                color: activeTab === tab.key ? '#FFF' : '#64748B',
                                fontSize: 10,
                                fontWeight: 700,
                                padding: '2px 7px',
                                borderRadius: 8,
                            }}>
                                {tab.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Records Tab */}
            {activeTab === 'records' && (
                <>
                    {records.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {records.map((record, i) => (
                                <div key={record._id || i} style={{
                                    background: '#FFF',
                                    borderRadius: 16,
                                    padding: 16,
                                    border: '1px solid #E2E8F0',
                                    display: 'flex',
                                    gap: 14,
                                }}>
                                    <div style={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 14,
                                        background: '#F0FDF4',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: 22,
                                        flexShrink: 0,
                                    }}>
                                        {getTypeIcon(record.type)}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <h4 style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0' }}>
                                                {record.title || record.type}
                                            </h4>
                                            <span style={{
                                                fontSize: 10,
                                                fontWeight: 700,
                                                color: '#20B2AA',
                                                background: '#F0FDFA',
                                                padding: '3px 8px',
                                                borderRadius: 8,
                                                textTransform: 'uppercase',
                                            }}>
                                                {record.type}
                                            </span>
                                        </div>
                                        {record.description && (
                                            <p style={{ fontSize: 13, color: '#475569', margin: '0 0 8px 0', lineHeight: 1.4 }}>
                                                {record.description}
                                            </p>
                                        )}
                                        <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#94A3B8' }}>
                                            <span>📅 {new Date(record.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                                            {record.doctor && <span>👨‍⚕️ {record.doctor}</span>}
                                            {record.facility && <span>🏥 {record.facility}</span>}
                                        </div>
                                        {record.attachments && record.attachments.length > 0 && (
                                            <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                                                {record.attachments.map((att, j) => (
                                                    <span key={j} style={{
                                                        fontSize: 11,
                                                        fontWeight: 600,
                                                        color: '#3B82F6',
                                                        background: '#EFF6FF',
                                                        padding: '4px 10px',
                                                        borderRadius: 8,
                                                        cursor: 'pointer',
                                                    }}>
                                                        📎 {att}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{
                            background: '#FFF',
                            borderRadius: 20,
                            padding: 40,
                            border: '2px dashed #E2E8F0',
                            textAlign: 'center',
                        }}>
                            <div style={{ fontSize: 48, marginBottom: 12 }}>📄</div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', margin: '0 0 6px 0' }}>
                                No Medical Records Yet
                            </h3>
                            <p style={{ fontSize: 13, color: '#64748B', margin: '0 0 20px 0' }}>
                                Your medical history will appear here once added by your healthcare provider.
                            </p>
                            <button onClick={handleAddRecord} style={{
                                padding: '12px 24px',
                                borderRadius: 14,
                                background: '#20B2AA',
                                color: '#FFF',
                                fontSize: 14,
                                fontWeight: 700,
                                border: 'none',
                                cursor: 'pointer',
                            }}>
                                + Add Record
                            </button>
                        </div>
                    )}

                    {records.length > 0 && (
                        <button onClick={handleAddRecord} style={{
                            width: '100%',
                            marginTop: 16,
                            padding: '14px 24px',
                            borderRadius: 16,
                            background: '#FFF',
                            color: '#475569',
                            fontSize: 14,
                            fontWeight: 600,
                            border: '1px solid #CBD5E1',
                            cursor: 'pointer',
                        }}>
                            + Add Record
                        </button>
                    )}
                </>
            )}

            {/* Allergies Tab */}
            {activeTab === 'allergies' && (
                <>
                    {allergies.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {allergies.map((allergy, i) => {
                                const severityStyle = severityColors[allergy.severity?.toLowerCase()] || severityColors.none;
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
                                            background: '#FEF2F2',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: 20,
                                            flexShrink: 0,
                                        }}>
                                            ⚠️
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                                <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>{allergy.name}</span>
                                                <span style={{
                                                    fontSize: 10,
                                                    fontWeight: 700,
                                                    color: severityStyle.color,
                                                    background: severityStyle.bg,
                                                    padding: '3px 8px',
                                                    borderRadius: 8,
                                                    textTransform: 'uppercase',
                                                }}>
                                                    {allergy.severity}
                                                </span>
                                            </div>
                                            <div style={{ fontSize: 12, color: '#64748B' }}>
                                                Reaction: {allergy.reaction || 'Unknown'}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div style={{
                            background: '#FFF',
                            borderRadius: 20,
                            padding: 40,
                            border: '2px dashed #E2E8F0',
                            textAlign: 'center',
                        }}>
                            <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', margin: '0 0 6px 0' }}>
                                No Known Allergies
                            </h3>
                            <p style={{ fontSize: 13, color: '#64748B', margin: 0 }}>
                                You haven't recorded any allergies.
                            </p>
                        </div>
                    )}

                    <button onClick={handleAddAllergy} style={{
                        width: '100%',
                        marginTop: 16,
                        padding: '14px 24px',
                        borderRadius: 16,
                        background: '#FFF',
                        color: '#475569',
                        fontSize: 14,
                        fontWeight: 600,
                        border: '1px solid #CBD5E1',
                        cursor: 'pointer',
                    }}>
                        + Add Allergy
                    </button>
                </>
            )}

            {/* Medications Tab */}
            {activeTab === 'medications' && (
                <>
                    {medications.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {medications.map((med, i) => (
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
                                        background: '#EFF6FF',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: 20,
                                        flexShrink: 0,
                                    }}>
                                        💊
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>{med.name}</span>
                                            <span style={{
                                                fontSize: 10,
                                                fontWeight: 700,
                                                color: '#3B82F6',
                                                background: '#EFF6FF',
                                                padding: '3px 8px',
                                                borderRadius: 8,
                                            }}>
                                                {med.frequency}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: 12, color: '#64748B', marginBottom: 2 }}>
                                            {med.dosage}
                                        </div>
                                        <div style={{ fontSize: 11, color: '#94A3B8' }}>
                                            Since {new Date(med.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                            {med.endDate ? ` → ${new Date(med.endDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}` : ' (ongoing)'}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{
                            background: '#FFF',
                            borderRadius: 20,
                            padding: 40,
                            border: '2px dashed #E2E8F0',
                            textAlign: 'center',
                        }}>
                            <div style={{ fontSize: 48, marginBottom: 12 }}>💊</div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', margin: '0 0 6px 0' }}>
                                No Active Medications
                            </h3>
                            <p style={{ fontSize: 13, color: '#64748B', margin: 0 }}>
                                You don't have any medications recorded.
                            </p>
                        </div>
                    )}

                    <button onClick={handleAddMedication} style={{
                        width: '100%',
                        marginTop: 16,
                        padding: '14px 24px',
                        borderRadius: 16,
                        background: '#FFF',
                        color: '#475569',
                        fontSize: 14,
                        fontWeight: 600,
                        border: '1px solid #CBD5E1',
                        cursor: 'pointer',
                    }}>
                        + Add Medication
                    </button>
                </>
            )}
        </div>
    );
}