import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, Share, Platform } from 'react-native';
import { api } from '../services/api';

export default function DoctorDetailScreen({ route, navigation }: any) {
  const { doctorId, doctor } = route.params || {};
  const name = doctor ? `${doctor.user?.profile?.firstName} ${doctor.user?.profile?.lastName}` : 'Dr. Souvik Mahapatra';
  const avatarUrl = doctor?.user?.profile?.avatarUrl;
  const isImageUrl = avatarUrl && (avatarUrl.startsWith('/') || avatarUrl.startsWith('http'));
  const image = isImageUrl ? { uri: avatarUrl } : require('../../assets/doctor_1.png');
  const specialty = doctor?.specialization || doctor?.specialty || 'General Physician';
  const experience = doctor?.experience || 5;
  const rating = doctor?.rating || 4.9;
  const fee = doctor?.consultationFee || 500;
  const qualification = doctor?.qualification || 'MBBS';
  const bio = doctor?.bio || 'A dedicated and compassionate healthcare professional committed to providing holistic healthcare solutions and comprehensive patient care.';
  const [sharing, setSharing] = useState(false);

  const handleShare = async () => {
    if (!doctorId) {
      Alert.alert('Notice', 'Cannot share this profile.');
      return;
    }
    setSharing(true);
    try {
      const res = await api.post(`/doctors/${doctorId}/share`);
      const shareUrl = res.data?.data?.shareUrl;
      if (shareUrl) {
        if (Platform.OS === 'web') {
          if (typeof navigator !== 'undefined' && navigator.clipboard) {
            await navigator.clipboard.writeText(shareUrl);
            Alert.alert('Copied!', 'Profile link copied to clipboard.');
          }
        } else {
          await Share.share({
            message: `Check out ${name} on Mission100: ${shareUrl}`,
            url: shareUrl,
          });
        }
      }
    } catch (err: any) {
      Alert.alert('Error', 'Failed to generate share link. Please try again.');
    } finally {
      setSharing(false);
    }
  };

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, Share, Platform, SafeAreaView } from 'react-native';
import { api } from '../services/api';
import { useResponsiveScale } from '../hooks/useResponsiveScale';

export default function DoctorDetailScreen({ route, navigation }: any) {
  const { spacing, fontSize, radius } = useResponsiveScale();
  const { doctorId, doctor } = route.params || {};
  const name = doctor ? `${doctor.user?.profile?.firstName} ${doctor.user?.profile?.lastName}` : 'Dr. Souvik Mahapatra';
  const avatarUrl = doctor?.user?.profile?.avatarUrl;
  const isImageUrl = avatarUrl && (avatarUrl.startsWith('/') || avatarUrl.startsWith('http'));
  const image = isImageUrl ? { uri: avatarUrl } : require('../../assets/doctor_1.png');
  const specialty = doctor?.specialization || doctor?.specialty || 'General Physician';
  const experience = doctor?.experience || 5;
  const rating = doctor?.rating || 4.9;
  const fee = doctor?.consultationFee || 500;
  const qualification = doctor?.qualification || 'MBBS';
  const bio = doctor?.bio || 'A dedicated and compassionate healthcare professional committed to providing holistic healthcare solutions and comprehensive patient care.';
  const [sharing, setSharing] = useState(false);

  const handleShare = async () => {
    if (!doctorId) {
      Alert.alert('Notice', 'Cannot share this profile.');
      return;
    }
    setSharing(true);
    try {
      const res = await api.post(`/doctors/${doctorId}/share`);
      const shareUrl = res.data?.data?.shareUrl;
      if (shareUrl) {
        if (Platform.OS === 'web') {
          if (typeof navigator !== 'undefined' && navigator.clipboard) {
            await navigator.clipboard.writeText(shareUrl);
            Alert.alert('Copied!', 'Profile link copied to clipboard.');
          }
        } else {
          await Share.share({
            message: `Check out ${name} on Mission100: ${shareUrl}`,
            url: shareUrl,
          });
        }
      }
    } catch (err: any) {
      Alert.alert('Error', 'Failed to generate share link. Please try again.');
    } finally {
      setSharing(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing(24), paddingTop: spacing(60), backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' }}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={{ fontSize: fontSize(16), color: '#3B82F6', fontWeight: '600' }}>← Back</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize(18), fontWeight: '800', color: '#0F172A' }}>Doctor Profile</Text>
          <View style={{ width: spacing(24) }} />
        </View>
        <ScrollView style={{ flex: 1 }}>
          <View style={{ alignItems: 'center', padding: spacing(32), backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
            <Image source={image} style={{ width: spacing(100), height: spacing(100), borderRadius: radius(50), marginBottom: spacing(16), borderWidth: 3, borderColor: '#E0F2FE' }} />
            <Text style={{ fontSize: fontSize(24), fontWeight: '800', color: '#0F172A' }}>{name}</Text>
            <Text style={{ fontSize: fontSize(16), color: '#64748B', marginTop: spacing(4), marginBottom: spacing(24) }}>{specialty} • {experience} Yrs Exp</Text>
            {qualification ? (
              <View style={{ marginTop: spacing(6), backgroundColor: '#D1FAE5', paddingHorizontal: spacing(12), paddingVertical: spacing(4), borderRadius: radius(12) }}>
                <Text style={{ fontSize: fontSize(13), fontWeight: '700', color: '#065F46' }}>{qualification}</Text>
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing(32) }}>
              <View style={{ alignItems: 'center' }}>
                <Text style={{ fontSize: fontSize(20), marginBottom: spacing(4) }}>⭐</Text>
                <Text style={{ fontSize: fontSize(18), fontWeight: '800', color: '#0F172A' }}>{rating}</Text>
                <Text style={{ fontSize: fontSize(12), color: '#64748B', marginTop: spacing(4) }}>Rating</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text style={{ fontSize: fontSize(20), marginBottom: spacing(4) }}>👥</Text>
                <Text style={{ fontSize: fontSize(18), fontWeight: '800', color: '#0F172A' }}>1k+</Text>
                <Text style={{ fontSize: fontSize(12), color: '#64748B', marginTop: spacing(4) }}>Patients</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text style={{ fontSize: fontSize(20), marginBottom: spacing(4) }}>💬</Text>
                <Text style={{ fontSize: fontSize(18), fontWeight: '800', color: '#0F172A' }}>120</Text>
                <Text style={{ fontSize: fontSize(12), color: '#64748B', marginTop: spacing(4) }}>Reviews</Text>
              </View>
            </View>
          </View>

          <View style={{ padding: spacing(24), paddingBottom: spacing(8) }}>
            <Text style={{ fontSize: fontSize(18), fontWeight: '800', color: '#0F172A', marginBottom: spacing(16) }}>About</Text>
            <Text style={{ fontSize: fontSize(15), color: '#475569', lineHeight: spacing(26) }}>{bio}</Text>
          </View>

          <View style={{ padding: spacing(24), paddingBottom: spacing(8) }}>
            <Text style={{ fontSize: fontSize(18), fontWeight: '800', color: '#0F172A', marginBottom: spacing(16) }}>Education & Training</Text>
            <View style={{ backgroundColor: '#FFF', padding: spacing(16), borderRadius: radius(16), borderWidth: 1, borderColor: '#E2E8F0' }}>
              <Text style={{ fontSize: fontSize(16), fontWeight: '700', color: '#0F172A' }}>{qualification}</Text>
              <Text style={{ fontSize: fontSize(14), color: '#64748B', marginTop: spacing(4) }}>Mission100 Verified Practitioner</Text>
            </View>
          </View>

          <View style={{ padding: spacing(24), paddingBottom: spacing(8) }}>
            <Text style={{ fontSize: fontSize(18), fontWeight: '800', color: '#0F172A', marginBottom: spacing(16) }}>Availability</Text>
            <View style={{ flexDirection: 'row', gap: spacing(8), marginBottom: spacing(12) }}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, i) => (
                <View key={i} style={{ backgroundColor: '#DBEAFE', paddingHorizontal: spacing(12), paddingVertical: spacing(8), borderRadius: radius(12) }}>
                  <Text style={{ color: '#1D4ED8', fontWeight: '700', fontSize: fontSize(14) }}>{day}</Text>
                </View>
              ))}
            </View>
            <Text style={{ fontSize: fontSize(15), color: '#475569', fontWeight: '500' }}>09:00 AM - 05:00 PM</Text>
          </View>

          <View style={{ height: spacing(100) }} />
        </ScrollView>

        <View style={{ padding: spacing(24), backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#E2E8F0', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: spacing(40) }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: fontSize(12), color: '#64748B', fontWeight: '600' }}>Consultation Fee</Text>
            <Text style={{ fontSize: fontSize(24), fontWeight: '800', color: '#20B2AA' }}>₹{fee}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing(12) }}>
            <TouchableOpacity
              style={{ backgroundColor: '#F0F9FF', padding: spacing(16), borderRadius: radius(16), borderWidth: 1, borderColor: '#3B82F6' }}
              onPress={handleShare}
              disabled={sharing}
            >
              <Text style={{ color: '#1D4ED8', fontWeight: '800', fontSize: fontSize(16) }}>{sharing ? '...' : '🔗'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{ backgroundColor: '#F0FDF4', padding: spacing(16), borderRadius: radius(16), borderWidth: 1, borderColor: '#22C55E' }}
              onPress={() => {
                if (!doctorId) {
                  Alert.alert('Notice', 'Please book an appointment first to start a video consultation.');
                  return;
                }
                navigation.navigate('VideoCall', {
                  appointmentId: null,
                  doctorId,
                  patientId: null,
                  doctorName: name,
                });
              }}
            >
              <Text style={{ color: '#15803D', fontWeight: '800', fontSize: fontSize(16) }}>📹 Video</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{ backgroundColor: '#20B2AA', padding: spacing(16), borderRadius: radius(16), paddingHorizontal: spacing(24) }}
              onPress={() => navigation.navigate('Booking', { doctorId, name, image, specialty, doctor })}
            >
              <Text style={{ color: '#FFF', fontWeight: '800', fontSize: fontSize(16) }}>Book Appt</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, paddingTop: 60, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  backBtn: { fontSize: 16, color: '#3B82F6', fontWeight: '600' },
  appBarTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  content: { flex: 1 },
  header: { alignItems: 'center', padding: 32, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  avatar: { width: 100, height: 100, borderRadius: 50, marginBottom: 16, borderWidth: 3, borderColor: '#E0F2FE' },
  name: { fontSize: 24, fontWeight: '800', color: '#0F172A' },
  specialty: { fontSize: 16, color: '#64748B', marginTop: 4, marginBottom: 24 },
  statsRow: { flexDirection: 'row', justifyContent: 'center', gap: 32 },
  statItem: { alignItems: 'center' },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  statLabel: { fontSize: 12, color: '#64748B', marginTop: 4 },
  section: { padding: 24, paddingBottom: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 16 },
  description: { fontSize: 15, color: '#475569', lineHeight: 26 },
  infoCard: { backgroundColor: '#FFF', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  infoTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  infoSubtitle: { fontSize: 14, color: '#64748B', marginTop: 4 },
  availabilityGrid: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  dayBadge: { backgroundColor: '#DBEAFE', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  dayText: { color: '#1D4ED8', fontWeight: '700', fontSize: 14 },
  timeText: { fontSize: 15, color: '#475569', fontWeight: '500' },

  footer: { padding: 24, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#E2E8F0', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 40 },
  feeContainer: { flex: 1 },
  feeLabel: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  feeValue: { fontSize: 24, fontWeight: '800', color: '#20B2AA' },
  actionBtns: { flexDirection: 'row', gap: 12 },
  videoBtn: { backgroundColor: '#F0FDF4', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#22C55E' },
  videoBtnText: { color: '#15803D', fontWeight: '800', fontSize: 16 },
  shareBtn: { backgroundColor: '#F0F9FF', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#3B82F6' },
  shareBtnText: { color: '#1D4ED8', fontWeight: '800', fontSize: 16 },
  bookBtn: { backgroundColor: '#20B2AA', padding: 16, borderRadius: 16, paddingHorizontal: 24 },
  bookBtnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
});

}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, paddingTop: 60, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  backBtn: { fontSize: 16, color: '#3B82F6', fontWeight: '600' },
  appBarTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  content: { flex: 1 },
  header: { alignItems: 'center', padding: 32, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  avatar: { width: 100, height: 100, borderRadius: 50, marginBottom: 16, borderWidth: 3, borderColor: '#E0F2FE' },
  name: { fontSize: 24, fontWeight: '800', color: '#0F172A' },
  specialty: { fontSize: 16, color: '#64748B', marginTop: 4, marginBottom: 24 },
  statsRow: { flexDirection: 'row', justifyContent: 'center', gap: 32 },
  statItem: { alignItems: 'center' },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  statLabel: { fontSize: 12, color: '#64748B', marginTop: 4 },
  section: { padding: 24, paddingBottom: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 16 },
  description: { fontSize: 15, color: '#475569', lineHeight: 26 },
  infoCard: { backgroundColor: '#FFF', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  infoTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  infoSubtitle: { fontSize: 14, color: '#64748B', marginTop: 4 },
  availabilityGrid: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  dayBadge: { backgroundColor: '#DBEAFE', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  dayText: { color: '#1D4ED8', fontWeight: '700', fontSize: 14 },
  timeText: { fontSize: 15, color: '#475569', fontWeight: '500' },

  footer: { padding: 24, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#E2E8F0', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 40 },
  feeContainer: { flex: 1 },
  feeLabel: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  feeValue: { fontSize: 24, fontWeight: '800', color: '#20B2AA' },
  actionBtns: { flexDirection: 'row', gap: 12 },
  videoBtn: { backgroundColor: '#F0FDF4', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#22C55E' },
  videoBtnText: { color: '#15803D', fontWeight: '800', fontSize: 16 },
  shareBtn: { backgroundColor: '#F0F9FF', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#3B82F6' },
  shareBtnText: { color: '#1D4ED8', fontWeight: '800', fontSize: 16 },
  bookBtn: { backgroundColor: '#20B2AA', padding: 16, borderRadius: 16, paddingHorizontal: 24 },
  bookBtnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
});
