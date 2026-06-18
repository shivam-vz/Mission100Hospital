import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, SafeAreaView, Platform } from 'react-native';
import { theme } from '../theme/colors';

export default function AppointmentsListScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState('Upcoming');
  const tabs = ['All', 'Upcoming', 'Past', 'Requests'];
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* ═══════════════════════════════════════
            HEADER AREA
            ═══════════════════════════════════════ */}
        <View style={styles.header}>
          {/* Logo */}
          <View style={styles.logoRow}>
            <Text style={{ color: '#E02424', fontSize: 24 }}>🏥</Text>
            <Text style={styles.logoText}>MISSION100</Text>
          </View>
          
          {/* Title & Action */}
          <View style={styles.titleRow}>
            <Text style={styles.headerTitle}>MY{'\n'}APPOINTMENTS</Text>
            <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('Consult', { screen: 'DoctorsList' })}>
               <Text style={{ color: '#FFF', fontSize: 24, lineHeight: 26 }}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          <View style={styles.searchRow}>
            <View style={styles.searchInputWrap}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput 
                style={styles.searchInput}
                placeholder="Search doctors or specialties..."
                placeholderTextColor="#9CA3AF"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
            <TouchableOpacity style={styles.searchFilterBtn}>
              <Text style={{ color: '#FFF', fontSize: 18 }}>⚙️</Text>
            </TouchableOpacity>
          </View>

          {/* Filter Chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            {tabs.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={[styles.chip, isActive && styles.chipActive]}
                >
                  <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{tab}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ═══════════════════════════════════════
            CONTENT AREA
            ═══════════════════════════════════════ */}
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.emptyState}>
             <Text style={{ fontSize: 48, marginBottom: 16 }}>📅</Text>
             <Text style={styles.emptyTitle}>No {activeTab.toLowerCase()} appointments</Text>
             <Text style={styles.emptyDesc}>You don't have any {activeTab.toLowerCase()} appointments at the moment. Book a new consultation with our verified specialists.</Text>
             <TouchableOpacity style={styles.bookNewBtn} onPress={() => navigation.navigate('Consult', { screen: 'DoctorsList' })}>
               <Text style={styles.bookNewBtnText}>Book Appointment</Text>
             </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    backgroundColor: '#FFFFFF', paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 10 : 30, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: '#E5E7EB'
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 },
  logoText: { fontSize: 18, fontWeight: '900', letterSpacing: -0.5, color: '#111827' },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerTitle: { fontSize: 26, fontWeight: '900', color: '#111827', lineHeight: 30, letterSpacing: -0.5 },
  addBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#10B981', alignItems: 'center', justifyContent: 'center', ...theme.shadows.sm },
  searchRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  searchInputWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 12 },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, height: 46, fontSize: 14, color: '#374151' },
  searchFilterBtn: { width: 46, height: 46, borderRadius: 12, backgroundColor: '#3B82F6', alignItems: 'center', justifyContent: 'center' },
  chipScroll: { flexDirection: 'row' },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF', marginRight: 8 },
  chipActive: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },
  content: { padding: 20 },
  emptyState: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 30, alignItems: 'center', marginTop: 40, borderWidth: 1, borderColor: '#E5E7EB', ...theme.shadows.sm },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: '#111827', marginBottom: 8, textAlign: 'center' },
  emptyDesc: { fontSize: 14, color: '#4B5563', textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  bookNewBtn: { backgroundColor: '#10B981', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  bookNewBtnText: { color: '#FFF', fontSize: 14, fontWeight: '700' }
});
