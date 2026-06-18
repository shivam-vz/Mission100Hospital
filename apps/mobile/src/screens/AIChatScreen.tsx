import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, SafeAreaView, ActivityIndicator, Image } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { api } from '../services/api';

type AppState = 'welcome' | 'options' | 'chat' | 'results';
type ChatType = 'SYMPTOM_CHECKER' | 'PRE_CONSULTATION' | 'WELLNESS_COACH' | 'HEALTH_FAQ';

export default function AIChatScreen({ navigation }: any) {
  const user = useSelector((state: RootState) => state.auth.user);
  const firstName = user?.profile?.firstName || 'There';

  const [appState, setAppState] = useState<AppState>('welcome');
  const [chatType, setChatType] = useState<ChatType>('SYMPTOM_CHECKER');
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [summary, setSummary] = useState<any>(null);
  const [doctorResults, setDoctorResults] = useState<any>(null);
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages, loading, appState]);

  const handleStart = () => setAppState('options');

  const handleOptionSelect = (type: ChatType) => {
    setChatType(type);
    setAppState('chat');
    setMessages([]);
    setConversationId(null);
    setAssessmentId(null);
    setSummary(null);
    setDoctorResults(null);

    const initialMessages: Record<ChatType, string> = {
      SYMPTOM_CHECKER: 'I want to check my symptoms',
      PRE_CONSULTATION: 'I want to start a pre-consultation health check-up',
      WELLNESS_COACH: 'Give me personalized wellness tips',
      HEALTH_FAQ: 'I have a general health question',
    };
    sendMessage(initialMessages[type], type, null);
  };

  const sendMessage = async (text?: string, overrideType?: ChatType, overrideConvId?: string | null) => {
    const messageText = (text || input).trim();
    if (!messageText || loading) return;

    setInput('');
    const userMsg = { id: Date.now().toString(), role: 'user', text: messageText };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const type = overrideType || chatType;
      const payload: any = { message: messageText, type };
      const convId = overrideConvId !== undefined ? overrideConvId : conversationId;
      if (convId) payload.conversationId = convId;

      const res = await api.post('/ai/chat', payload);
      const data = res.data?.data || res.data;

      const aiMsg = { id: (Date.now() + 1).toString(), role: 'ai', text: data?.message?.content || data?.message || 'I understand. Could you tell me more?' };
      setMessages(prev => [...prev, aiMsg]);

      if (data?.conversationId) setConversationId(data.conversationId);
      if (data?.assessmentId) {
        setAssessmentId(data.assessmentId);
        setSummary(data.summary);
        fetchDoctors(data.assessmentId);
      } else if (data?.summary) {
        setSummary(data.summary);
      }
    } catch (err) {
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'ai', text: 'Sorry, I encountered an issue. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async (assmId: string) => {
    setLoadingDoctors(true);
    try {
      const res = await api.get(`/ai/suggest-doctors/${assmId}`);
      if (res.data?.data) {
        setDoctorResults(res.data.data);
        setAppState('results');
      }
    } catch (err) {
      console.log('Failed to fetch doctors', err);
    } finally {
      setLoadingDoctors(false);
    }
  };

  const handleReset = () => {
    setAppState('welcome');
    setMessages([]);
    setInput('');
    setConversationId(null);
    setAssessmentId(null);
    setSummary(null);
    setDoctorResults(null);
  };

  const severityColor = (level: string) => {
    switch (level) {
      case 'CRITICAL': case 'EMERGENCY': return { bg: '#FEF2F2', text: '#DC2626', border: '#FECACA' };
      case 'HIGH': return { bg: '#FFF7ED', text: '#EA580C', border: '#FED7AA' };
      case 'MODERATE': return { bg: '#FEFCE8', text: '#CA8A04', border: '#FDE68A' };
      default: return { bg: '#F0FDF4', text: '#16A34A', border: '#BBF7D0' };
    }
  };

  const AIAvatar = () => (
    <View style={styles.aiAvatarBox}>
      <Text style={{ fontSize: 16 }}>🤖</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <Text style={{ color: '#E02424', fontSize: 18 }}>🏥</Text>
            <Text style={styles.logoText}>MISSION100</Text>
          </View>
          <View style={styles.titleRow}>
            <View style={styles.headerAvatar}><Text style={{ fontSize: 24 }}>🤖</Text></View>
            <View>
              <Text style={styles.headerTitle}>AI HEALTH ASSISTANT</Text>
              <Text style={styles.headerSubtitle}>Powered by Mission100 AI</Text>
            </View>
          </View>
        </View>

        <ScrollView style={styles.scrollArea} contentContainerStyle={styles.scrollContent} ref={scrollViewRef}>
          {/* WELCOME STATE */}
          {appState === 'welcome' && (
            <View>
              <View style={styles.aiMessageRow}>
                <AIAvatar />
                <View style={styles.aiMessageBubble}>
                  <Text style={styles.messageText}>Hello {firstName}, I'm your AI Health Assistant. I'm here to help you understand your symptoms, guide you through a pre-consultation assessment, suggest the right doctors, and offer wellness advice.</Text>
                  <Text style={[styles.messageText, { marginTop: 10 }]}>Tap START to begin your health journey.</Text>
                </View>
              </View>

              <View style={styles.startBanner}>
                <View style={styles.startBannerIcon}><Text style={{ fontSize: 28, color: '#FFF' }}>⚡</Text></View>
                <Text style={styles.startBannerTitle}>Ready to check your health?</Text>
                <Text style={styles.startBannerSubtitle}>AI-powered assessment in minutes</Text>
                <TouchableOpacity style={styles.startBtn} onPress={handleStart}>
                  <Text style={styles.startBtnText}>START</Text>
                </TouchableOpacity>
              </View>

              <View style={{ marginTop: 16 }}>
                {[
                  { icon: '🔍', title: 'Symptom Checker', desc: 'AI-powered analysis of your symptoms' },
                  { icon: '🩺', title: 'Pre-Consultation', desc: 'Complete assessment before seeing a doctor' },
                  { icon: '👨‍⚕️', title: 'Doctor Matching', desc: 'Get matched with the right specialist' },
                  { icon: '💪', title: 'Wellness Tips', desc: 'Personalized health recommendations' },
                ].map((item, i) => (
                  <View key={i} style={styles.featureCard}>
                    <Text style={{ fontSize: 24, width: 40, textAlign: 'center' }}>{item.icon}</Text>
                    <View>
                      <Text style={styles.featureTitle}>{item.title}</Text>
                      <Text style={styles.featureDesc}>{item.desc}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* OPTIONS STATE */}
          {appState === 'options' && (
            <View>
              <View style={styles.aiMessageRow}>
                <AIAvatar />
                <View style={styles.aiMessageBubble}>
                  <Text style={styles.messageText}>Great! Choose how you'd like me to help you today:</Text>
                </View>
              </View>
              
              <View style={styles.optionsGrid}>
                {[
                  { type: 'SYMPTOM_CHECKER', title: 'Check Symptoms', desc: 'AI analysis of your symptoms', icon: '🩺', bg: '#EFF6FF', border: '#BFDBFE', color: '#3B82F6' },
                  { type: 'PRE_CONSULTATION', title: 'Pre-Consultation', desc: 'Complete health check-up', icon: '📋', bg: '#F0FDF4', border: '#BBF7D0', color: '#16A34A' },
                  { type: 'HEALTH_FAQ', title: 'Find a Doctor', desc: 'Get matched with specialist', icon: '👨‍⚕️', bg: '#F5F3FF', border: '#DDD6FE', color: '#8B5CF6' },
                  { type: 'WELLNESS_COACH', title: 'Wellness Tips', desc: 'Diet, exercise & lifestyle', icon: '💪', bg: '#FFF7ED', border: '#FED7AA', color: '#EA580C' },
                ].map((opt: any, i) => (
                  <TouchableOpacity key={i} style={[styles.optionCard, { backgroundColor: opt.bg, borderColor: opt.border }]} onPress={() => handleOptionSelect(opt.type)}>
                    <Text style={{ fontSize: 28, color: opt.color, marginBottom: 8 }}>{opt.icon}</Text>
                    <Text style={styles.optionTitle}>{opt.title}</Text>
                    <Text style={styles.optionDesc}>{opt.desc}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity style={styles.backBtn} onPress={handleReset}>
                <Text style={styles.backBtnText}>← Back</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* CHAT STATE */}
          {appState === 'chat' && (
            <View>
              <View style={styles.chatHeader}>
                <View style={styles.chatBadge}>
                  <Text style={styles.chatBadgeText}>
                    {chatType === 'SYMPTOM_CHECKER' && 'Symptom Checker'}
                    {chatType === 'PRE_CONSULTATION' && 'Pre-Consultation'}
                    {chatType === 'WELLNESS_COACH' && 'Wellness Coach'}
                    {chatType === 'HEALTH_FAQ' && 'Health FAQ'}
                  </Text>
                </View>
                <TouchableOpacity onPress={handleReset}><Text style={styles.newBtnText}>✕ New</Text></TouchableOpacity>
              </View>

              {messages.map(msg => (
                msg.role === 'ai' ? (
                  <View key={msg.id} style={styles.aiMessageRow}>
                    <AIAvatar />
                    <View style={styles.aiMessageBubble}>
                      <Text style={styles.messageText}>{msg.text}</Text>
                    </View>
                  </View>
                ) : (
                  <View key={msg.id} style={styles.userMessageRow}>
                    <View style={styles.userMessageBubble}>
                      <Text style={styles.messageText}>{msg.text}</Text>
                    </View>
                  </View>
                )
              ))}

              {loading && (
                <View style={[styles.aiMessageRow, { alignItems: 'center' }]}>
                  <AIAvatar />
                  <Text style={{ fontSize: 12, color: '#6B7280', fontWeight: '600' }}>AI is thinking...</Text>
                </View>
              )}

              {summary && !doctorResults && (
                <View style={styles.summaryCard}>
                  <Text style={styles.summaryTitle}>ASSESSMENT COMPLETE</Text>
                  <Text style={styles.summaryText}>{summary.aiAssessment?.recommendation || 'Assessment complete.'}</Text>
                  {assessmentId && (
                    <TouchableOpacity style={styles.viewDocsBtn} onPress={() => fetchDoctors(assessmentId)}>
                      {loadingDoctors ? <ActivityIndicator color="#FFF" /> : <Text style={styles.viewDocsBtnText}>View Suggested Doctors</Text>}
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          )}

          {/* RESULTS STATE */}
          {appState === 'results' && doctorResults && (
            <View>
              <View style={[styles.severityBanner, { backgroundColor: severityColor(doctorResults.severityLevel).bg, borderColor: severityColor(doctorResults.severityLevel).border }]}>
                 <View style={styles.severityIconWrap}>
                   <Text style={{ fontSize: 18, color: severityColor(doctorResults.severityLevel).text }}>⚠️</Text>
                 </View>
                 <View style={{ flex: 1 }}>
                   <Text style={[styles.severityLevelText, { color: severityColor(doctorResults.severityLevel).text }]}>{doctorResults.severityLevel} SEVERITY</Text>
                   <Text style={styles.severityUrgencyText}>{doctorResults.urgencyLabel}</Text>
                 </View>
              </View>

              <View style={styles.specsWrap}>
                {doctorResults.suggestedSpecializations?.map((spec: string, i: number) => (
                  <View key={i} style={styles.specBadge}><Text style={styles.specBadgeText}>{spec}</Text></View>
                ))}
              </View>

              {doctorResults.doctors?.map((doc: any) => (
                <View key={doc._id} style={styles.doctorCard}>
                  <View style={styles.docAvatar}>
                    <Text style={styles.docInitials}>{doc.userId?.profile?.firstName?.[0] || 'D'}</Text>
                  </View>
                  <View style={styles.docInfo}>
                    <Text style={styles.docName}>Dr. {doc.userId?.profile?.firstName} {doc.userId?.profile?.lastName}</Text>
                    <Text style={styles.docSpec}>{doc.specialization}</Text>
                    <View style={styles.docStats}>
                      <Text style={styles.docStatText}>⭐ {doc.rating?.toFixed(1) || 'N/A'}</Text>
                      <Text style={styles.docStatText}>{doc.experience} yrs exp</Text>
                      <Text style={styles.docFee}>₹{doc.consultationFee}</Text>
                    </View>
                  </View>
                  <TouchableOpacity style={styles.bookBtn} onPress={() => navigation.navigate('Consult', { screen: 'DoctorsList' })}>
                    <Text style={styles.bookBtnText}>Book</Text>
                  </TouchableOpacity>
                </View>
              ))}

              <View style={styles.resultActions}>
                <TouchableOpacity style={styles.viewAllDocsBtn} onPress={() => navigation.navigate('Consult', { screen: 'DoctorsList' })}>
                  <Text style={styles.viewAllDocsText}>View All Doctors</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
                  <Text style={styles.resetBtnText}>Start Over</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>

        {appState === 'chat' && (
          <View style={styles.inputArea}>
            <TextInput
              style={styles.input}
              placeholder="Type your message..."
              placeholderTextColor="#9CA3AF"
              value={input}
              onChangeText={setInput}
              onSubmitEditing={() => sendMessage()}
            />
            <TouchableOpacity style={[styles.sendBtn, !input.trim() && { backgroundColor: '#D1D5DB' }]} onPress={() => sendMessage()}>
              <Text style={{ color: '#FFF', fontSize: 18, fontWeight: '800' }}>↑</Text>
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 10 : 30, paddingBottom: 16, backgroundColor: '#F9FAFB' },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 20 },
  logoText: { fontSize: 16, fontWeight: '900', letterSpacing: -0.5, color: '#111827' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  headerAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#BBF7D0', borderWidth: 2, borderColor: '#86EFAC', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '900', color: '#111827', marginBottom: 2 },
  headerSubtitle: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  
  scrollArea: { flex: 1, paddingHorizontal: 20 },
  scrollContent: { paddingBottom: 40 },
  
  aiMessageRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  aiAvatarBox: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#BBF7D0', borderWidth: 1, borderColor: '#86EFAC', alignItems: 'center', justifyContent: 'center' },
  aiMessageBubble: { backgroundColor: '#EFF6FF', padding: 14, borderTopRightRadius: 20, borderBottomRightRadius: 20, borderBottomLeftRadius: 20, borderTopLeftRadius: 2, borderWidth: 1, borderColor: '#DBEAFE', maxWidth: '85%' },
  messageText: { fontSize: 14, color: '#111827', lineHeight: 22, fontWeight: '500' },
  
  userMessageRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 16 },
  userMessageBubble: { backgroundColor: '#F3F4F6', padding: 14, borderTopLeftRadius: 18, borderBottomRightRadius: 18, borderBottomLeftRadius: 18, borderTopRightRadius: 2, maxWidth: '85%' },
  
  startBanner: { backgroundColor: '#2563EB', borderRadius: 20, padding: 24, alignItems: 'center', marginVertical: 16, shadowColor: '#3B82F6', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 24, elevation: 8 },
  startBannerIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  startBannerTitle: { fontSize: 18, fontWeight: '800', color: '#FFF', marginBottom: 4 },
  startBannerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.8)', fontWeight: '500', marginBottom: 16 },
  startBtn: { backgroundColor: '#FFF', paddingVertical: 14, paddingHorizontal: 48, borderRadius: 14 },
  startBtnText: { color: '#2563EB', fontSize: 15, fontWeight: '800', letterSpacing: 0.5 },
  
  featureCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10, borderWidth: 1, borderColor: '#F3F4F6' },
  featureTitle: { fontSize: 13, fontWeight: '700', color: '#111827', marginBottom: 2 },
  featureDesc: { fontSize: 11, color: '#6B7280', fontWeight: '500' },
  
  optionsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 12 },
  optionCard: { width: '48%', borderRadius: 18, padding: 16, alignItems: 'center', borderWidth: 2, marginBottom: 12 },
  optionTitle: { fontSize: 13, fontWeight: '800', color: '#111827', marginBottom: 4, textAlign: 'center' },
  optionDesc: { fontSize: 10, color: '#6B7280', fontWeight: '500', textAlign: 'center', lineHeight: 14 },
  
  backBtn: { alignSelf: 'center', marginTop: 16, padding: 8 },
  backBtnText: { color: '#6B7280', fontSize: 13, fontWeight: '600' },
  
  chatHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 16 },
  chatBadge: { backgroundColor: '#EFF6FF', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 16, borderWidth: 1, borderColor: '#DBEAFE' },
  chatBadgeText: { fontSize: 11, fontWeight: '700', color: '#2563EB' },
  newBtnText: { color: '#9CA3AF', fontSize: 11, fontWeight: '600' },
  
  summaryCard: { backgroundColor: '#F0FDF4', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#BBF7D0', marginTop: 16 },
  summaryTitle: { fontSize: 11, fontWeight: '800', color: '#16A34A', marginBottom: 8 },
  summaryText: { fontSize: 13, color: '#111827', fontWeight: '600', lineHeight: 20, marginBottom: 12 },
  viewDocsBtn: { backgroundColor: '#16A34A', borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  viewDocsBtnText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  
  severityBanner: { borderRadius: 16, padding: 16, borderWidth: 2, flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  severityIconWrap: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center' },
  severityLevelText: { fontSize: 11, fontWeight: '800', marginBottom: 2 },
  severityUrgencyText: { fontSize: 13, fontWeight: '600', color: '#111827' },
  
  specsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  specBadge: { backgroundColor: '#EFF6FF', borderRadius: 20, paddingVertical: 4, paddingHorizontal: 12, borderWidth: 1, borderColor: '#DBEAFE' },
  specBadgeText: { fontSize: 11, fontWeight: '700', color: '#2563EB' },
  
  doctorCard: { backgroundColor: '#FFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', flexDirection: 'row', gap: 12, marginBottom: 12 },
  docAvatar: { width: 50, height: 50, borderRadius: 16, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  docInitials: { fontSize: 20, fontWeight: '800', color: '#2563EB' },
  docInfo: { flex: 1 },
  docName: { fontSize: 14, fontWeight: '800', color: '#111827', marginBottom: 2 },
  docSpec: { fontSize: 12, fontWeight: '600', color: '#2563EB', marginBottom: 4 },
  docStats: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  docStatText: { fontSize: 11, color: '#6B7280', fontWeight: '500' },
  docFee: { fontSize: 11, color: '#16A34A', fontWeight: '700' },
  bookBtn: { backgroundColor: '#3B82F6', borderRadius: 12, paddingVertical: 8, paddingHorizontal: 16, alignSelf: 'center' },
  bookBtnText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  
  resultActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  viewAllDocsBtn: { flex: 1, backgroundColor: '#FFF', borderWidth: 2, borderColor: '#DBEAFE', borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  viewAllDocsText: { color: '#2563EB', fontSize: 13, fontWeight: '700' },
  resetBtn: { flex: 1, backgroundColor: '#F3F4F6', borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  resetBtnText: { color: '#4B5563', fontSize: 13, fontWeight: '700' },
  
  inputArea: { flexDirection: 'row', padding: 16, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#E5E7EB', alignItems: 'center' },
  input: { flex: 1, backgroundColor: '#F3F4F6', height: 46, borderRadius: 23, paddingHorizontal: 16, fontSize: 15, color: '#111827', marginRight: 12 },
  sendBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center' }
});
