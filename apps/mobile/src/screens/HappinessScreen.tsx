import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ImageBackground } from 'react-native';

export default function HappinessScreen({ navigation }: any) {
  const [happyScore, setHappyScore] = useState(8);
  const [stressScore, setStressScore] = useState(4);
  const [assessed, setAssessed] = useState(false);

  // Note: Using a simplified UI for sliders since standard React Native doesn't have a built-in Slider without third-party libraries.
  // In a real app, you'd use @react-native-community/slider. We mock it here with buttons for the MVP.
  
  const NumberSelector = ({ value, setValue, max = 10 }: any) => (
    <View style={styles.numberRow}>
      {Array.from({length: max}, (_, i) => i + 1).map(num => (
        <TouchableOpacity 
          key={num} 
          style={[styles.numCircle, value === num && styles.numCircleActive]}
          onPress={() => setValue(num)}
        >
          <Text style={[styles.numText, value === num && styles.numTextActive]}>{num}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Mental Well-being</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content}>
        {!assessed ? (
          <View>
            <View style={styles.questionCard}>
              <Text style={styles.questionIcon}>😊</Text>
              <Text style={styles.questionTitle}>How happy do you feel today?</Text>
              <Text style={styles.questionSubtitle}>1 = Not at all, 10 = Extremely happy</Text>
              <NumberSelector value={happyScore} setValue={setHappyScore} />
            </View>

            <View style={styles.questionCard}>
              <Text style={styles.questionIcon}>😫</Text>
              <Text style={styles.questionTitle}>How stressed are you?</Text>
              <Text style={styles.questionSubtitle}>1 = Relaxed, 10 = Very stressed</Text>
              <NumberSelector value={stressScore} setValue={setStressScore} />
            </View>

            <TouchableOpacity style={styles.primaryBtn} onPress={() => setAssessed(true)}>
              <Text style={styles.primaryBtnText}>Get Results</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>Happiness Index</Text>
              <Text style={styles.resultScore}>{(happyScore * 10) - (stressScore * 5)}<Text style={{fontSize: 20, color: '#94A3B8'}}>/100</Text></Text>
              <Text style={styles.resultStatus}>Good</Text>
              
              <View style={styles.insightBox}>
                <Text style={styles.insightText}>You're doing great! Keep up the positive habits. Consider a 5-minute meditation to lower your slight stress levels.</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Recommendations</Text>
            <View style={styles.recommendationCard}>
              <View style={styles.recIconBox}><Text style={{fontSize: 24}}>🧘‍♀️</Text></View>
              <View style={styles.recInfo}>
                <Text style={styles.recTitle}>Guided Meditation</Text>
                <Text style={styles.recSubtitle}>10 mins • Reduces anxiety</Text>
              </View>
            </View>
            <View style={styles.recommendationCard}>
              <View style={styles.recIconBox}><Text style={{fontSize: 24}}>🎶</Text></View>
              <View style={styles.recInfo}>
                <Text style={styles.recTitle}>Focus Music</Text>
                <Text style={styles.recSubtitle}>Binaural beats for calm</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.primaryBtn} onPress={() => setAssessed(false)}>
              <Text style={styles.primaryBtnText}>Retake Assessment</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, paddingTop: 60, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  backBtn: { fontSize: 16, color: '#3B82F6', fontWeight: '600' },
  appBarTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  content: { padding: 24 },

  questionCard: { backgroundColor: '#FFF', padding: 24, borderRadius: 24, marginBottom: 24, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center' },
  questionIcon: { fontSize: 40, marginBottom: 16 },
  questionTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 8, textAlign: 'center' },
  questionSubtitle: { fontSize: 14, color: '#64748B', marginBottom: 24, textAlign: 'center' },
  
  numberRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  numCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  numCircleActive: { backgroundColor: '#20B2AA' },
  numText: { fontSize: 16, color: '#475569', fontWeight: '600' },
  numTextActive: { color: '#FFF', fontWeight: '800' },

  primaryBtn: { padding: 18, borderRadius: 16, backgroundColor: '#20B2AA', alignItems: 'center', marginTop: 16 },
  primaryBtnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },

  resultCard: { backgroundColor: '#1E293B', padding: 32, borderRadius: 24, alignItems: 'center', marginBottom: 32 },
  resultLabel: { color: '#94A3B8', fontSize: 16, fontWeight: '600', marginBottom: 8 },
  resultScore: { color: '#FFF', fontSize: 48, fontWeight: '800', marginBottom: 8 },
  resultStatus: { backgroundColor: '#10B981', color: '#FFF', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 12, fontWeight: '800', marginBottom: 24 },
  insightBox: { backgroundColor: 'rgba(255,255,255,0.1)', padding: 16, borderRadius: 16 },
  insightText: { color: '#E2E8F0', fontSize: 14, lineHeight: 22, textAlign: 'center' },

  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 16 },
  recommendationCard: { flexDirection: 'row', backgroundColor: '#FFF', padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center' },
  recIconBox: { width: 50, height: 50, backgroundColor: '#F0FDF4', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  recInfo: { flex: 1 },
  recTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A', marginBottom: 4 },
  recSubtitle: { fontSize: 14, color: '#64748B' },
});
