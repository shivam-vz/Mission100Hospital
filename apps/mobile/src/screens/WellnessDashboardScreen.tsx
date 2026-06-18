import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, ActivityIndicator } from 'react-native';
import { theme } from '../theme/colors';
import { api } from '../services/api';

export default function WellnessDashboardScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>({ fitness: null, diet: null, happiness: null, ayurveda: null, longevity: null });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [fitnessRes, dietRes, happinessRes, ayurvedaRes, longevityRes] =
          await Promise.allSettled([
            api.get('/wellness/fitness'),
            api.get('/wellness/diet'),
            api.get('/wellness/happiness'),
            api.get('/wellness/ayurveda'),
            api.get('/wellness/longevity'),
          ]);

        setStats({
          fitness: fitnessRes.status === 'fulfilled'
            ? { steps: fitnessRes.value?.data?.data?.today?.steps || 0, calories: fitnessRes.value?.data?.data?.today?.calories || 0 }
            : null,
          diet: dietRes.status === 'fulfilled'
            ? {
                caloriesConsumed: dietRes.value?.data?.data?.totalDailyCalories || 0,
                target: dietRes.value?.data?.data?.dailyTargets?.calories || 2000,
              }
            : null,
          happiness: happinessRes.status === 'fulfilled'
            ? { score: happinessRes.value?.data?.data?.average || 0 }
            : null,
          ayurveda: ayurvedaRes.status === 'fulfilled'
            ? { dosha: ayurvedaRes.value?.data?.data?.primaryDosha || 'Unknown' }
            : null,
          longevity: longevityRes.status === 'fulfilled'
            ? {
                biologicalAge: longevityRes.value?.data?.data?.biologicalAge || 0,
                actualAge: longevityRes.value?.data?.data?.actualAge || 0,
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

  const wellnessCards = [
    {
      title: 'Fitness', icon: '📊', route: 'Fitness',
      subtitle: 'Steps, Calories, Activity',
      bg: '#DCFCE7', color: '#166534',
      metric: stats.fitness ? `${(stats.fitness.steps / 1000).toFixed(1)}k steps` : '—',
    },
    {
      title: 'Diet Plan', icon: '☕', route: 'Diet',
      subtitle: 'Nutrition & Meals',
      bg: '#FEF9C3', color: '#854D0E',
      metric: stats.diet ? `${stats.diet.caloriesConsumed} / ${stats.diet.target} kcal` : '—',
    },
    {
      title: 'Happiness', icon: '😊', route: 'Happiness',
      subtitle: 'Mental Well-being',
      bg: '#E0F2FE', color: '#075985',
      metric: stats.happiness ? `${stats.happiness.score}/100` : '—',
    },
    {
      title: 'Ayurveda', icon: '🧘', route: 'Ayurveda',
      subtitle: 'Dosha Assessment',
      bg: '#FCE7F3', color: '#831843',
      metric: stats.ayurveda ? stats.ayurveda.dosha : '—',
    },
    {
      title: 'Longevity', icon: '⏱️', route: 'Longevity',
      subtitle: 'Biological Age',
      bg: '#E0E7FF', color: '#3730A3',
      metric: stats.longevity ? `${stats.longevity.biologicalAge} / ${stats.longevity.actualAge} yrs` : '—',
    },
  ];

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Wellness Hub</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={{ color: theme.colors.textSecondary, fontSize: 14, marginTop: 16, fontWeight: '500' }}>Loading wellness data…</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Wellness Hub</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Hero Banner — matching web's gradient */}
        <View style={styles.heroBanner}>
          <Text style={styles.title}>Holistic Wellness</Text>
          <Text style={styles.subtitle}>
            Unlock your best self through data-driven health and traditional wisdom.
          </Text>
        </View>

        {/* Wellness Cards Grid (2 columns) */}
        <View style={styles.content}>
          <View style={styles.grid}>
            {wellnessCards.map((card, idx) => (
              <TouchableOpacity
                key={idx}
                style={[styles.card, { backgroundColor: card.bg }]}
                onPress={() => navigation.navigate(card.route)}
              >
                <View style={styles.cardIconWrap}>
                  <Text style={styles.cardIcon}>{card.icon}</Text>
                </View>
                <View>
                  <Text style={styles.cardTitle}>{card.title}</Text>
                  <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
                  <View style={[styles.metricBadge]}>
                    <Text style={[styles.metricText, { color: card.color }]}>{card.metric}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Wellness Tip — matching web exactly */}
          <View style={styles.tipCard}>
            <View style={styles.tipIconWrap}>
              <Text style={{ fontSize: 22 }}>💡</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.tipTitle}>Daily Wellness Tip</Text>
              <Text style={styles.tipDesc}>
                Stay hydrated! Drinking 8 glasses of water daily can improve energy levels, brain function, and skin health.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.card },
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 30,
    paddingBottom: 16,
    backgroundColor: theme.colors.card,
  },
  backBtn: { justifyContent: 'center', width: 40, height: 40 },
  backBtnText: { fontSize: 24, color: theme.colors.textPrimary },
  headerTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary },
  headerSpacer: { width: 40 },

  heroBanner: {
    backgroundColor: theme.colors.primary,
    padding: 28,
    marginHorizontal: 12,
    borderRadius: 24,
    marginBottom: 24,
  },
  title: {
    fontSize: 22, fontWeight: '800', color: '#FFFFFF',
    marginBottom: 6, letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14, color: 'rgba(255,255,255,0.85)',
    lineHeight: 21, maxWidth: 280,
  },

  content: { paddingHorizontal: 12 },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between', gap: 14,
  },
  card: {
    width: '48%', padding: 20, borderRadius: 20,
    alignItems: 'flex-start', gap: 10,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)',
  },
  cardIconWrap: {
    width: 52, height: 52, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center', justifyContent: 'center',
  },
  cardIcon: { fontSize: 28 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A', marginBottom: 2 },
  cardSubtitle: { fontSize: 12, color: '#475569', marginBottom: 4, lineHeight: 17 },
  metricBadge: {
    backgroundColor: 'rgba(255,255,255,0.6)',
    paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10,
    alignSelf: 'flex-start',
  },
  metricText: { fontSize: 12, fontWeight: '700' },

  tipCard: {
    marginTop: 24, marginBottom: 40,
    backgroundColor: theme.colors.card, borderRadius: 20,
    padding: 20, flexDirection: 'row',
    gap: 14, alignItems: 'center',
    borderWidth: 1, borderColor: theme.colors.border,
  },
  tipIconWrap: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: '#FEF3C7',
    alignItems: 'center', justifyContent: 'center',
  },
  tipTitle: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  tipDesc: { fontSize: 13, color: '#475569', lineHeight: 19 },
});
