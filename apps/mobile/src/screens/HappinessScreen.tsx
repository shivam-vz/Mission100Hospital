import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { theme } from '../theme/colors';
import Card from '../components/Card';
import Button from '../components/Button';

export default function HappinessScreen({ navigation }: any) {
  const [happyScore, setHappyScore] = useState(8);
  const [stressScore, setStressScore] = useState(4);
  const [assessed, setAssessed] = useState(false);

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
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mental Well-being</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {!assessed ? (
          <View>
            <Card style={styles.questionCard}>
              <Text style={styles.questionIcon}>😊</Text>
              <Text style={styles.questionTitle}>How happy do you feel today?</Text>
              <Text style={styles.questionSubtitle}>1 = Not at all, 10 = Extremely happy</Text>
              <NumberSelector value={happyScore} setValue={setHappyScore} />
            </Card>

            <Card style={styles.questionCard}>
              <Text style={styles.questionIcon}>😫</Text>
              <Text style={styles.questionTitle}>How stressed are you?</Text>
              <Text style={styles.questionSubtitle}>1 = Relaxed, 10 = Very stressed</Text>
              <NumberSelector value={stressScore} setValue={setStressScore} />
            </Card>

            <Button 
              title="Get Results" 
              onPress={() => setAssessed(true)} 
              style={{ marginTop: 16 }}
            />
          </View>
        ) : (
          <View>
            <Card style={styles.resultCard}>
              <Text style={styles.resultLabel}>Happiness Index</Text>
              <Text style={styles.resultScore}>{(happyScore * 10) - (stressScore * 5)}<Text style={{fontSize: 20, color: theme.colors.slate[400]}}>/100</Text></Text>
              <Text style={styles.resultStatus}>Good</Text>
              
              <View style={styles.insightBox}>
                <Text style={styles.insightText}>You're doing great! Keep up the positive habits. Consider a 5-minute meditation to lower your slight stress levels.</Text>
              </View>
            </Card>

            <Text style={styles.sectionTitle}>Recommendations</Text>
            <Card style={styles.recommendationCard}>
              <View style={styles.recIconBox}><Text style={{fontSize: 24}}>🧘‍♀️</Text></View>
              <View style={styles.recInfo}>
                <Text style={styles.recTitle}>Guided Meditation</Text>
                <Text style={styles.recSubtitle}>10 mins • Reduces anxiety</Text>
              </View>
            </Card>
            <Card style={styles.recommendationCard}>
              <View style={styles.recIconBox}><Text style={{fontSize: 24}}>🎶</Text></View>
              <View style={styles.recInfo}>
                <Text style={styles.recTitle}>Focus Music</Text>
                <Text style={styles.recSubtitle}>Binaural beats for calm</Text>
              </View>
            </Card>

            <Button 
              title="Retake Assessment" 
              onPress={() => setAssessed(false)} 
              style={{ marginTop: 16 }}
            />
          </View>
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

  questionCard: { alignItems: 'center', padding: 24, marginBottom: 24 },
  questionIcon: { fontSize: 40, marginBottom: 16 },
  questionTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 8, textAlign: 'center' },
  questionSubtitle: { fontSize: 14, color: theme.colors.textSecondary, marginBottom: 24, textAlign: 'center' },
  
  numberRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  numCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: theme.colors.slate[100], alignItems: 'center', justifyContent: 'center' },
  numCircleActive: { backgroundColor: theme.colors.primary },
  numText: { fontSize: 16, color: theme.colors.textSecondary, fontWeight: '600' },
  numTextActive: { color: theme.colors.white, fontWeight: '800' },

  resultCard: { backgroundColor: theme.colors.slate[800], padding: 32, alignItems: 'center', marginBottom: 32, borderWidth: 0 },
  resultLabel: { color: theme.colors.slate[300], fontSize: 16, fontWeight: '600', marginBottom: 8 },
  resultScore: { color: theme.colors.white, fontSize: 48, fontWeight: '800', marginBottom: 8 },
  resultStatus: { backgroundColor: theme.colors.green[500], color: theme.colors.white, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 12, fontWeight: '800', marginBottom: 24, overflow: 'hidden' },
  insightBox: { backgroundColor: 'rgba(255,255,255,0.1)', padding: 16, borderRadius: 16 },
  insightText: { color: theme.colors.slate[100], fontSize: 14, lineHeight: 22, textAlign: 'center' },

  sectionTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 16 },
  recommendationCard: { flexDirection: 'row', padding: 16, marginBottom: 12, alignItems: 'center' },
  recIconBox: { width: 50, height: 50, backgroundColor: theme.colors.blue[50], borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  recInfo: { flex: 1 },
  recTitle: { fontSize: 16, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 4 },
  recSubtitle: { fontSize: 14, color: theme.colors.textSecondary },
});
