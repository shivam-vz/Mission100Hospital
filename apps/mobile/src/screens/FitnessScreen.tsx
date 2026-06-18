import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, SafeAreaView, Platform } from 'react-native';
import { api } from '../services/api';
import { theme } from '../theme/colors';
import Card from '../components/Card';
import Button from '../components/Button';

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
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Fitness Tracker</Text>
          <View style={styles.headerSpacer} />
        </View>
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 80 }} />
      </SafeAreaView>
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
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Fitness Tracker</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.statsGrid}>
          {statCards.map((card, i) => (
            <Card key={i} style={styles.statCard}>
              <Text style={styles.statIcon}>{card.icon}</Text>
              <Text style={styles.statValue}>{card.value}</Text>
              <Text style={styles.statLabel}>{card.label}</Text>
              <Text style={styles.statTarget}>{card.target} of goal</Text>
            </Card>
          ))}
        </View>

        <Card style={styles.chartSection}>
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
        </Card>

        {/* Today's Exercises */}
        {today.exercises && today.exercises.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Today's Exercises</Text>
            {today.exercises.map((ex: any, i: number) => (
              <Card key={i} style={styles.exerciseCard}>
                <Text style={styles.exerciseName}>{ex.name || ex.type || 'Exercise'}</Text>
                <Text style={styles.exerciseDetail}>
                  {ex.duration || 0} min • {ex.calories || 0} kcal
                </Text>
              </Card>
            ))}
          </View>
        )}

        <Button 
          title="Log Activity (+1000 steps)" 
          onPress={logSteps} 
          style={styles.actionButton}
        />
        <Button 
          title="Connect Device (Google Fit / Apple Health)" 
          variant="outline"
          onPress={() => {}} 
          style={styles.actionButton}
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

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16, marginBottom: 32 },
  statCard: { width: '47%', padding: 20 },
  statIcon: { fontSize: 24, marginBottom: 8 },
  statValue: { fontSize: 24, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 4 },
  statLabel: { fontSize: 13, color: theme.colors.textSecondary, fontWeight: '600' },
  statTarget: { fontSize: 11, color: theme.colors.textTertiary, marginTop: 4, fontWeight: '500' },

  chartSection: { padding: 24, marginBottom: 32 },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  chartTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary },
  tabs: { flexDirection: 'row', gap: 12 },
  tabActive: { color: theme.colors.primary, fontWeight: '800', fontSize: 14 },
  tabInactive: { color: theme.colors.textTertiary, fontWeight: '600', fontSize: 14 },
  chartMock: { height: 150, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 8 },
  bar: { width: 24, backgroundColor: theme.colors.primary, borderRadius: 4, minHeight: 8 },
  chartLabels: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 12, marginTop: 12 },
  chartLabelText: { color: theme.colors.textSecondary, fontSize: 12, fontWeight: '700' },

  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 12 },
  exerciseCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, marginBottom: 8 },
  exerciseName: { fontSize: 15, fontWeight: '700', color: theme.colors.textPrimary },
  exerciseDetail: { fontSize: 13, color: theme.colors.textSecondary, fontWeight: '600' },

  actionButton: { marginBottom: 16 },
});
