import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, RefreshControl, Share, Alert } from 'react-native';
import { api } from '../services/api';

export default function AppointmentsListScreen({ navigation }: any) {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sharing, setSharing] = useState(false);

  const handleShare = async (doctorId: string, doctorName: string) => {
    if (sharing) return;
    setSharing(true);
    try {
      const res = await api.post(`/doctors/${doctorId}/share`);
      if (res.data?.success && res.data?.data?.shareUrl) {
        await Share.share({
          message: `Check out ${doctorName}'s profile on Mission100: ${res.data.data.shareUrl}`,
        });
      } else {
        Alert.alert('Error', 'Could not generate share link.');
      }
    } catch (err) {
      console.log('Share failed', err);
      Alert.alert('Error', 'Failed to share doctor profile.');
    } finally {
      setSharing(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments');
      if (res.data.success) {
        setAppointments(res.data.data);
      }
    } catch (e) {
      console.log('Failed to fetch appointments', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAppointments();
    setRefreshing(false);
  };

  const renderItem = ({ item }: { item: any }) => {
    const dateObj = new Date(item.date);
    const dateStr = dateObj.toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' });
    const isUpcoming = ['PENDING', 'CONFIRMED'].includes(item.status);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <Image source={require('../../assets/doctor_1.png')} style={styles.avatar} />
            <View>
              <Text style={styles.doctorName}>{item.doctorInfo?.doctorName || 'Doctor'}</Text>
              <Text style={styles.specialty}>{item.doctorInfo?.specialization || item.type} Consult</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, isUpcoming ? styles.statusUpcoming : styles.statusCompleted]}>
            <Text style={[styles.statusText, isUpcoming ? styles.statusTextUpcoming : styles.statusTextCompleted]}>
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.timeRow}>
          <View style={styles.timeBox}>
            <Text style={styles.timeIcon}>📅</Text>
            <Text style={styles.timeText}>{dateStr}</Text>
          </View>
          <View style={styles.timeBox}>
            <Text style={styles.timeIcon}>⏰</Text>
            <Text style={styles.timeText}>{item.startTime}</Text>
          </View>
        </View>

        {isUpcoming && item.type === 'ONLINE' && (
          <TouchableOpacity
            style={styles.joinButton}
            onPress={() =>
              navigation.navigate('VideoCall', {
                appointmentId: item._id,
                doctorId: item.doctorId,
                patientId: item.patientId,
                doctorName: item.doctorInfo?.doctorName || 'Doctor',
                consultationId: item.consultationId,
              })
            }
          >
            <Text style={styles.joinButtonText}>Join Video Call</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.shareButton}
          onPress={() => handleShare(item.doctorId, item.doctorInfo?.doctorName || 'Doctor')}
          disabled={sharing}
        >
          <Text style={styles.shareButtonText}>🔗 Share Profile</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>My Appointments</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#008080" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={appointments}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 40, color: '#64748B' }}>No appointments found.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { fontSize: 28, fontWeight: '800', color: '#0F172A', padding: 24, paddingBottom: 16 },
  list: { paddingHorizontal: 24 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2, borderWidth: 1, borderColor: '#F1F5F9' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 12 },
  doctorName: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  specialty: { fontSize: 13, color: '#64748B', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  statusUpcoming: { backgroundColor: '#E0F2FE' },
  statusCompleted: { backgroundColor: '#F1F5F9' },
  statusText: { fontSize: 11, fontWeight: '800' },
  statusTextUpcoming: { color: '#0284C7' },
  statusTextCompleted: { color: '#64748B' },
  timeRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  timeBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, flex: 1 },
  timeIcon: { fontSize: 16, marginRight: 8 },
  timeText: { fontSize: 14, fontWeight: '700', color: '#475569' },
  joinButton: { backgroundColor: '#008080', padding: 16, borderRadius: 16, alignItems: 'center', shadowColor: '#008080', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  joinButtonText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  shareButton: { backgroundColor: '#F3F4F6', padding: 12, borderRadius: 12, alignItems: 'center', marginTop: 8, borderWidth: 1, borderColor: '#E5E7EB' },
  shareButtonText: { color: '#6D28D9', fontWeight: '700', fontSize: 14 }
});
