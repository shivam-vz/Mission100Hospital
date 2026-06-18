import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, SafeAreaView, Platform } from 'react-native';
import { api } from '../services/api';
import { theme } from '../theme/colors';
import Card from '../components/Card';
import Button from '../components/Button';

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
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Longevity</Text>
          <View style={styles.headerSpacer} />
        </View>
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 80 }} />
      </SafeAreaView>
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
    color: (val.score || 0) >= 75 ? theme.colors.green[500] : (val.score || 0) >= 50 ? theme.colors.yellow[500] : theme.colors.red[500],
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
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Longevity</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content}>
        <Card style={styles.heroCard}>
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
        </Card>

        {bioMarkers && (
          <>
            <Text style={styles.sectionTitle}>Bio Markers</Text>
            <View style={styles.bioMarkersGrid}>
              {Object.entries(bioMarkers).map(([key, val]: [string, any]) => (
                <Card key={key} style={styles.bioMarkerCard}>
                  <Text style={styles.bioMarkerValue}>{val}</Text>
                  <Text style={styles.bioMarkerLabel}>{key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</Text>
                </Card>
              ))}
            </View>
          </>
        )}

        <Text style={styles.sectionTitle}>Key Longevity Factors</Text>
        <View style={styles.factorsList}>
          {factors.map((factor: any, i: number) => (
            <Card key={i} style={styles.factorCard}>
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
            </Card>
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

        <Button 
          title="Get Personalized Plan" 
          onPress={() => {}} 
          style={{ marginTop: 16, marginBottom: 16 }}
        />
        <Button 
          title="Update Health Data" 
          variant="outline" 
          onPress={() => {}} 
        />
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    paddingTop: Platform.OS === 'ios' ? 10 : 30, 
    paddingBottom: 16,
    backgroundColor: theme.colors.card, 
    borderBottomWidth: 1, 
    borderBottomColor: theme.colors.borderLight 
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backBtnText: { fontSize: 24, color: theme.colors.textPrimary },
  headerTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary },
  headerSpacer: { width: 40 },
  content: { padding: 24 },

  heroCard: { backgroundColor: theme.colors.slate[800], padding: 32, alignItems: 'center', marginBottom: 32, borderWidth: 0 },
  heroLabel: { color: theme.colors.slate[300], fontSize: 16, fontWeight: '600', marginBottom: 8 },
  ageContainer: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 16 },
  bioAge: { color: theme.colors.green[400], fontSize: 64, fontWeight: '800' },
  actualAge: { color: theme.colors.slate[400], fontSize: 24, fontWeight: '600', marginLeft: 8 },
  heroBadge: { backgroundColor: 'rgba(34, 197, 94, 0.2)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16 },
  heroBadgeText: { color: theme.colors.green[400], fontWeight: '700', fontSize: 14 },
  extraStats: { flexDirection: 'row', gap: 24, marginTop: 20, paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(148, 163, 184, 0.2)' },
  extraStat: { alignItems: 'center' },
  extraStatValue: { color: theme.colors.white, fontSize: 24, fontWeight: '800' },
  extraStatLabel: { color: theme.colors.slate[300], fontSize: 12, fontWeight: '600', marginTop: 4 },

  bioMarkersGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  bioMarkerCard: { padding: 16, flex: 1, minWidth: '45%', alignItems: 'center' },
  bioMarkerValue: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary },
  bioMarkerLabel: { fontSize: 11, color: theme.colors.textSecondary, fontWeight: '600', marginTop: 4, textAlign: 'center' },

  sectionTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 16, marginTop: 8 },
  factorsList: { gap: 12, marginBottom: 32 },
  factorCard: { flexDirection: 'row', padding: 16, alignItems: 'flex-start' },
  factorIconBox: { width: 48, height: 48, backgroundColor: theme.colors.slate[50], borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  scoreText: { fontSize: 15, fontWeight: '800' },
  factorInfo: { flex: 1 },
  factorTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 4 },
  factorStatus: { fontSize: 13, fontWeight: '600' },
  factorRec: { fontSize: 12, color: theme.colors.textSecondary, marginTop: 4, lineHeight: 18 },

  recRow: { flexDirection: 'row', paddingLeft: 8, marginBottom: 10 },
  recDot: { fontSize: 18, color: theme.colors.primary, fontWeight: '800', marginRight: 8, lineHeight: 22 },
  recText: { fontSize: 14, color: theme.colors.textSecondary, flex: 1, lineHeight: 22 },
});
