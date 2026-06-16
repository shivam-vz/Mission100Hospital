import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, ActivityIndicator, TextInput, ScrollView, SafeAreaView } from 'react-native';
import { api } from '../services/api';
import { useResponsiveScale } from '../hooks/useResponsiveScale';

export default function DoctorsListScreen({ navigation }: any) {
  const { spacing, fontSize, radius } = useResponsiveScale();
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
      <View style={{
        backgroundColor: '#fff',
        borderRadius: radius(20),
        padding: spacing(16),
        marginBottom: spacing(16),
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: spacing(12),
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F1F5F9'
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing(16) }}>
          <Image
            source={isImageUrl ? { uri: avatarUrl } : require('../../assets/doctor_1.png')}
            style={{ width: spacing(70), height: spacing(70), borderRadius: radius(35), marginRight: spacing(16) }}
          />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: fontSize(18), fontWeight: '800', color: '#0F172A' }}>
              {item.user?.profile?.firstName} {item.user?.profile?.lastName}
            </Text>
            <Text style={{ fontSize: fontSize(14), color: '#64748B', marginTop: spacing(4), marginBottom: spacing(8) }}>
              {item.specialization || item.specialty} • {item.experience || 5} yrs exp
            </Text>
            <View style={{ flexDirection: 'row', gap: spacing(8) }}>
              <View style={{ backgroundColor: '#FEF3C7', paddingHorizontal: spacing(10), paddingVertical: spacing(4), borderRadius: radius(12) }}>
                <Text style={{ color: '#B45309', fontSize: fontSize(13), fontWeight: '800' }}>★ {item.rating || '4.8'}</Text>
              </View>
              <View style={{ backgroundColor: '#F0FDF4', paddingHorizontal: spacing(10), paddingVertical: spacing(4), borderRadius: radius(12) }}>
                <Text style={{ color: '#16A34A', fontSize: fontSize(13), fontWeight: '800' }}>${item.consultationFee || 50}</Text>
              </View>
            </View>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: spacing(12), borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: spacing(16) }}>
          <TouchableOpacity
            style={{ flex: 1, padding: spacing(12), borderRadius: radius(12), alignItems: 'center', borderWidth: 1, borderColor: '#20B2AA' }}
            onPress={() => navigation.navigate('DoctorDetail', { doctorId: item._id, doctor: item })}
          >
            <Text style={{ color: '#20B2AA', fontWeight: '700' }}>View Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{ flex: 1, padding: spacing(12), borderRadius: radius(12), alignItems: 'center', backgroundColor: '#20B2AA' }}
            onPress={() => navigation.navigate('Booking', { doctor: item })}
          >
            <Text style={{ color: '#FFF', fontWeight: '700' }}>Book Appt</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing(24), paddingTop: spacing(60), backgroundColor: '#FFF' }}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={{ fontSize: fontSize(24), color: '#0F172A' }}>←</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: fontSize(20), fontWeight: '800', color: '#0F172A' }}>Find a Doctor</Text>
          <View style={{ width: spacing(24) }} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', marginHorizontal: spacing(24), marginTop: spacing(16), paddingHorizontal: spacing(16), paddingVertical: spacing(12), borderRadius: radius(16), borderWidth: 1, borderColor: '#E2E8F0' }}>
          <Text style={{ fontSize: fontSize(18), marginRight: spacing(12) }}>🔍</Text>
          <TextInput
            style={{ flex: 1, fontSize: fontSize(16), color: '#0F172A' }}
            placeholder="Search doctors, specialties..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <View style={{ marginVertical: spacing(16) }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing(24), gap: spacing(8) }}>
            {filters.map((f, i) => (
              <TouchableOpacity
                key={i}
                style={[{ backgroundColor: '#FFF', paddingHorizontal: spacing(16), paddingVertical: spacing(8), borderRadius: radius(20), borderWidth: 1, borderColor: '#E2E8F0' }, activeFilter === f && { backgroundColor: '#20B2AA', borderColor: '#20B2AA' }]}
                onPress={() => setActiveFilter(f)}
              >
                <Text style={[{ color: '#64748B', fontWeight: '600', fontSize: fontSize(14) }, activeFilter === f && { color: '#FFF' }]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        {loading ? (
          <ActivityIndicator size="large" color="#20B2AA" style={{ marginTop: spacing(40) }} />
        ) : (
          <FlatList
            data={doctors}
            keyExtractor={(item) => item._id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingHorizontal: spacing(24), paddingBottom: spacing(24) }}
            ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: spacing(40), color: '#64748B' }}>No doctors found.</Text>}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
