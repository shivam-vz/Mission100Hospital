import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, SafeAreaView, Platform } from 'react-native';
import { api } from '../services/api';
import { theme } from '../theme/colors';
import Card from '../components/Card';
import Button from '../components/Button';

const questions = [
  {
    title: "Body Frame",
    options: [
      { label: "Thin, hard to gain weight (Vata)", dosha: 'vata' },
      { label: "Medium, muscular (Pitta)", dosha: 'pitta' },
      { label: "Broad, easily gain weight (Kapha)", dosha: 'kapha' },
    ]
  },
  {
    title: "Digestion",
    options: [
      { label: "Irregular, prone to gas (Vata)", dosha: 'vata' },
      { label: "Quick, strong hunger (Pitta)", dosha: 'pitta' },
      { label: "Slow, heavy feeling (Kapha)", dosha: 'kapha' },
    ]
  },
  {
    title: "Sleep Pattern",
    options: [
      { label: "Light, easily interrupted (Vata)", dosha: 'vata' },
      { label: "Sound but short (Pitta)", dosha: 'pitta' },
      { label: "Deep, hard to wake up (Kapha)", dosha: 'kapha' },
    ]
  },
  {
    title: "Skin Type",
    options: [
      { label: "Dry, rough, cool (Vata)", dosha: 'vata' },
      { label: "Sensitive, warm, prone to redness (Pitta)", dosha: 'pitta' },
      { label: "Oily, smooth, cool (Kapha)", dosha: 'kapha' },
    ]
  },
  {
    title: "Weather Preference",
    options: [
      { label: "Dislike cold, love warmth (Vata)", dosha: 'vata' },
      { label: "Dislike heat, prefer cool (Pitta)", dosha: 'pitta' },
      { label: "Dislike dampness, tolerate most (Kapha)", dosha: 'kapha' },
    ]
  },
];

export default function AyurvedaScreen({ navigation }: any) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({ vata: 0, pitta: 0, kapha: 0 });
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/wellness/ayurveda');
      if (res.data.success && res.data.data?.primaryDosha) {
        setProfile(res.data.data);
        // Already completed — skip to results
        if (res.data.data.doshaScores) {
          setStep(questions.length);
        }
      }
    } catch (e) {
      console.log('No existing Ayurveda profile', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = async (dosha: string) => {
    const updated = { ...answers, [dosha]: (answers[dosha] || 0) + 1 };
    setAnswers(updated);

    if (step + 1 >= questions.length) {
      // Submit to API
      setSubmitting(true);
      try {
        const total = updated.vata + updated.pitta + updated.kapha;
        const doshaScores = {
          vata: Math.round((updated.vata / total) * 100),
          pitta: Math.round((updated.pitta / total) * 100),
          kapha: Math.round((updated.kapha / total) * 100),
        };

        const maxDosha = Object.entries(doshaScores).sort((a, b) => b[1] - a[1])[0];
        const primaryDosha = maxDosha[0].toUpperCase();

        const res = await api.post('/wellness/ayurveda', {
          primaryDosha,
          doshaScores,
        });

        if (res.data.success) {
          setProfile(res.data.data);
        }
      } catch (e) {
        console.log('Failed to submit Ayurveda assessment', e);
      } finally {
        setSubmitting(false);
      }
    }

    setStep(step + 1);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Ayurveda</Text>
          <View style={styles.headerSpacer} />
        </View>
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 80 }} />
      </SafeAreaView>
    );
  }

  // Show results if profile exists or assessment complete
  const showResults = step >= questions.length || (profile?.primaryDosha);
  const resultData = profile || {
    primaryDosha: Object.entries(answers).sort((a, b) => b[1] - a[1])[0]?.[0]?.toUpperCase() || 'PITTA',
    doshaScores: answers,
    recommendations: {
      diet: ['Favor cool, refreshing foods', 'Include sweet, bitter, and astringent tastes', 'Reduce spicy, sour, and salty foods', 'Eat fresh fruits and vegetables'],
      lifestyle: ['Practice cooling pranayama (Sheetali)', 'Avoid excessive heat and sun exposure', 'Maintain a regular daily routine', 'Take breaks during intense work'],
      herbs: ['Amla', 'Shatavari', 'Brahmi', 'Neem'],
      yogaPractices: ['Moon Salutation', 'Forward bends', 'Seated twists', 'Savasana'],
      exerciseTypes: ['Swimming', 'Walking', 'Gentle yoga', 'Cycling'],
      seasonalAdvice: 'During summer, avoid peak sun hours and stay hydrated with coconut water.',
    },
  };

  if (showResults) {
    const doshaName = resultData.primaryDosha;
    const recs = resultData.recommendations || {};

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Your Dosha</Text>
          <View style={styles.headerSpacer} />
        </View>
        <ScrollView style={styles.content}>
          <Card style={styles.resultCard}>
            <Text style={styles.resultSubtitle}>Dominant Dosha</Text>
            <Text style={styles.resultTitle}>{doshaName}</Text>
            <Text style={styles.resultDesc}>
              {doshaName === 'PITTA' && 'You are driven, fiery, and have a strong metabolism. Focus on cooling foods and avoiding excessive heat or spice.'}
              {doshaName === 'VATA' && 'You are creative, energetic, and quick-thinking. Focus on grounding, warming foods and maintaining a steady routine.'}
              {doshaName === 'KAPHA' && 'You are calm, strong, and nurturing. Focus on light, stimulating foods and regular exercise to stay energized.'}
            </Text>
          </Card>

          {recs.diet && (
            <>
              <Text style={styles.sectionTitle}>Diet Recommendations</Text>
              <View style={styles.recGrid}>
                {recs.diet.map((item: string, i: number) => (
                  <Card key={i} style={styles.recCard}>
                    <Text style={styles.recIcon}>🥗</Text>
                    <Text style={styles.recLabel}>{item}</Text>
                  </Card>
                ))}
              </View>
            </>
          )}

          {recs.lifestyle && (
            <>
              <Text style={styles.sectionTitle}>Lifestyle Tips</Text>
              {recs.lifestyle.map((item: string, i: number) => (
                <View key={i} style={styles.tipRow}>
                  <Text style={styles.tipDot}>•</Text>
                  <Text style={styles.tipText}>{item}</Text>
                </View>
              ))}
            </>
          )}

          {recs.herbs && (
            <>
              <Text style={styles.sectionTitle}>Recommended Herbs</Text>
              <View style={styles.herbRow}>
                {recs.herbs.map((h: string, i: number) => (
                  <View key={i} style={styles.herbChip}><Text style={styles.herbChipText}>{h}</Text></View>
                ))}
              </View>
            </>
          )}

          {recs.seasonalAdvice && (
            <>
              <Text style={styles.sectionTitle}>Seasonal Advice</Text>
              <View style={styles.adviceBox}>
                <Text style={styles.adviceText}>{recs.seasonalAdvice}</Text>
              </View>
            </>
          )}

          <Button 
            title="Retake Assessment" 
            variant="outline"
            onPress={() => {
              setStep(0);
              setAnswers({ vata: 0, pitta: 0, kapha: 0 });
              setProfile(null);
            }} 
            style={{ marginTop: 16, marginBottom: 12 }}
          />

          <Button 
            title="Book Ayurveda Expert" 
            onPress={() => navigation.navigate('Consult', { screen: 'DoctorsList' })} 
          />
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Assessment questions UI
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Dosha Assessment</Text>
        <View style={styles.headerSpacer} />
      </View>
      <View style={styles.content}>
        <Text style={styles.progressText}>Question {step + 1} of {questions.length}</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${((step + 1) / questions.length) * 100}%` }]} />
        </View>

        {submitting ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={{ marginTop: 16, color: theme.colors.textSecondary, fontWeight: '600' }}>Analyzing your dosha...</Text>
          </View>
        ) : (
          <View style={styles.questionContainer}>
            <Text style={styles.questionTitle}>{questions[step].title}</Text>
            {questions[step].options.map((opt, i) => (
              <TouchableOpacity key={i} style={styles.optionBtn} onPress={() => handleSelect(opt.dosha)}>
                <Text style={styles.optionText}>{opt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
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
  content: { padding: 24, flex: 1 },

  progressText: { color: theme.colors.textSecondary, fontWeight: '700', marginBottom: 8 },
  progressBar: { height: 8, backgroundColor: theme.colors.slate[200], borderRadius: 4, marginBottom: 40 },
  progressFill: { height: '100%', backgroundColor: theme.colors.primary, borderRadius: 4 },

  questionContainer: { flex: 1 },
  questionTitle: { fontSize: 24, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 32 },
  optionBtn: { backgroundColor: theme.colors.card, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: theme.colors.borderLight, marginBottom: 16 },
  optionText: { fontSize: 16, color: theme.colors.textPrimary, fontWeight: '600' },

  // Results
  resultCard: { backgroundColor: theme.colors.yellow[50], padding: 32, borderRadius: 24, alignItems: 'center', marginBottom: 32, borderWidth: 1, borderColor: theme.colors.yellow[100] },
  resultSubtitle: { color: theme.colors.yellow[700], fontSize: 14, fontWeight: '700', textTransform: 'uppercase', marginBottom: 8 },
  resultTitle: { fontSize: 40, fontWeight: '800', color: theme.colors.yellow[800], marginBottom: 16 },
  resultDesc: { fontSize: 15, color: theme.colors.yellow[900], textAlign: 'center', lineHeight: 24 },

  sectionTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 16, marginTop: 8 },
  recGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16, marginBottom: 24 },
  recCard: { width: '47%', padding: 20, alignItems: 'center', borderWidth: 1, borderColor: theme.colors.borderLight },
  recIcon: { fontSize: 32, marginBottom: 12 },
  recLabel: { fontSize: 13, fontWeight: '700', color: theme.colors.textSecondary, textAlign: 'center' },

  tipRow: { flexDirection: 'row', paddingLeft: 8, marginBottom: 8 },
  tipDot: { fontSize: 18, color: theme.colors.primary, fontWeight: '800', marginRight: 8, lineHeight: 22 },
  tipText: { fontSize: 14, color: theme.colors.textSecondary, flex: 1, lineHeight: 22 },

  herbRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  herbChip: { backgroundColor: theme.colors.green[50], paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: theme.colors.green[200] },
  herbChipText: { color: theme.colors.green[600], fontWeight: '700', fontSize: 14 },

  adviceBox: { backgroundColor: theme.colors.blue[50], padding: 16, borderRadius: 16, borderWidth: 1, borderColor: theme.colors.blue[200], marginBottom: 24 },
  adviceText: { color: theme.colors.blue[800], fontSize: 14, lineHeight: 22 },
});
