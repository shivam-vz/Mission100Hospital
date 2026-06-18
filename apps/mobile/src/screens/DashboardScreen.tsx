import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Image, Animated, TextInput, Platform } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { api } from '../services/api';
import { theme } from '../theme/colors';
import * as Location from 'expo-location';

const heroSlides = [
  { image: require('../../assets/hero-slide-1.png'), title: 'WORLD-CLASS FACILITIES', subtitle: 'Experience the pinnacle of modern healthcare.' },
  { image: require('../../assets/hero-slide-2.png'), title: 'ADVANCED TECHNOLOGY', subtitle: 'State-of-the-art diagnostics and treatment.' },
  { image: require('../../assets/hero-slide-3.png'), title: 'TOP SPECIALISTS', subtitle: 'Consult with globally recognized medical experts.' }
];

// Featured doctors will be fetched from API
// (Removed hardcoded featuredDoctors array)

// Quick actions matching web's 6-item grid
const quickActions = [
  { label: 'My\nAppointments', emoji: '📅', route: 'Consult', params: { screen: 'AppointmentsList' } },
  { label: 'Online\nConsultation', emoji: '📹', route: 'Consult' },
  { label: 'Find\nDoctors', emoji: '🩺', route: 'Consult', params: { screen: 'DoctorsList' } },
  { label: 'View\nPrescriptions', emoji: '💊', route: 'Consult', params: { screen: 'Prescription' } },
  { label: 'Health\nReports', emoji: '📋', route: 'Records' },
  { label: 'Ask\nMedical AI', emoji: '🤖', route: 'Consult', params: { screen: 'AISymptom' } },
];

export default function DashboardScreen({ navigation }: any) {
  const [refreshing, setRefreshing] = useState(false);
  const [upcomingAppt, setUpcomingAppt] = useState<any>(null);
  const [latestPrescription, setLatestPrescription] = useState<any>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [locationName, setLocationName] = useState('Fetching Location...');
  const [isLocating, setIsLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredDoctors, setFeaturedDoctors] = useState<any[]>([]);

  const user = useSelector((state: RootState) => state.auth.user);
  const firstName = user?.profile?.firstName?.split(' ')[0] || user?.email?.split('@')[0] || 'Guest';

  // Slide interval
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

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

  const fetchFeaturedDoctors = async () => {
    try {
      const res = await api.get('/doctors/search', { params: { limit: 5 } });
      if (res.data.success) {
        setFeaturedDoctors(res.data.data);
      }
    } catch (e) {
      console.log('Failed to fetch featured doctors', e);
    }
  };

  const fetchLatestPrescription = async () => {
    try {
      const res = await api.get('/prescriptions');
      if (res.data.success && res.data.data && res.data.data.length > 0) {
        setLatestPrescription(res.data.data[0]);
      }
    } catch (e) {
      console.log('Failed to fetch prescription', e);
    }
  };

  const fetchLocation = async () => {
    setIsLocating(true);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationName('Location access denied');
        return;
      }
      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
      const data = await response.json();
      const city = data.address?.city || data.address?.town || data.address?.village || data.address?.county || 'Unknown Location';
      const country = data.address?.country || '';
      let displayLoc = 'Location not found';
      if (city && country) {
        displayLoc = `${city}, ${country}`;
      } else if (city) {
        displayLoc = city;
      }
      setLocationName(displayLoc);
    } catch (error) {
      console.log('Location error:', error);
      setLocationName('Location Error');
    } finally {
      setIsLocating(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchLatestPrescription();
    fetchLocation();
    fetchFeaturedDoctors();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    await fetchLatestPrescription();
    await fetchFeaturedDoctors();
    setRefreshing(false);
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigation.navigate('Consult', { screen: 'DoctorsList', params: { searchQuery: searchQuery.trim() } });
    } else {
      navigation.navigate('Consult');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* ═══ LOCATION SELECTOR ═══ */}
      <View style={styles.locationRow}>
        <TouchableOpacity style={styles.locationBtn} onPress={fetchLocation}>
          <Text style={styles.locationPin}>📍</Text>
          <View>
            <Text style={styles.locationLabel}>Current Location</Text>
            <View style={styles.locationNameRow}>
              <Text style={styles.locationName}>{isLocating ? 'Locating...' : locationName}</Text>
              <Text style={styles.locationChevron}>▼</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* ═══ PROFILE & GREETING ═══ */}
      <View style={styles.profileRow}>
        <View style={styles.profileLeft}>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            <Image
              source={{ uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(firstName)}&background=E2E8F0&color=0F172A&size=96` }}
              style={styles.avatar}
            />
          </TouchableOpacity>
          <View>
            <Text style={styles.greetingText}>Hi, {firstName}</Text>
            <View style={styles.wellnessBadge}>
              <Text style={styles.wellnessBadgeText}>❤️ Wellness Plus</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('Profile')}>
          <Text style={{ fontSize: 16 }}>👤</Text>
          <Text style={styles.profileBtnText}>Profile</Text>
        </TouchableOpacity>
      </View>

      {/* ═══ SEARCH BAR ═══ */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search doctors, clinics, specialties..."
            placeholderTextColor={theme.colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
        </View>
      </View>

      {/* ═══ HERO BANNER SLIDER ═══ */}
      <TouchableOpacity style={styles.heroBannerContainer} onPress={() => navigation.navigate('Consult')}>
        <Image source={heroSlides[currentSlide].image} style={styles.heroImage} />
        <View style={styles.heroOverlay}>
          <Text style={styles.heroTitle}>{heroSlides[currentSlide].title}</Text>
          <Text style={styles.heroSubtitle}>{heroSlides[currentSlide].subtitle}</Text>
        </View>
      </TouchableOpacity>

      {/* Carousel Dots */}
      <View style={styles.dotsContainer}>
        {heroSlides.map((_, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => setCurrentSlide(index)}
            style={[styles.dot, currentSlide === index && styles.dotActive]}
          />
        ))}
      </View>

      {/* ═══ QUICK ACTION GRID (3x2) ═══ */}
      <View style={styles.quickActionsGrid}>
        {quickActions.map((item, idx) => (
          <TouchableOpacity
            key={idx}
            style={styles.quickActionItem}
            onPress={() => navigation.navigate(item.route, item.params)}
          >
            <View style={styles.quickActionIconWrap}>
              <Text style={styles.quickActionEmoji}>{item.emoji}</Text>
            </View>
            <Text style={styles.quickActionLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ═══ LATEST PRESCRIPTION ═══ */}
      {latestPrescription && (
        <View style={styles.sectionPad}>
          <View style={styles.prescriptionCard}>
            <View style={styles.prescriptionHeader}>
              <View style={styles.prescriptionIconWrap}>
                <Text style={{ fontSize: 18 }}>💊</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.prescriptionTitle}>Prescription by our doctors</Text>
                <Text style={styles.prescriptionSub}>
                  Dr. {latestPrescription.doctor?.user?.profile?.firstName} {latestPrescription.doctor?.user?.profile?.lastName} • {new Date(latestPrescription.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </View>
            <View style={styles.prescriptionDiagnosis}>
              <Text style={styles.diagnosisLabel}>Diagnosis</Text>
              <Text style={styles.diagnosisText}>{latestPrescription.diagnosis}</Text>
            </View>
            <TouchableOpacity style={styles.viewDetailsBtn} onPress={() => navigation.navigate('Consult', { screen: 'Prescription' })}>
              <Text style={styles.viewDetailsBtnText}>View Full Details →</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* ═══ FEATURED DOCTORS ═══ */}
      {featuredDoctors.map((doc, idx) => {
        const docName = `Dr. ${doc.user?.profile?.firstName || ''} ${doc.user?.profile?.lastName || ''}`;
        const avatarUrl = doc.user?.profile?.avatarUrl;
        const isImageUrl = avatarUrl && (avatarUrl.startsWith('/') || avatarUrl.startsWith('http'));
        const docImage = isImageUrl ? { uri: avatarUrl } : { uri: `https://ui-avatars.com/api/?name=${doc.user?.profile?.firstName || 'D'}&background=E2E8F0&color=334155` };
        
        return (
          <View key={doc._id || idx} style={styles.sectionPad}>
            <View style={styles.doctorCard}>
              {/* Dark gradient banner */}
              <View style={styles.doctorBanner}>
                {/* Photo */}
                <View style={styles.doctorPhotoWrap}>
                  <Image source={docImage} style={styles.doctorPhoto} />
                </View>
                {/* Info */}
                <View style={{ flex: 1 }}>
                  <Text style={styles.doctorName}>{docName}</Text>
                  <View style={styles.degreeBadge}>
                    <Text style={styles.degreeText}>{doc.specialization || doc.specialty || 'General'}</Text>
                  </View>
                  <View style={styles.verifiedRow}>
                    <Text style={styles.verifiedText}>✓ Mission100 Verified</Text>
                  </View>
                </View>
                {/* Rating */}
                <View style={styles.ratingBadge}>
                  <Text style={styles.ratingText}>⭐ {doc.rating || '4.8'}</Text>
                  <Text style={styles.ratingLabel}>Rating</Text>
                </View>
              </View>

              {/* Card body */}
              <View style={styles.doctorBody}>
                <Text style={styles.doctorDesc}>{doc.bio || `${doc.experience || 5} years of experience in providing quality healthcare.`}</Text>
                <View style={styles.tagsRow}>
                  <View style={styles.tagChip}>
                    <Text style={styles.tagText}>{doc.specialization || doc.specialty || 'General Consultation'}</Text>
                  </View>
                  <View style={styles.tagChip}>
                    <Text style={styles.tagText}>Experience: {doc.experience || 5} yrs</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.bookBtn}
                  onPress={() => navigation.navigate('Consult', { 
                    screen: 'Booking', 
                    params: { 
                      doctorId: doc._id, 
                      name: docName, 
                      specialty: doc.specialization || doc.specialty,
                      image: docImage,
                      doctor: doc
                    }
                  })}
                >
                  <Text style={styles.bookBtnText}>View Details & Book →</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        );
      })}

      {/* ═══ WELLNESS TIP & CHALLENGE ═══ */}
      <View style={styles.sectionPad}>
        <Text style={styles.tipText}>
          <Text style={{ fontWeight: '800', color: theme.colors.textPrimary }}>Cardiac Tip: </Text>
          Incorporate brief walks throughout the day. Aim for 7500 steps.
        </Text>

        <View style={styles.challengeCard}>
          <View>
            <Text style={styles.challengeTitle}>Cardiac Wellness:</Text>
            <Text style={styles.challengeProgress}>4/5 Activity Days</Text>
          </View>
          <View style={styles.challengeGauge}>
            <Text style={styles.challengeGaugeText}>4/5</Text>
          </View>
        </View>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },

  // Location
  locationRow: { paddingHorizontal: 12, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 8 },
  locationBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationPin: { fontSize: 16 },
  locationLabel: { fontSize: 11, color: theme.colors.textSecondary, fontWeight: '600' },
  locationNameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationName: { fontSize: 14, color: theme.colors.textPrimary, fontWeight: '800' },
  locationChevron: { fontSize: 10, color: theme.colors.textPrimary },

  // Profile row
  profileRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 12, paddingBottom: 16 },
  profileLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  greetingText: { fontSize: 19, fontWeight: '900', color: theme.colors.textPrimary, marginBottom: 4, letterSpacing: -0.3 },
  wellnessBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.emerald[500], paddingHorizontal: 10, paddingVertical: 3, borderRadius: 16, alignSelf: 'flex-start' },
  wellnessBadgeText: { color: '#FFF', fontSize: 10, fontWeight: '800' },
  profileBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: theme.colors.blue[50], paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  profileBtnText: { color: theme.colors.blue[600], fontSize: 13, fontWeight: '700' },

  // Search
  searchContainer: { paddingHorizontal: 12, marginBottom: 16 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: theme.colors.card, paddingHorizontal: 16, paddingVertical: 12,
    borderRadius: 16, borderWidth: 1, borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  searchIcon: { fontSize: 18 },
  searchInput: { flex: 1, fontSize: 14, color: theme.colors.textPrimary },

  // Hero banner
  heroBannerContainer: {
    marginHorizontal: 12, borderRadius: 24, height: 180,
    overflow: 'hidden', marginBottom: 12,
    backgroundColor: theme.colors.slate[800],
    ...theme.shadows.sm,
  },
  heroImage: { width: '100%', height: '100%' },
  heroOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    padding: 20, justifyContent: 'center',
    backgroundColor: 'rgba(15,23,42,0.55)',
  },
  heroTitle: { fontSize: 17, fontWeight: '900', color: '#FFFFFF', marginBottom: 8, lineHeight: 22 },
  heroSubtitle: { fontSize: 13, color: '#E2E8F0', fontWeight: '500', lineHeight: 18 },

  // Dots
  dotsContainer: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: 16 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#D1D5DB' },
  dotActive: { width: 16, backgroundColor: theme.colors.accent },

  // Quick Actions grid (3x2)
  quickActionsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10,
    paddingHorizontal: 12, marginBottom: 16,
  },
  quickActionItem: {
    width: '31%', backgroundColor: theme.colors.card,
    borderRadius: 16, paddingVertical: 16, paddingHorizontal: 8,
    alignItems: 'center', justifyContent: 'center', gap: 12,
    borderWidth: 1, borderColor: 'rgba(16,185,129,0.2)',
    ...theme.shadows.xs,
  },
  quickActionIconWrap: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  quickActionEmoji: { fontSize: 18 },
  quickActionLabel: { fontSize: 11, fontWeight: '800', color: theme.colors.textPrimary, textAlign: 'center', lineHeight: 14 },

  // Latest Prescription
  sectionPad: { paddingHorizontal: 12, marginBottom: 16 },
  prescriptionCard: {
    backgroundColor: theme.colors.card, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  prescriptionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  prescriptionIconWrap: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  prescriptionTitle: { fontSize: 15, fontWeight: '800', color: theme.colors.textPrimary },
  prescriptionSub: { fontSize: 12, color: theme.colors.textSecondary, marginTop: 2 },
  prescriptionDiagnosis: { backgroundColor: theme.colors.background, padding: 12, borderRadius: 12, marginBottom: 12 },
  diagnosisLabel: { fontSize: 13, fontWeight: '700', color: theme.colors.slate[700], marginBottom: 4 },
  diagnosisText: { fontSize: 14, color: theme.colors.slate[500] },
  viewDetailsBtn: {
    backgroundColor: theme.colors.borderLight, padding: 12, borderRadius: 12, alignItems: 'center',
  },
  viewDetailsBtnText: { fontSize: 14, fontWeight: '700', color: theme.colors.slate[700] },

  // Featured Doctor Cards
  doctorCard: {
    backgroundColor: theme.colors.card, borderRadius: 20,
    overflow: 'hidden', borderWidth: 1, borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  doctorBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    padding: 16, backgroundColor: '#0F172A',
  },
  doctorPhotoWrap: {
    width: 64, height: 64, borderRadius: 18,
    borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.3)',
    overflow: 'hidden', backgroundColor: '#334155'
  },
  doctorPhoto: { width: '100%', height: '100%' },
  doctorName: { fontSize: 16, fontWeight: '800', color: '#FFFFFF', marginBottom: 4 },
  degreeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(16,185,129,0.2)',
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8,
    marginBottom: 6,
  },
  degreeText: { fontSize: 10, fontWeight: '700', color: '#10B981', letterSpacing: 0.4 },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verifiedText: { fontSize: 10, fontWeight: '600', color: '#6EE7B7' },
  ratingBadge: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6,
    alignItems: 'center',
  },
  ratingText: { fontSize: 13, fontWeight: '800', color: '#FBBF24' },
  ratingLabel: { fontSize: 9, color: '#94A3B8', fontWeight: '600' },
  doctorBody: { padding: 14 },
  doctorDesc: { fontSize: 12.5, color: '#4B5563', lineHeight: 18, marginBottom: 12 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 },
  tagChip: { backgroundColor: '#DCFCE7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  tagText: { fontSize: 11, fontWeight: '600', color: '#065F46' },
  bookBtn: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 13, borderRadius: 14,
    alignItems: 'center',
    ...theme.shadows.primary,
  },
  bookBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },

  // Wellness tip
  tipText: { fontSize: 14, color: '#374151', lineHeight: 20, fontWeight: '500', marginBottom: 16 },
  challengeCard: {
    backgroundColor: '#F0FDF4', borderRadius: 24,
    padding: 16, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: '#BBF7D0',
  },
  challengeTitle: { fontSize: 16, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 4 },
  challengeProgress: { fontSize: 14, color: '#4B5563', fontWeight: '600' },
  challengeGauge: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: '#DCFCE7', borderWidth: 3, borderColor: '#22C55E',
    alignItems: 'center', justifyContent: 'center',
  },
  challengeGaugeText: { fontSize: 14, fontWeight: '800', color: theme.colors.textPrimary },
});
