import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, ActivityIndicator, StyleSheet, SafeAreaView, Platform, ScrollView } from 'react-native';
import { api } from '../services/api';
import { theme } from '../theme/colors';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';

export default function DoctorsListScreen({ navigation, route }: any) {
  const initialQuery = route.params?.searchQuery || '';
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeFilter, setActiveFilter] = useState('All');

  const filters = ['All', 'Specialty', 'Experience', 'Fee', 'Gender', 'Rating'];

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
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
    
    const timeoutId = setTimeout(() => {
      fetchDoctors();
    }, 500); // Debounce search

    return () => clearTimeout(timeoutId);
  }, [searchQuery, activeFilter]);

  const renderItem = ({ item }: { item: any }) => {
    const avatarUrl = item.user?.profile?.avatarUrl;
    const isImageUrl = avatarUrl && (avatarUrl.startsWith('/') || avatarUrl.startsWith('http'));
    
    return (
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Image
            source={isImageUrl ? { uri: avatarUrl } : { uri: `https://ui-avatars.com/api/?name=${item.user?.profile?.firstName || 'D'}&background=E2E8F0&color=334155` }}
            style={styles.avatar}
          />
          <View style={styles.cardInfo}>
            <Text style={styles.doctorName}>
              Dr. {item.user?.profile?.firstName} {item.user?.profile?.lastName}
            </Text>
            <Text style={styles.doctorSpecialty}>
              {item.specialization || item.specialty || 'General Practitioner'} • {item.experience || 5} yrs exp
            </Text>
            <View style={styles.badgesContainer}>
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
          <Button 
            title="View Profile" 
            variant="outline" 
            onPress={() => navigation.navigate('DoctorDetail', { doctorId: item._id, doctor: item })}
            style={styles.actionBtn}
            textStyle={styles.actionBtnText}
          />
          <Button 
            title="Book Appt" 
            onPress={() => navigation.navigate('Booking', { 
              doctorId: item._id, 
              name: `Dr. ${item.user?.profile?.firstName} ${item.user?.profile?.lastName}`, 
              specialty: item.specialization || item.specialty, 
              doctor: item,
              image: isImageUrl ? { uri: avatarUrl } : { uri: `https://ui-avatars.com/api/?name=${item.user?.profile?.firstName || 'D'}&background=E2E8F0&color=334155` }
            })}
            style={styles.actionBtn}
          />
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Find a Doctor</Text>
        <View style={styles.backBtn} />
      </View>

      <View style={styles.searchContainer}>
        <Input
          placeholder="Search doctors, specialties..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon={<Text style={styles.searchIcon}>🔍</Text>}
          containerStyle={{ marginBottom: 0 }}
        />
      </View>

      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
          {filters.map((f, i) => (
            <TouchableOpacity
              key={i}
              style={[
                styles.filterChip,
                activeFilter === f && styles.filterChipActive
              ]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[
                styles.filterChipText,
                activeFilter === f && styles.filterChipTextActive
              ]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={doctors}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No doctors found matching your criteria.</Text>
          }
        />
      )}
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
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  backBtnText: {
    fontSize: 24,
    color: theme.colors.textPrimary,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: theme.colors.background,
  },
  searchIcon: {
    fontSize: 16,
  },
  filtersContainer: {
    paddingVertical: 12,
  },
  filtersScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterChip: {
    backgroundColor: theme.colors.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterChipText: {
    color: theme.colors.textSecondary,
    fontWeight: '600',
    fontSize: 14,
  },
  filterChipTextActive: {
    color: theme.colors.white,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  card: {
    marginBottom: 16,
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginRight: 16,
    backgroundColor: theme.colors.slate[100],
  },
  cardInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  doctorSpecialty: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: 4,
    marginBottom: 8,
  },
  badgesContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  ratingBadge: {
    backgroundColor: theme.colors.yellow[50],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    color: '#B45309', // Amber 700
    fontSize: 13,
    fontWeight: '800',
  },
  feeBadge: {
    backgroundColor: theme.colors.green[50],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  feeText: {
    color: theme.colors.green[600],
    fontSize: 13,
    fontWeight: '800',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
    paddingTop: 16,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
  },
  actionBtnText: {
    fontSize: 14,
  },
  loader: {
    marginTop: 40,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: theme.colors.textSecondary,
  },
});
