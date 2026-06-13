import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, TextInput, ScrollView } from 'react-native';
import { api } from '../services/api';

export default function DoctorsListScreen({ navigation }: any) {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const filters = ['All', 'Specialty', 'Experience', 'Fee', 'Gender', 'Rating'];

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const params: any = {};
        if (searchQuery) params.search = searchQuery;
        if (activeFilter !== 'All') {
          if (activeFilter === 'Specialty') params.sortBy = 'specialty';
          else if (activeFilter === 'Experience') params.sortBy = 'experience';
          else if (activeFilter === 'Fee') params.sortBy = 'fee';
          else if (activeFilter === 'Rating') params.sortBy = 'rating';
        }
        const res = await api.get('/doctors/search', { params });
        if (res.data.success) {
          setDoctors(res.data.data);
        }
      } catch (e) {
        console.log('Failed to fetch doctors', e);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, [searchQuery, activeFilter]);

  const renderItem = ({ item }: { item: any }) => {
    const avatarUrl = item.user?.profile?.avatarUrl;
    const isImageUrl = avatarUrl && (avatarUrl.startsWith('/') || avatarUrl.startsWith('http'));
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Image
            source={isImageUrl ? { uri: avatarUrl } : require('../../assets/doctor_1.png')}
            style={styles.avatar}
          />
          <View style={styles.info}>
            <Text style={styles.name}>{item.user?.profile?.firstName} {item.user?.profile?.lastName}</Text>
            <Text style={styles.specialty}>{item.specialization || item.specialty} • {item.experience || 5} yrs exp</Text>
            <View style={styles.badgesRow}>
              <View style={styles.ratingBadge}>
                <Text style={styles.ratingText}>★ {item.rating || '4.8'}</Text>
              </View>
              <View style={styles.feeBadge}>
                <Text style={styles.feeText}>${item.consultationFee || 50}</Text>
              </View>
            </View>
          </View>
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={styles.outlineBtn}
            onPress={() => navigation.navigate('DoctorDetail', { doctorId: item._id, doctor: item })}
          >
            <Text style={styles.outlineBtnText}>View Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('Booking', { doctor: item })}
          >
            <Text style={styles.primaryBtnText}>Book Appt</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>←</Text>
        </TouchableOpacity>
        <Text style={styles.header}>Find a Doctor</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search doctors, specialties..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.filtersWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersContainer}>
          {filters.map((f, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#20B2AA" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={doctors}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 40, color: '#64748B' }}>No doctors found.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  headerContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, paddingTop: 60, backgroundColor: '#FFF' },
  backBtn: { fontSize: 24, color: '#0F172A' },
  header: { fontSize: 20, fontWeight: '800', color: '#0F172A' },

  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', marginHorizontal: 24, marginTop: 16, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  searchIcon: { fontSize: 18, marginRight: 12 },
  searchInput: { flex: 1, fontSize: 16, color: '#0F172A' },

  filtersWrapper: { marginVertical: 16 },
  filtersContainer: { paddingHorizontal: 24, gap: 8 },
  filterChip: { backgroundColor: '#FFF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0' },
  filterChipActive: { backgroundColor: '#20B2AA', borderColor: '#20B2AA' },
  filterText: { color: '#64748B', fontWeight: '600', fontSize: 14 },
  filterTextActive: { color: '#FFF' },

  list: { paddingHorizontal: 24, paddingBottom: 24 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, elevation: 2, borderWidth: 1, borderColor: '#F1F5F9' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  avatar: { width: 70, height: 70, borderRadius: 35, marginRight: 16 },
  info: { flex: 1 },
  name: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  specialty: { fontSize: 14, color: '#64748B', marginTop: 4, marginBottom: 8 },
  badgesRow: { flexDirection: 'row', gap: 8 },
  ratingBadge: { backgroundColor: '#FEF3C7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  ratingText: { color: '#B45309', fontSize: 13, fontWeight: '800' },
  feeBadge: { backgroundColor: '#F0FDF4', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  feeText: { color: '#16A34A', fontSize: 13, fontWeight: '800' },

  cardActions: { flexDirection: 'row', gap: 12, borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 16 },
  outlineBtn: { flex: 1, padding: 12, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#20B2AA' },
  outlineBtnText: { color: '#20B2AA', fontWeight: '700' },
  primaryBtn: { flex: 1, padding: 12, borderRadius: 12, alignItems: 'center', backgroundColor: '#20B2AA' },
  primaryBtnText: { color: '#FFF', fontWeight: '700' },
});
