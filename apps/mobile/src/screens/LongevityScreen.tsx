import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { api } from '../services/api';

export default function LongevityScreen({ navigation }: any) {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/wellness/longevity');
      if (res.data.success) {
        setProfile(res.data.data);
      }
    } catch (e) {
      console.log('Failed to fetch longevity profile', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.appBar}>
          <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
          <Text style={styles.appBarTitle}>Longevity</Text>
          <View style={{ width: 60 }} />
        </View>
        <ActivityIndicator size="large" color="#20B2AA" style={{ marginTop: 80 }} />
      </View>
    );
  }

  const biologicalAge = profile?.biologicalAge || 31;
  const actualAge = profile?.actualAge || 35;
  const lifeExpectancy = profile?.lifeExpectancy || 87;
  const healthspanYears = profile?.healthspanYears || 78;
  const factors = profile?.factors ? Object.entries(profile.factors).map(([key, val]: [string, any]) => ({
    title: key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()),
    status: val.label || 'Good',
    score: val.score,
    color: (val.score || 0) >= 75 ? '#10B981' : (val.score || 0) >= 50 ? '#F59E0B' : '#EF4444',
    recommendation: val.recommendation || '',
  })) : [];
  const recommendations = profile?.recommendations || [];
  const bioMarkers = profile?.bioMarkers || null;

  const agingDiff = actualAge - biologicalAge;
  const agingMsg = agingDiff > 0
    ? `You are aging ${Math.round((agingDiff / actualAge) * 100)}% slower than average!`
    : agingDiff < 0
      ? `Your biological age is trending above your actual age.`
      : 'You are aging at a normal rate.';

  return (
    <View style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
        <Text style={styles.appBarTitle}>Longevity</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>Biological Age</Text>
          <View style={styles.ageContainer}>
            <Text style={styles.bioAge}>{biologicalAge}</Text>
            <Text style={styles.actualAge}>/ {actualAge} yrs</Text>
          </View>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>{agingMsg}</Text>
          </View>
          {lifeExpectancy && (
            <View style={styles.extraStats}>
              <View style={styles.extraStat}>
                <Text style={styles.extraStatValue}>{lifeExpectancy}</Text>
                <Text style={styles.extraStatLabel}>Life Expectancy</Text>
              </View>
              <View style={styles.extraStat}>
                <Text style={styles.extraStatValue}>{healthspanYears}</Text>
                <Text style={styles.extraStatLabel}>Healthspan</Text>
              </View>
            </View>
          )}
        </View>

        {bioMarkers && (
          <>
            <Text style={styles.sectionTitle}>Bio Markers</Text>
            <View style={styles.bioMarkersGrid}>
              {Object.entries(bioMarkers).map(([key, val]: [string, any]) => (
                <View key={key} style={styles.bioMarkerCard}>
                  <Text style={styles.bioMarkerValue}>{val}</Text>
                  <Text style={styles.bioMarkerLabel}>{key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        <Text style={styles.sectionTitle}>Key Longevity Factors</Text>
        <View style={styles.factorsList}>
          {factors.map((factor: any, i: number) => (
            <View key={i} style={styles.factorCard}>
              <View style={styles.factorIconBox}>
                <Text style={[styles.scoreText, { color: factor.color }]}>{factor.score}%</Text>
              </View>
              <View style={styles.factorInfo}>
                <Text style={styles.factorTitle}>{factor.title}</Text>
                <Text style={[styles.factorStatus, { color: factor.color }]}>{factor.status}</Text>
                {factor.recommendation ? (
                  <Text style={styles.factorRec}>{factor.recommendation}</Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>

        {recommendations.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Personalized Recommendations</Text>
            {recommendations.map((rec: string, i: number) => (
              <View key={i} style={styles.recRow}>
                <Text style={styles.recDot}>•</Text>
                <Text style={styles.recText}>{rec}</Text>
              </View>
            ))}
          </>
        )}

        <TouchableOpacity style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>Get Personalized Plan</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.outlineBtn}>
          <Text style={styles.outlineBtnText}>Update Health Data</Text>
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, paddingTop: 60, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  backBtn: { fontSize: 16, color: '#3B82F6', fontWeight: '600' },
  appBarTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  content: { padding: 24 },

  heroCard: { backgroundColor: '#1E293B', padding: 32, borderRadius: 24, alignItems: 'center', marginBottom: 32, shadowColor: '#0F172A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 8 },
  heroLabel: { color: '#94A3B8', fontSize: 16, fontWeight: '600', marginBottom: 8 },
  ageContainer: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 16 },
  bioAge: { color: '#22C55E', fontSize: 64, fontWeight: '800' },
  actualAge: { color: '#64748B', fontSize: 24, fontWeight: '600', marginLeft: 8 },
  heroBadge: { backgroundColor: 'rgba(34, 197, 94, 0.2)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16 },
  heroBadgeText: { color: '#4ADE80', fontWeight: '700', fontSize: 14 },
  extraStats: { flexDirection: 'row', gap: 24, marginTop: 20, paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(148, 163, 184, 0.2)' },
  extraStat: { alignItems: 'center' },
  extraStatValue: { color: '#E2E8F0', fontSize: 24, fontWeight: '800' },
  extraStatLabel: { color: '#64748B', fontSize: 12, fontWeight: '600', marginTop: 4 },

  bioMarkersGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  bioMarkerCard: { backgroundColor: '#FFF', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', flex: 1, minWidth: '45%', alignItems: 'center' },
  bioMarkerValue: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  bioMarkerLabel: { fontSize: 11, color: '#64748B', fontWeight: '600', marginTop: 4, textAlign: 'center' },

  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 16, marginTop: 8 },
  factorsList: { gap: 12, marginBottom: 32 },
  factorCard: { flexDirection: 'row', backgroundColor: '#FFF', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'flex-start' },
  factorIconBox: { width: 48, height: 48, backgroundColor: '#F1F5F9', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  scoreText: { fontSize: 15, fontWeight: '800' },
  factorInfo: { flex: 1 },
  factorTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  factorStatus: { fontSize: 13, fontWeight: '600' },
  factorRec: { fontSize: 12, color: '#94A3B8', marginTop: 4, lineHeight: 18 },

  recRow: { flexDirection: 'row', paddingLeft: 8, marginBottom: 10 },
  recDot: { fontSize: 18, color: '#20B2AA', fontWeight: '800', marginRight: 8, lineHeight: 22 },
  recText: { fontSize: 14, color: '#475569', flex: 1, lineHeight: 22 },

  primaryBtn: { padding: 18, borderRadius: 16, backgroundColor: '#20B2AA', alignItems: 'center', marginTop: 16, marginBottom: 16 },
  primaryBtnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  outlineBtn: { padding: 18, borderRadius: 16, backgroundColor: '#FFF', alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  outlineBtnText: { color: '#64748B', fontWeight: '700', fontSize: 14 },
});
