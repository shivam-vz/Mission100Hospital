import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { theme } from '../theme/colors';
import Card from '../components/Card';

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
    <Card style={styles.card}>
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
        <TouchableOpacity style={styles.actionBtn}>
          <Text style={styles.actionBtnText}>👁️ View</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <Text style={styles.actionBtnText}>⬇️ Download</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <Text style={styles.actionBtnText}>🗑️ Delete</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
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
        ListEmptyComponent={<Text style={styles.emptyText}>No {activeTab.toLowerCase()} found.</Text>}
      />

      <TouchableOpacity style={styles.fab}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: theme.colors.background 
  },
  header: { 
    paddingHorizontal: 20, 
    paddingTop: Platform.OS === 'ios' ? 10 : 30, 
    paddingBottom: 16,
    backgroundColor: theme.colors.card 
  },
  headerTitle: { 
    fontSize: 28, 
    fontWeight: '800', 
    color: theme.colors.textPrimary 
  },
  
  tabsContainer: { 
    flexDirection: 'row', 
    backgroundColor: theme.colors.card, 
    paddingHorizontal: 20, 
    paddingBottom: 16, 
    borderBottomWidth: 1, 
    borderBottomColor: theme.colors.borderLight, 
    gap: 8 
  },
  tab: { 
    paddingVertical: 8, 
    paddingHorizontal: 16, 
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabActive: { 
    backgroundColor: theme.colors.blue[50],
    borderColor: theme.colors.blue[200],
  },
  tabText: { 
    color: theme.colors.textSecondary, 
    fontWeight: '600' 
  },
  tabTextActive: { 
    color: theme.colors.blue[700], 
    fontWeight: '800' 
  },

  list: { 
    padding: 20, 
    paddingBottom: 100 
  },
  card: { 
    marginBottom: 16, 
    padding: 16 
  },
  cardContent: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 16 
  },
  iconBox: { 
    width: 50, 
    height: 50, 
    borderRadius: 16, 
    backgroundColor: theme.colors.slate[50], 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: 16, 
    borderWidth: 1, 
    borderColor: theme.colors.borderLight 
  },
  iconText: { 
    fontSize: 24 
  },
  info: { 
    flex: 1 
  },
  title: { 
    fontSize: 16, 
    fontWeight: '800', 
    color: theme.colors.textPrimary, 
    marginBottom: 2 
  },
  subtitle: { 
    fontSize: 13, 
    color: theme.colors.primary, 
    fontWeight: '600', 
    marginBottom: 4 
  },
  metaRow: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  metaText: { 
    fontSize: 12, 
    color: theme.colors.textSecondary, 
    fontWeight: '500' 
  },
  dot: { 
    color: theme.colors.textTertiary, 
    marginHorizontal: 6 
  },
  
  actionRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    borderTopWidth: 1, 
    borderTopColor: theme.colors.borderLight, 
    paddingTop: 16 
  },
  actionBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 8 
  },
  actionBtnText: { 
    color: theme.colors.textSecondary, 
    fontSize: 13, 
    fontWeight: '600' 
  },
  
  fab: { 
    position: 'absolute', 
    bottom: 30, 
    right: 20, 
    width: 64, 
    height: 64, 
    borderRadius: 32, 
    backgroundColor: theme.colors.primary, 
    alignItems: 'center', 
    justifyContent: 'center', 
    ...theme.shadows.md,
    shadowColor: theme.colors.primary
  },
  fabIcon: { 
    fontSize: 32, 
    color: theme.colors.white, 
    fontWeight: '300', 
    marginTop: -2 
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: theme.colors.textSecondary,
  }
});
