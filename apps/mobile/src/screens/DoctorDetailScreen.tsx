import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, Share, Platform, SafeAreaView } from 'react-native';
import { api } from '../services/api';
import { theme } from '../theme/colors';
import Card from '../components/Card';
import Button from '../components/Button';

export default function DoctorDetailScreen({ route, navigation }: any) {
  const { doctorId, doctor } = route.params || {};
  const name = doctor ? `Dr. ${doctor.user?.profile?.firstName} ${doctor.user?.profile?.lastName}` : 'Dr. Souvik Mahapatra';
  const avatarUrl = doctor?.user?.profile?.avatarUrl;
  const isImageUrl = avatarUrl && (avatarUrl.startsWith('/') || avatarUrl.startsWith('http'));
  const image = isImageUrl ? { uri: avatarUrl } : { uri: `https://ui-avatars.com/api/?name=${doctor?.user?.profile?.firstName || 'S'}&background=E2E8F0&color=334155` };
  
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
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Doctor Profile</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Profile Card */}
        <View style={styles.profileHeader}>
          <Image source={image} style={styles.avatar} />
          <Text style={styles.doctorName}>{name}</Text>
          <Text style={styles.doctorSpecialty}>{specialty} • {experience} Yrs Exp</Text>
          
          {qualification ? (
            <View style={styles.qualificationBadge}>
              <Text style={styles.qualificationText}>{qualification}</Text>
            </View>
          ) : null}

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statIcon}>⭐</Text>
              <Text style={styles.statValue}>{rating}</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statIcon}>👥</Text>
              <Text style={styles.statValue}>1k+</Text>
              <Text style={styles.statLabel}>Patients</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statIcon}>💬</Text>
              <Text style={styles.statValue}>120</Text>
              <Text style={styles.statLabel}>Reviews</Text>
            </View>
          </View>
        </View>

        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.bioText}>{bio}</Text>
        </View>

        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>Education & Training</Text>
          <Card>
            <Text style={styles.educationTitle}>{qualification}</Text>
            <View style={styles.verifiedBadge}>
              <Text style={styles.verifiedIcon}>✓</Text>
              <Text style={styles.verifiedText}>Mission100 Verified</Text>
            </View>
          </Card>
        </View>

        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>Availability</Text>
          <View style={styles.daysRow}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, i) => (
              <View key={i} style={styles.dayBadge}>
                <Text style={styles.dayText}>{day}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.timeText}>09:00 AM - 05:00 PM</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.feeContainer}>
          <Text style={styles.feeLabel}>Consultation Fee</Text>
          <Text style={styles.feeAmount}>₹{fee}</Text>
        </View>
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.iconBtnBlue}
            onPress={handleShare}
            disabled={sharing}
          >
            <Text style={styles.iconBtnTextBlue}>{sharing ? '...' : '🔗'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtnGreen}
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
            <Text style={styles.iconBtnTextGreen}>📹</Text>
          </TouchableOpacity>
          <Button 
            title="Book Appt" 
            onPress={() => navigation.navigate('Booking', { doctorId, name, image, specialty, doctor })}
            style={styles.bookBtn}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 30,
    paddingBottom: 16,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  backBtn: {
    justifyContent: 'center',
  },
  backBtnText: {
    fontSize: 16,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  headerSpacer: {
    width: 60,
  },
  scrollView: {
    flex: 1,
  },
  profileHeader: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: theme.colors.blue[50],
  },
  doctorName: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  doctorSpecialty: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    marginTop: 4,
    marginBottom: 16,
  },
  qualificationBadge: {
    backgroundColor: theme.colors.green[50],
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 24,
  },
  qualificationText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.green[700],
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 32,
  },
  statBox: {
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  contentSection: {
    padding: 24,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginBottom: 16,
  },
  bioText: {
    fontSize: 15,
    color: theme.colors.textSecondary,
    lineHeight: 24,
  },
  educationTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 8,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verifiedIcon: {
    color: theme.colors.green[500],
    fontWeight: '800',
  },
  verifiedText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  daysRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  dayBadge: {
    backgroundColor: theme.colors.blue[50],
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  dayText: {
    color: theme.colors.blue[700],
    fontWeight: '700',
    fontSize: 14,
  },
  timeText: {
    fontSize: 15,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  bottomBar: {
    padding: 24,
    backgroundColor: theme.colors.card,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  feeContainer: {
    flex: 1,
  },
  feeLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  feeAmount: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.primary,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  iconBtnBlue: {
    backgroundColor: theme.colors.blue[50],
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.blue[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBtnTextBlue: {
    color: theme.colors.blue[700],
    fontWeight: '800',
    fontSize: 16,
  },
  iconBtnGreen: {
    backgroundColor: theme.colors.green[50],
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.green[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBtnTextGreen: {
    color: theme.colors.green[700],
    fontWeight: '800',
    fontSize: 16,
  },
  bookBtn: {
    paddingHorizontal: 24,
  },
});
