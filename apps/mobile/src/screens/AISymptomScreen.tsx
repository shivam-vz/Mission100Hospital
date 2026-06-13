import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Image } from 'react-native';

export default function AISymptomScreen({ navigation }: any) {
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [currentSymptom, setCurrentSymptom] = useState('');
  const [chatActive, setChatActive] = useState(false);
  const [summaryActive, setSummaryActive] = useState(false);

  const addSymptom = () => {
    if (currentSymptom.trim()) {
      setSymptoms([...symptoms, currentSymptom.trim()]);
      setCurrentSymptom('');
    }
  };

  const startChat = () => setChatActive(true);
  const showSummary = () => setSummaryActive(true);

  if (summaryActive) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setSummaryActive(false)}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
          <Text style={styles.headerTitle}>Assessment Summary</Text>
          <View style={{ width: 40 }} />
        </View>
        <ScrollView style={styles.content}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Risk Level</Text>
            <Text style={[styles.summaryRisk, { color: '#F59E0B' }]}>Moderate</Text>
            <Text style={styles.summaryDesc}>Based on your symptoms (Headache, Fever), we recommend consulting a physician within 24 hours.</Text>
          </View>
          
          <Text style={styles.sectionTitle}>Suggested Specialist</Text>
          <View style={styles.specialistCard}>
            <View style={styles.specialistIcon}><Text style={{fontSize:24}}>👨‍⚕️</Text></View>
            <View>
              <Text style={styles.specialistName}>General Physician</Text>
              <Text style={styles.specialistDesc}>Primary care and general ailments</Text>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('DoctorsList')}
          >
            <Text style={styles.primaryBtnText}>Book Appointment</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn}>
            <Text style={styles.secondaryBtnText}>Save Assessment</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  if (chatActive) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setChatActive(false)}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
          <Text style={styles.headerTitle}>AI Follow-Up</Text>
          <View style={{ width: 40 }} />
        </View>
        <ScrollView style={styles.chatArea}>
          <View style={styles.aiMessageRow}>
            <View style={styles.aiAvatar}><Text>🤖</Text></View>
            <View style={styles.aiBubble}>
              <Text style={styles.aiText}>I see you have a Headache and Fever. How many days have you been experiencing this?</Text>
            </View>
          </View>
          <View style={styles.userMessageRow}>
            <View style={styles.userBubble}>
              <Text style={styles.userText}>For 2 days.</Text>
            </View>
          </View>
          <View style={styles.aiMessageRow}>
            <View style={styles.aiAvatar}><Text>🤖</Text></View>
            <View style={styles.aiBubble}>
              <Text style={styles.aiText}>On a scale of 1-10, what is your pain level?</Text>
            </View>
          </View>
          
          <View style={styles.chatOptions}>
            <TouchableOpacity style={styles.optionBtn}><Text style={styles.optionText}>1-3 (Mild)</Text></TouchableOpacity>
            <TouchableOpacity style={styles.optionBtn}><Text style={styles.optionText}>4-6 (Moderate)</Text></TouchableOpacity>
            <TouchableOpacity style={styles.optionBtn}><Text style={styles.optionText}>7-10 (Severe)</Text></TouchableOpacity>
          </View>
        </ScrollView>
        <View style={styles.chatFooter}>
          <TouchableOpacity style={styles.primaryBtn} onPress={showSummary}>
            <Text style={styles.primaryBtnText}>End Chat & Get Summary</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
        <Text style={styles.headerTitle}>Symptom Checker</Text>
        <View style={{ width: 40 }} />
      </View>
      
      <ScrollView style={styles.content}>
        <View style={styles.heroContainer}>
          <View style={styles.heroImage}><Text style={{fontSize: 60}}>🤖🏥</Text></View>
          <Text style={styles.heroTitle}>AI Healthcare Assistant</Text>
          <Text style={styles.heroSubtitle}>Describe your symptoms to get an instant AI evaluation and recommended next steps.</Text>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="E.g. Headache, Fever..."
            value={currentSymptom}
            onChangeText={setCurrentSymptom}
            onSubmitEditing={addSymptom}
          />
          <TouchableOpacity style={styles.addBtn} onPress={addSymptom}>
            <Text style={styles.addBtnText}>+ Add</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.chipsContainer}>
          {symptoms.map((sym, i) => (
            <View key={i} style={styles.chip}>
              <Text style={styles.chipText}>{sym}</Text>
            </View>
          ))}
        </View>

        {symptoms.length > 0 && (
          <TouchableOpacity style={styles.primaryBtn} onPress={startChat}>
            <Text style={styles.primaryBtnText}>Start Assessment</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: 50, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  backBtn: { fontSize: 16, color: '#3B82F6' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
  content: { padding: 24 },
  
  heroContainer: { alignItems: 'center', marginBottom: 32, marginTop: 16 },
  heroImage: { width: 120, height: 120, backgroundColor: '#E0F2FE', borderRadius: 60, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  heroTitle: { fontSize: 24, fontWeight: '800', color: '#0F172A', marginBottom: 8 },
  heroSubtitle: { fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 20 },
  
  inputContainer: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  input: { flex: 1, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 16, fontSize: 16 },
  addBtn: { backgroundColor: '#3B82F6', justifyContent: 'center', paddingHorizontal: 20, borderRadius: 12 },
  addBtnText: { color: '#FFF', fontWeight: '700' },
  
  chipsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 32 },
  chip: { backgroundColor: '#DBEAFE', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  chipText: { color: '#1D4ED8', fontWeight: '600' },

  primaryBtn: { backgroundColor: '#20B2AA', padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 16 },
  primaryBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  secondaryBtn: { backgroundColor: '#F1F5F9', padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 12 },
  secondaryBtnText: { color: '#475569', fontSize: 16, fontWeight: '700' },

  chatArea: { flex: 1, padding: 20 },
  aiMessageRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  aiAvatar: { width: 40, height: 40, backgroundColor: '#E0F2FE', borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  aiBubble: { backgroundColor: '#FFF', padding: 16, borderRadius: 16, borderTopLeftRadius: 4, flex: 1, borderWidth: 1, borderColor: '#E2E8F0' },
  aiText: { fontSize: 15, color: '#0F172A', lineHeight: 22 },
  userMessageRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 16 },
  userBubble: { backgroundColor: '#20B2AA', padding: 16, borderRadius: 16, borderTopRightRadius: 4, maxWidth: '80%' },
  userText: { fontSize: 15, color: '#FFF' },
  chatOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  optionBtn: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#20B2AA', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  optionText: { color: '#20B2AA', fontWeight: '600' },
  chatFooter: { padding: 20, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#E2E8F0' },

  summaryCard: { backgroundColor: '#FFF', padding: 24, borderRadius: 20, marginBottom: 24, borderWidth: 1, borderColor: '#E2E8F0' },
  summaryLabel: { fontSize: 14, color: '#64748B', fontWeight: '600' },
  summaryRisk: { fontSize: 28, fontWeight: '800', marginVertical: 8 },
  summaryDesc: { fontSize: 15, color: '#334155', lineHeight: 22 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 16 },
  specialistCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 24 },
  specialistIcon: { width: 48, height: 48, backgroundColor: '#F0FDF4', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  specialistName: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  specialistDesc: { fontSize: 14, color: '#64748B' },
});
