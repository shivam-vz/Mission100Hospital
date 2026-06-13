import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';

export default function MedicalRecordsScreen() {
  const [activeTab, setActiveTab] = useState('Reports');

  const tabs = ['Reports', 'Prescriptions', 'Documents'];

  const recordsData: any = {
    Reports: [
      { id: '1', title: 'Complete Blood Count', date: '10 Jun 2026', doctor: 'Dr. Sarah Jenkins', size: '1.2 MB', icon: '📄' },
      { id: '2', title: 'Lipid Profile', date: '05 May 2026', doctor: 'Dr. Michael Chen', size: '0.8 MB', icon: '🧪' }
    ],
    Prescriptions: [
      { id: '3', title: 'Antibiotics Course', date: '01 Jun 2026', doctor: 'Dr. Sarah Jenkins', size: 'PDF', icon: '💊' }
    ],
    Documents: [
      { id: '4', title: 'Insurance Policy', date: '12 Jan 2026', doctor: '-', size: '2.4 MB', icon: '🛡️' },
      { id: '5', title: 'Vaccination Cert', date: '08 Mar 2025', doctor: '-', size: '1.1 MB', icon: '💉' }
    ]
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <View style={styles.iconBox}>
          <Text style={styles.iconText}>{item.icon}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.doctor !== '-' ? `By ${item.doctor}` : 'General Document'}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{item.date}</Text>
            <Text style={styles.dot}>•</Text>
            <Text style={styles.metaText}>{item.size}</Text>
          </View>
        </View>
      </View>
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.actionBtn}><Text style={styles.actionBtnText}>👁️ View</Text></TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}><Text style={styles.actionBtnText}>⬇️ Download</Text></TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}><Text style={styles.actionBtnText}>🗑️ Delete</Text></TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Health Records</Text>
      </View>

      <View style={styles.tabsContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity 
            key={tab} 
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={recordsData[activeTab]}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 40, color: '#64748B' }}>No {activeTab.toLowerCase()} found.</Text>}
      />

      <TouchableOpacity style={styles.fab}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { padding: 24, paddingTop: 60, backgroundColor: '#FFF' },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#0F172A' },
  
  tabsContainer: { flexDirection: 'row', backgroundColor: '#FFF', paddingHorizontal: 24, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#E2E8F0', gap: 8 },
  tab: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20 },
  tabActive: { backgroundColor: '#E0F2FE' },
  tabText: { color: '#64748B', fontWeight: '600' },
  tabTextActive: { color: '#0284C7', fontWeight: '800' },

  list: { padding: 24, paddingBottom: 100 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2, borderWidth: 1, borderColor: '#F1F5F9' },
  cardContent: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  iconBox: { width: 50, height: 50, borderRadius: 16, backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center', marginRight: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  iconText: { fontSize: 24 },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: '800', color: '#0F172A', marginBottom: 2 },
  subtitle: { fontSize: 13, color: '#20B2AA', fontWeight: '600', marginBottom: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center' },
  metaText: { fontSize: 12, color: '#64748B', fontWeight: '500' },
  dot: { color: '#CBD5E1', marginHorizontal: 6 },
  
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 16 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', padding: 8 },
  actionBtnText: { color: '#475569', fontSize: 13, fontWeight: '600' },
  
  fab: { position: 'absolute', bottom: 30, right: 24, width: 64, height: 64, borderRadius: 32, backgroundColor: '#20B2AA', alignItems: 'center', justifyContent: 'center', shadowColor: '#20B2AA', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 8 },
  fabIcon: { fontSize: 32, color: '#FFF', fontWeight: '300', marginTop: -2 }
});
