import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

export default function PrescriptionScreen({ navigation }: any) {
  const date = new Date().toLocaleDateString();

  return (
    <View style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Prescription</Text>
        <View style={{ width: 60 }} />
      </View>
      
      <ScrollView style={styles.content}>
        <View style={styles.rxHeader}>
          <Text style={styles.docName}>Dr. Sarah Jenkins</Text>
          <Text style={styles.dateText}>Date: {date}</Text>
        </View>

        <View style={styles.rxCard}>
          <View style={styles.rxIconBox}><Text style={styles.rxIconText}>Rx</Text></View>
          <View style={styles.medDetails}>
            <Text style={styles.medName}>Paracetamol 500mg</Text>
            <Text style={styles.dosage}>2 times daily • After meals</Text>
            <Text style={styles.duration}>Duration: 5 days</Text>
          </View>
        </View>
        
        <View style={styles.rxCard}>
          <View style={styles.rxIconBox}><Text style={styles.rxIconText}>Rx</Text></View>
          <View style={styles.medDetails}>
            <Text style={styles.medName}>Amoxicillin 250mg</Text>
            <Text style={styles.dosage}>1 time daily • Morning</Text>
            <Text style={styles.duration}>Duration: 3 days</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.outlineBtn}>
          <Text style={styles.outlineBtnText}>Download PDF</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.outlineBtn}>
          <Text style={styles.outlineBtnText}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>Reorder Medicine</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, paddingTop: 60, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  backBtn: { fontSize: 16, color: '#3B82F6', fontWeight: '600' },
  appBarTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  content: { padding: 24 },
  
  rxHeader: { marginBottom: 24, alignItems: 'center' },
  docName: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  dateText: { fontSize: 14, color: '#64748B', marginTop: 4 },

  rxCard: { flexDirection: 'row', backgroundColor: '#FFF', padding: 20, borderRadius: 20, marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'flex-start' },
  rxIconBox: { width: 48, height: 48, backgroundColor: '#F0FDF4', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  rxIconText: { fontSize: 20, fontWeight: '800', color: '#16A34A' },
  medDetails: { flex: 1 },
  medName: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 4 },
  dosage: { fontSize: 15, color: '#475569', marginBottom: 4 },
  duration: { fontSize: 14, fontWeight: '600', color: '#20B2AA' },

  footer: { padding: 24, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#E2E8F0', gap: 12, paddingBottom: 40 },
  outlineBtn: { padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#CBD5E1', alignItems: 'center' },
  outlineBtnText: { color: '#475569', fontWeight: '700', fontSize: 16 },
  primaryBtn: { padding: 16, borderRadius: 16, backgroundColor: '#20B2AA', alignItems: 'center' },
  primaryBtnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
});
