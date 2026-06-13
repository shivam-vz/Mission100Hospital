import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Image, Animated } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { api } from '../services/api';

export default function DashboardScreen({ navigation }: any) {
  const [refreshing, setRefreshing] = useState(false);
  const [upcomingAppt, setUpcomingAppt] = useState<any>(null);
  const user = useSelector((state: RootState) => state.auth.user);
  const firstName = user?.profile?.firstName || 'Sarah';

  // Pulsating animation for emergency button
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: false }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 1000, useNativeDriver: false })
      ])
    ).start();
  }, [pulseAnim]);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/appointments?upcoming=true');
      if (res.data.success && res.data.data.length > 0) {
        setUpcomingAppt(res.data.data[0]);
      }
    } catch (e) {
      console.log('Failed to fetch dashboard data', e);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const quickActions = [
    { name: 'Book\nAppointment', icon: '📅', route: 'Consult', bg: '#F0FDF4' },
    { name: 'Online\nConsultation', icon: '📹', route: 'Consult', bg: '#EFF6FF' },
    { name: 'Find\nDoctors', icon: '🩺', route: 'Consult', bg: '#EFF6FF' },
    { name: 'View\nPrescription', icon: '💊', route: 'Records', bg: '#F0FDF4' },
    { name: 'Health\nReports', icon: '📄', route: 'Records', bg: '#EFF6FF' },
    { name: 'AI\nAssistant', icon: '🤖', route: 'Consult', bg: '#EFF6FF' },
  ];

  const pulseStyle = {
    shadowColor: '#E02424',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.8] }),
    shadowRadius: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [2, 12] }),
    elevation: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 10] }),
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.avatarContainer}>
          <Image source={{ uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(firstName)}&background=E2E8F0&color=0F172A&size=96` }} style={styles.avatar} />
        </TouchableOpacity>
        
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={() => navigation.navigate('Appointments', { emergency: true })}>
            <Animated.View style={[styles.emergencyBtn, pulseStyle]}>
              <Text style={styles.emergencyBtnText}>📞 Emergency Call</Text>
            </Animated.View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Greeting */}
      <View style={styles.greetingSection}>
        <Text style={styles.greetingText}>Good Morning,{'\n'}{firstName}!</Text>
      </View>

      {/* Hero Banner */}
      <TouchableOpacity style={styles.heroBanner} onPress={() => navigation.navigate('Consult')}>
        <View style={styles.heroContent}>
          <Text style={styles.heroTitle}>Book a{'\n'}Consultation Today</Text>
          <Text style={styles.heroSubtitle}>High-quality illustration to{'\n'}consult consultations</Text>
        </View>
        <View style={styles.heroIllustration}>
          <Image 
            source={{ uri: 'https://ui-avatars.com/api/?name=Doc&background=random' }} 
            style={{ width: 140, height: 140, position: 'absolute', bottom: -10, right: -10 }} 
          />
        </View>
      </TouchableOpacity>

      {/* Dots */}
      <View style={styles.dotsContainer}>
        <View style={[styles.dot, styles.dotActive]} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </View>

      {/* Quick Actions Grid */}
      <View style={styles.gridSection}>
        <View style={styles.actionGrid}>
          {quickActions.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.actionItem}
              onPress={() => navigation.navigate(item.route)}
            >
              <View style={[styles.actionIconWrapper, { backgroundColor: item.bg }]}>
                <Text style={styles.actionIcon}>{item.icon}</Text>
              </View>
              <Text style={styles.actionText}>{item.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Upcoming Appointment */}
      <View style={styles.section}>
        <View style={styles.apptCard}>
          <View style={styles.apptHeader}>
            <Image 
              source={{ uri: upcomingAppt?.doctor?.profile?.avatar || "https://ui-avatars.com/api/?name=Dr.+Alex+Carter&background=E2E8F0&color=334155&size=128" }} 
              style={styles.docAvatar} 
            />
            <View style={styles.docInfo}>
              <Text style={styles.docName}>{upcomingAppt?.doctor?.name || 'Dr. Alex Carter'}</Text>
              <Text style={styles.docSpecialty}>{upcomingAppt?.type || 'Cardiologist'}</Text>
              <Text style={styles.docTime}>📅 {upcomingAppt?.date ? new Date(upcomingAppt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Oct 28'}, {upcomingAppt?.startTime || '10:30 AM'}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.joinBtn}>
            <Text style={styles.joinBtnText}>📹 Join Video Call</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Health Insights */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Health Insights</Text>
        <View style={styles.insightCard}>
          <Text style={styles.insightText}>
            <Text style={{ fontWeight: '800' }}>Tip:</Text> Stay hydrated! Drink 8 glasses of water daily.
          </Text>
          <View style={styles.waterIcon}>
            <Text style={{ fontSize: 24 }}>💧</Text>
          </View>
        </View>
      </View>
      
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 24, paddingTop: 60, backgroundColor: '#FAFAFA' },
  avatarContainer: { width: 48, height: 48, borderRadius: 24, overflow: 'hidden' },
  avatar: { width: '100%', height: '100%' },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  emergencyBtn: { backgroundColor: '#E02424', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 24 },
  emergencyBtnText: { color: 'white', fontWeight: '700', fontSize: 13 },
  
  greetingSection: { paddingHorizontal: 24, paddingBottom: 20 },
  greetingText: { fontSize: 32, fontWeight: '800', color: '#111827', lineHeight: 38 },

  heroBanner: { marginHorizontal: 24, backgroundColor: '#EAF7EF', borderRadius: 24, padding: 24, height: 140, flexDirection: 'row', position: 'relative', marginBottom: 16 },
  heroContent: { flex: 1, justifyContent: 'center', zIndex: 2 },
  heroTitle: { fontSize: 18, fontWeight: '800', color: '#111827', lineHeight: 24, marginBottom: 8 },
  heroSubtitle: { fontSize: 11, color: '#4B5563', lineHeight: 16, fontWeight: '500' },
  heroIllustration: { position: 'absolute', right: 0, bottom: 0, zIndex: 1, width: 140, height: 140, overflow: 'hidden' },

  dotsContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginBottom: 28 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#D1D5DB' },
  dotActive: { width: 16, backgroundColor: '#22C55E' },

  section: { marginHorizontal: 24, marginBottom: 32 },
  gridSection: { marginHorizontal: 24, marginBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#111827', marginBottom: 16 },

  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  actionItem: { width: '31%', alignItems: 'center', backgroundColor: '#FFFFFF', paddingVertical: 16, paddingHorizontal: 4, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 20, elevation: 1, borderColor: '#F3F4F6', borderWidth: 1 },
  actionIconWrapper: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  actionIcon: { fontSize: 20 },
  actionText: { fontSize: 11, color: '#374151', fontWeight: '600', textAlign: 'center', lineHeight: 14 },

  apptCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 24, elevation: 2, borderColor: '#F3F4F6', borderWidth: 1 },
  apptHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  docAvatar: { width: 64, height: 64, borderRadius: 16, marginRight: 16, backgroundColor: '#E2E8F0' },
  docInfo: { flex: 1 },
  docName: { fontSize: 17, fontWeight: '800', color: '#111827' },
  docSpecialty: { fontSize: 13, color: '#6B7280', marginTop: 2, fontWeight: '500' },
  docTime: { fontSize: 12, color: '#4B5563', marginTop: 6, fontWeight: '600' },
  joinBtn: { backgroundColor: '#3B82F6', padding: 14, borderRadius: 16, alignItems: 'center', shadowColor: '#3B82F6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 3 },
  joinBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },

  insightCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 24, elevation: 2, borderColor: '#F3F4F6', borderWidth: 1 },
  insightText: { flex: 1, fontSize: 14, color: '#111827', lineHeight: 22, fontWeight: '500' },
  waterIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#F0FDF4', alignItems: 'center', justifyContent: 'center', marginLeft: 16, borderWidth: 1, borderColor: '#BBF7D0' },
});
