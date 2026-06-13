import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { api } from '../services/api';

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
      <View style={styles.container}>
        <View style={styles.appBar}>
          <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
          <Text style={styles.appBarTitle}>Ayurveda</Text>
          <View style={{ width: 60 }} />
        </View>
        <ActivityIndicator size="large" color="#20B2AA" style={{ marginTop: 80 }} />
      </View>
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
      <View style={styles.container}>
        <View style={styles.appBar}>
          <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
          <Text style={styles.appBarTitle}>Your Dosha</Text>
          <View style={{ width: 60 }} />
        </View>
        <ScrollView style={styles.content}>
          <View style={styles.resultCard}>
            <Text style={styles.resultSubtitle}>Dominant Dosha</Text>
            <Text style={styles.resultTitle}>{doshaName}</Text>
            <Text style={styles.resultDesc}>
              {doshaName === 'PITTA' && 'You are driven, fiery, and have a strong metabolism. Focus on cooling foods and avoiding excessive heat or spice.'}
              {doshaName === 'VATA' && 'You are creative, energetic, and quick-thinking. Focus on grounding, warming foods and maintaining a steady routine.'}
              {doshaName === 'KAPHA' && 'You are calm, strong, and nurturing. Focus on light, stimulating foods and regular exercise to stay energized.'}
            </Text>
          </View>

          {recs.diet && (
            <>
              <Text style={styles.sectionTitle}>Diet Recommendations</Text>
              <View style={styles.recGrid}>
                {recs.diet.map((item: string, i: number) => (
                  <View key={i} style={styles.recCard}>
                    <Text style={styles.recIcon}>🥗</Text>
                    <Text style={styles.recLabel}>{item}</Text>
                  </View>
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

          <TouchableOpacity
            style={styles.retakeBtn}
            onPress={() => {
              setStep(0);
              setAnswers({ vata: 0, pitta: 0, kapha: 0 });
              setProfile(null);
            }}
          >
            <Text style={styles.retakeBtnText}>Retake Assessment</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Book Ayurveda Expert</Text>
          </TouchableOpacity>
          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    );
  }

  // Assessment questions UI
  return (
    <View style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
        <Text style={styles.appBarTitle}>Dosha Assessment</Text>
        <View style={{ width: 60 }} />
      </View>
      <View style={styles.content}>
        <Text style={styles.progressText}>Question {step + 1} of {questions.length}</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${((step + 1) / questions.length) * 100}%` }]} />
        </View>

        {submitting ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#20B2AA" />
            <Text style={{ marginTop: 16, color: '#64748B', fontWeight: '600' }}>Analyzing your dosha...</Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, paddingTop: 60, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  backBtn: { fontSize: 16, color: '#3B82F6', fontWeight: '600' },
  appBarTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  content: { padding: 24, flex: 1 },

  progressText: { color: '#64748B', fontWeight: '700', marginBottom: 8 },
  progressBar: { height: 8, backgroundColor: '#E2E8F0', borderRadius: 4, marginBottom: 40 },
  progressFill: { height: '100%', backgroundColor: '#20B2AA', borderRadius: 4 },

  questionContainer: { flex: 1 },
  questionTitle: { fontSize: 24, fontWeight: '800', color: '#0F172A', marginBottom: 32 },
  optionBtn: { backgroundColor: '#FFF', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#CBD5E1', marginBottom: 16 },
  optionText: { fontSize: 16, color: '#334155', fontWeight: '600' },

  // Results
  resultCard: { backgroundColor: '#FEF3C7', padding: 32, borderRadius: 24, alignItems: 'center', marginBottom: 32 },
  resultSubtitle: { color: '#B45309', fontSize: 14, fontWeight: '700', textTransform: 'uppercase', marginBottom: 8 },
  resultTitle: { fontSize: 40, fontWeight: '800', color: '#92400E', marginBottom: 16 },
  resultDesc: { fontSize: 15, color: '#78350F', textAlign: 'center', lineHeight: 24 },

  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 16, marginTop: 8 },
  recGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16, marginBottom: 24 },
  recCard: { width: '47%', backgroundColor: '#FFF', padding: 20, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' },
  recIcon: { fontSize: 32, marginBottom: 12 },
  recLabel: { fontSize: 13, fontWeight: '700', color: '#475569', textAlign: 'center' },

  tipRow: { flexDirection: 'row', paddingLeft: 8, marginBottom: 8 },
  tipDot: { fontSize: 18, color: '#20B2AA', fontWeight: '800', marginRight: 8, lineHeight: 22 },
  tipText: { fontSize: 14, color: '#475569', flex: 1, lineHeight: 22 },

  herbRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  herbChip: { backgroundColor: '#F0FDF4', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#BBF7D0' },
  herbChipText: { color: '#16A34A', fontWeight: '700', fontSize: 14 },

  adviceBox: { backgroundColor: '#EFF6FF', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#BFDBFE', marginBottom: 24 },
  adviceText: { color: '#1E40AF', fontSize: 14, lineHeight: 22 },

  retakeBtn: { padding: 16, borderRadius: 16, backgroundColor: '#FFF', alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  retakeBtnText: { color: '#64748B', fontWeight: '700', fontSize: 15 },

  primaryBtn: { padding: 18, borderRadius: 16, backgroundColor: '#20B2AA', alignItems: 'center' },
  primaryBtnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
});
