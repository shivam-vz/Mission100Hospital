import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { theme } from '../theme/colors';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';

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
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setSummaryActive(false)} style={styles.backBtn}>
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Assessment Summary</Text>
          <View style={styles.headerSpacer} />
        </View>
        <ScrollView style={styles.content}>
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Risk Level</Text>
            <Text style={[styles.summaryRisk, { color: theme.colors.yellow[500] }]}>Moderate</Text>
            <Text style={styles.summaryDesc}>Based on your symptoms ({symptoms.join(', ')}), we recommend consulting a physician within 24 hours.</Text>
          </Card>
          
          <Text style={styles.sectionTitle}>Suggested Specialist</Text>
          <Card style={styles.specialistCard}>
            <View style={styles.specialistRow}>
              <View style={styles.specialistIcon}><Text style={{fontSize:24}}>👨‍⚕️</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.specialistName}>General Physician</Text>
                <Text style={styles.specialistDesc}>Primary care and general ailments</Text>
              </View>
            </View>
          </Card>

          <View style={styles.actionsContainer}>
            <Button 
              title="Book Appointment" 
              onPress={() => navigation.navigate('Consult', { screen: 'DoctorsList' })}
            />
            <Button 
              title="Save Assessment" 
              variant="outline" 
              onPress={() => {}} 
              style={{ marginTop: 12 }}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (chatActive) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setChatActive(false)} style={styles.backBtn}>
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>AI Follow-Up</Text>
          <View style={styles.headerSpacer} />
        </View>
        <ScrollView style={styles.chatArea}>
          <View style={styles.aiMessageRow}>
            <View style={styles.aiAvatar}><Text>🤖</Text></View>
            <View style={styles.aiBubble}>
              <Text style={styles.aiText}>I see you have a {symptoms[0] || 'symptom'}. How many days have you been experiencing this?</Text>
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
          <Button title="End Chat & Get Summary" onPress={showSummary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Symptom Checker</Text>
        <View style={styles.headerSpacer} />
      </View>
      
      <ScrollView style={styles.content}>
        <View style={styles.heroContainer}>
          <View style={styles.heroImage}><Text style={{fontSize: 50}}>🤖🏥</Text></View>
          <Text style={styles.heroTitle}>AI Healthcare Assistant</Text>
          <Text style={styles.heroSubtitle}>Describe your symptoms to get an instant AI evaluation and recommended next steps.</Text>
        </View>

        <View style={styles.inputContainer}>
          <View style={{ flex: 1 }}>
            <Input
              placeholder="E.g. Headache, Fever..."
              value={currentSymptom}
              onChangeText={setCurrentSymptom}
              onSubmitEditing={addSymptom}
              containerStyle={{ marginBottom: 0 }}
            />
          </View>
          <Button 
            title="Add" 
            onPress={addSymptom} 
            style={styles.addBtn} 
          />
        </View>

        <View style={styles.chipsContainer}>
          {symptoms.map((sym, i) => (
            <View key={i} style={styles.chip}>
              <Text style={styles.chipText}>{sym}</Text>
            </View>
          ))}
        </View>

        {symptoms.length > 0 && (
          <Button 
            title="Start Assessment" 
            onPress={startChat} 
            style={{ marginTop: 16 }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    paddingTop: Platform.OS === 'ios' ? 10 : 30, 
    paddingBottom: 16,
    backgroundColor: theme.colors.card, 
    borderBottomWidth: 1, 
    borderBottomColor: theme.colors.borderLight 
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backBtnText: { fontSize: 24, color: theme.colors.textPrimary },
  headerTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary },
  headerSpacer: { width: 40 },
  content: { padding: 24 },
  
  heroContainer: { alignItems: 'center', marginBottom: 32, marginTop: 16 },
  heroImage: { width: 100, height: 100, backgroundColor: theme.colors.blue[50], borderRadius: 50, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  heroTitle: { fontSize: 24, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 8 },
  heroSubtitle: { fontSize: 14, color: theme.colors.textSecondary, textAlign: 'center', lineHeight: 20, paddingHorizontal: 20 },
  
  inputContainer: { flexDirection: 'row', gap: 12, marginBottom: 16, alignItems: 'flex-start' },
  addBtn: { width: 80, height: 50, marginTop: 0 },
  
  chipsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 32 },
  chip: { backgroundColor: theme.colors.blue[50], paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderWidth: 1, borderColor: theme.colors.blue[200] },
  chipText: { color: theme.colors.blue[700], fontWeight: '600' },

  chatArea: { flex: 1, padding: 20 },
  aiMessageRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  aiAvatar: { width: 40, height: 40, backgroundColor: theme.colors.blue[50], borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  aiBubble: { backgroundColor: theme.colors.card, padding: 16, borderRadius: 16, borderTopLeftRadius: 4, flex: 1, borderWidth: 1, borderColor: theme.colors.borderLight },
  aiText: { fontSize: 15, color: theme.colors.textPrimary, lineHeight: 22 },
  userMessageRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 16 },
  userBubble: { backgroundColor: theme.colors.primary, padding: 16, borderRadius: 16, borderTopRightRadius: 4, maxWidth: '80%' },
  userText: { fontSize: 15, color: theme.colors.white },
  chatOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  optionBtn: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  optionText: { color: theme.colors.primary, fontWeight: '600' },
  chatFooter: { padding: 20, backgroundColor: theme.colors.card, borderTopWidth: 1, borderTopColor: theme.colors.borderLight },

  summaryCard: { padding: 24, marginBottom: 24 },
  summaryLabel: { fontSize: 14, color: theme.colors.textSecondary, fontWeight: '600' },
  summaryRisk: { fontSize: 28, fontWeight: '800', marginVertical: 8 },
  summaryDesc: { fontSize: 15, color: theme.colors.textPrimary, lineHeight: 22 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 16 },
  specialistCard: { padding: 16, marginBottom: 32 },
  specialistRow: { flexDirection: 'row', alignItems: 'center' },
  specialistIcon: { width: 48, height: 48, backgroundColor: theme.colors.green[50], borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  specialistName: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary },
  specialistDesc: { fontSize: 14, color: theme.colors.textSecondary },
  actionsContainer: { marginBottom: 40 }
});
