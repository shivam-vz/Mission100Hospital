import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { api } from '../services/api';

export default function FitnessScreen({ navigation }: any) {
  const [fitnessData, setFitnessData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'Daily' | 'Weekly'>('Daily');

  const fetchFitness = useCallback(async () => {
    try {
      const res = await api.get('/wellness/fitness');
      if (res.data.success) {
        setFitnessData(res.data.data);
      }
    } catch (e) {
      console.log('Failed to fetch fitness data', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchFitness();
  }, [fetchFitness]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchFitness();
  };

  const logSteps = async () => {
    try {
      const today = fitnessData?.today;
      await api.put('/wellness/fitness', {
        steps: (today?.steps || 0) + 1000,
        caloriesBurned: (today?.calories || 0) + 50,
        distance: (today?.distance || 0) + 0.5,
        activeMinutes: (today?.activeMinutes || 0) + 10,
      });
      fetchFitness();
    } catch (e) {
      console.log('Failed to log activity', e);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.appBar}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backBtn}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.appBarTitle}>Fitness Tracker</Text>
          <View style={{ width: 60 }} />
        </View>
        <ActivityIndicator size="large" color="#20B2AA" style={{ marginTop: 80 }} />
      </View>
    );
  }

  const today = fitnessData?.today || {};
  const weekly = fitnessData?.weekly || [];
  const targets = fitnessData?.targets || { steps: 10000, calories: 500, distance: 8, activeMinutes: 60 };

  const statCards = [
    { icon: '👟', value: today.steps?.toLocaleString() || '0', label: 'Steps', target: `${Math.round((today.steps || 0) / (targets.steps || 1) * 100)}%` },
    { icon: '🔥', value: today.calories?.toLocaleString() || '0', label: 'Calories (kcal)', target: `${Math.round((today.calories || 0) / (targets.calories || 1) * 100)}%` },
    { icon: '📍', value: (today.distance || 0).toFixed(1), label: 'Distance (km)', target: `${Math.round((today.distance || 0) / (targets.distance || 1) * 100)}%` },
    { icon: '⏱️', value: today.activeMinutes || 0, label: 'Active Min', target: `${Math.round((today.activeMinutes || 0) / (targets.activeMinutes || 1) * 100)}%` },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Fitness Tracker</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.statsGrid}>
          {statCards.map((card, i) => (
            <View key={i} style={styles.statCard}>
              <Text style={styles.statIcon}>{card.icon}</Text>
              <Text style={styles.statValue}>{card.value}</Text>
              <Text style={styles.statLabel}>{card.label}</Text>
              <Text style={styles.statTarget}>{card.target} of daily goal</Text>
            </View>
          ))}
        </View>

        <View style={styles.chartSection}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Activity</Text>
            <View style={styles.tabs}>
              <TouchableOpacity onPress={() => setActiveTab('Daily')}>
                <Text style={activeTab === 'Daily' ? styles.tabActive : styles.tabInactive}>Daily</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setActiveTab('Weekly')}>
                <Text style={activeTab === 'Weekly' ? styles.tabActive : styles.tabInactive}>Weekly</Text>
              </TouchableOpacity>
            </View>
          </View>
          {activeTab === 'Weekly' && weekly.length > 0 ? (
            <View style={styles.chartMock}>
              {weekly.map((day: any, i: number) => {
                const maxSteps = Math.max(...weekly.map((d: any) => d.steps || 1), 1);
                const heightPct = Math.max(10, Math.round((day.steps || 0) / maxSteps * 100));
                return (
                  <View key={i} style={[styles.bar, { height: `${heightPct}%` }]} />
                );
              })}
            </View>
          ) : (
            <View style={styles.chartMock}>
              {[40, 60, 80, 50, 30, 70, 90].map((h, i) => (
                <View key={i} style={[styles.bar, { height: `${h}%` }]} />
              ))}
            </View>
          )}
          <View style={styles.chartLabels}>
            {(weekly.length > 0 ? weekly.map((d: any) => d.day) : ['M', 'T', 'W', 'T', 'F', 'S', 'S']).map((label: string, i: number) => (
              <Text key={i} style={styles.chartLabelText}>{label}</Text>
            ))}
          </View>
        </View>

        {/* Today's Exercises */}
        {today.exercises && today.exercises.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Today's Exercises</Text>
            {today.exercises.map((ex: any, i: number) => (
              <View key={i} style={styles.exerciseCard}>
                <Text style={styles.exerciseName}>{ex.name || ex.type || 'Exercise'}</Text>
                <Text style={styles.exerciseDetail}>
                  {ex.duration || 0} min • {ex.calories || 0} kcal
                </Text>
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity style={styles.primaryBtn} onPress={logSteps}>
          <Text style={styles.primaryBtnText}>Log Activity (+1000 steps)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.outlineBtn}>
          <Text style={styles.outlineBtnText}>Connect Device (Google Fit / Apple Health)</Text>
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

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16, marginBottom: 32 },
  statCard: { width: '47%', backgroundColor: '#FFF', padding: 20, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2, borderWidth: 1, borderColor: '#F1F5F9' },
  statIcon: { fontSize: 24, marginBottom: 8 },
  statValue: { fontSize: 24, fontWeight: '800', color: '#0F172A', marginBottom: 4 },
  statLabel: { fontSize: 13, color: '#64748B', fontWeight: '600' },
  statTarget: { fontSize: 11, color: '#94A3B8', marginTop: 4, fontWeight: '500' },

  chartSection: { backgroundColor: '#FFF', padding: 24, borderRadius: 24, marginBottom: 32, borderWidth: 1, borderColor: '#E2E8F0' },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  chartTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  tabs: { flexDirection: 'row', gap: 12 },
  tabActive: { color: '#20B2AA', fontWeight: '800', fontSize: 14 },
  tabInactive: { color: '#94A3B8', fontWeight: '600', fontSize: 14 },
  chartMock: { height: 150, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 8 },
  bar: { width: 24, backgroundColor: '#20B2AA', borderRadius: 4, minHeight: 8 },
  chartLabels: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 12, marginTop: 12 },
  chartLabelText: { color: '#94A3B8', fontSize: 12, fontWeight: '700' },

  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 12 },
  exerciseCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFF', padding: 16, borderRadius: 16, marginBottom: 8, borderWidth: 1, borderColor: '#E2E8F0' },
  exerciseName: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  exerciseDetail: { fontSize: 13, color: '#64748B', fontWeight: '600' },

  primaryBtn: { padding: 18, borderRadius: 16, backgroundColor: '#20B2AA', alignItems: 'center', marginBottom: 16 },
  primaryBtnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  outlineBtn: { padding: 18, borderRadius: 16, backgroundColor: '#FFF', alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  outlineBtnText: { color: '#64748B', fontWeight: '700', fontSize: 14 },
});
