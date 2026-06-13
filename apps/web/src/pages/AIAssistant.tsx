import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
}

interface DoctorSuggestion {
  _id: string;
  specialization: string;
  department: string;
  experience: number;
  qualification: string;
  rating: number;
  consultationFee: number;
  bio?: string;
  userId?: {
    profile?: {
      firstName?: string;
      lastName?: string;
    };
  };
}

interface DoctorResult {
  doctors: DoctorSuggestion[];
  severityLevel: string;
  urgencyLabel: string;
  suggestedSpecializations: string[];
}

type AppState = 'welcome' | 'options' | 'chat' | 'results';

type ChatType = 'SYMPTOM_CHECKER' | 'PRE_CONSULTATION' | 'WELLNESS_COACH' | 'HEALTH_FAQ';

export default function AIAssistant() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const firstName = user?.profile?.firstName || 'There';

  // ─── State ───
  const [appState, setAppState] = useState<AppState>('welcome');
  const [chatType, setChatType] = useState<ChatType>('SYMPTOM_CHECKER');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [summary, setSummary] = useState<any>(null);
  const [doctorResults, setDoctorResults] = useState<DoctorResult | null>(null);
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sendingRef = useRef(false);
  const fetchingRef = useRef(false);

  // Auto-scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, appState]);

  // Focus input when entering chat
  useEffect(() => {
    if (appState === 'chat') {
      inputRef.current?.focus();
    }
  }, [appState]);

  // ─── START button handler ───
  const handleStart = () => {
    setAppState('options');
  };

  // ─── Select an option ───
  const handleOptionSelect = (type: ChatType) => {
    setChatType(type);
    setAppState('chat');
    setMessages([]);
    setConversationId(null);
    setAssessmentId(null);
    setSummary(null);
    setDoctorResults(null);

    // Send the initial message based on the type
    const initialMessages: Record<ChatType, string> = {
      SYMPTOM_CHECKER: 'I want to check my symptoms',
      PRE_CONSULTATION: 'I want to start a pre-consultation health check-up',
      WELLNESS_COACH: 'Give me personalized wellness tips',
      HEALTH_FAQ: 'I have a general health question',
    };

    const initialText = initialMessages[type];
    sendMessage(initialText, type, null);
  };

  // ─── Send message ───
  const sendMessage = async (text?: string, overrideType?: ChatType, overrideConvId?: string | null) => {
    const messageText = (text || input).trim();
    if (!messageText || loading || sendingRef.current) return;

    setInput('');
    sendingRef.current = true;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: messageText,
    };

    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const type = overrideType || chatType;
      const payload: any = {
        message: messageText,
        type,
      };
      const convId = overrideConvId !== undefined ? overrideConvId : conversationId;
      if (convId) payload.conversationId = convId;

      const res = await api.sendAIMessage(payload);

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        text: res.data?.message?.content || res.data?.message || 'I understand. Could you tell me more?',
      };

      setMessages(prev => [...prev, aiMsg]);

      if (res.data?.conversationId) setConversationId(res.data.conversationId);
      if (res.data?.assessmentId) {
        setAssessmentId(res.data.assessmentId);
        setSummary(res.data.summary);
        // Auto-fetch doctors
        fetchDoctors(res.data.assessmentId);
      }
      if (res.data?.summary) {
        setSummary(res.data.summary);
      }
    } catch (err: any) {
      console.error('AI Request Error:', err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        text: 'Sorry, I encountered an issue. Please try again.',
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      sendingRef.current = false;
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  // ─── Fetch doctor suggestions ───
  const fetchDoctors = async (assessmentId: string) => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    setLoadingDoctors(true);
    try {
      const res = await api.getSuggestedDoctors(assessmentId);
      if (res.data) {
        setDoctorResults(res.data);
        setAppState('results');
      }
    } catch (err) {
      console.error('Failed to fetch doctors:', err);
    } finally {
      setLoadingDoctors(false);
    }
  };

  // ─── Handle send from input ───
  const handleSend = (text?: string) => {
    sendMessage(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ─── View all doctors ───
  const handleViewAllDoctors = () => {
    const specs = doctorResults?.suggestedSpecializations?.join(',') || '';
    navigate(`/doctors${specs ? `?specialization=${encodeURIComponent(specs)}` : ''}`);
  };

  // ─── Book a specific doctor ───
  const handleBookDoctor = (doctorId: string) => {
    navigate(`/doctors/${doctorId}`);
  };

  // ─── Reset everything ───
  const handleReset = () => {
    setAppState('welcome');
    setMessages([]);
    setInput('');
    sendingRef.current = true;
    setConversationId(null);
    setAssessmentId(null);
    setSummary(null);
    setDoctorResults(null);
  };

  // ─── Severity badge color ───
  const severityColor = (level: string) => {
    switch (level) {
      case 'CRITICAL':
      case 'EMERGENCY':
        return { bg: '#FEF2F2', text: '#DC2626', border: '#FECACA' };
      case 'HIGH':
        return { bg: '#FFF7ED', text: '#EA580C', border: '#FED7AA' };
      case 'MODERATE':
        return { bg: '#FEFCE8', text: '#CA8A04', border: '#FDE68A' };
      default:
        return { bg: '#F0FDF4', text: '#16A34A', border: '#BBF7D0' };
    }
  };

  // ─── AI Avatar component ───
  const AIAvatar = ({ size = 32 }: { size?: number }) => (
    <div style={{
      width: size, height: size, borderRadius: size / 2, background: '#BBF7D0', flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#16A34A',
      border: '1px solid #86EFAC'
    }}>
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a2 2 0 0 1 2 2c0 1.1-.9 2-2 2s-2-.9-2-2a2 2 0 0 1 2-2zM21 9h-2V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v2H3v6h2v2c0 1.1.9 2 2 2h10a2 2 0 0 0 2-2v-2h2V9zm-5 4h-2v-2h2v2zm-6 0H8v-2h2v2zM9 16h6v2H9v-2z" />
      </svg>
    </div>
  );

  // ─── Page Shell ───
  return (
    <div style={{
      background: '#F9FAFB',
      minHeight: '100%',
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
    }}>
      {/* ════════════════════════════════ HEADER ════════════════════════════════ */}
      <div style={{
        background: '#F9FAFB',
        padding: '32px 20px 16px',
        zIndex: 10,
      }}>
        {/* Top Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 20 }}>
          <div style={{ color: '#E02424', display: 'flex' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 10h-5V5h-4v5H5v4h5v5h4v-5h5v-4z" />
            </svg>
          </div>
          <span style={{ fontSize: '1.1rem', fontWeight: 900, letterSpacing: '-0.02em', color: '#111827' }}>
            MISSION100
          </span>
        </div>

        {/* Title Section */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 24, background: '#BBF7D0',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#16A34A',
            border: '2px solid #86EFAC'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a2 2 0 0 1 2 2c0 1.1-.9 2-2 2s-2-.9-2-2a2 2 0 0 1 2-2zM21 9h-2V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v2H3v6h2v2c0 1.1.9 2 2 2h10a2 2 0 0 0 2-2v-2h2V9zm-5 4h-2v-2h2v2zm-6 0H8v-2h2v2zM9 16h6v2H9v-2z" />
            </svg>
          </div>
          <div>
            <h1 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#111827', margin: '0 0 2px' }}>
              AI HEALTH ASSISTANT
            </h1>
            <div style={{ fontSize: '0.8rem', color: '#6B7280', fontWeight: 600 }}>
              Powered by Mission100 AI
            </div>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════ SCROLLABLE CONTENT ════════════════════════════════ */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '0 20px 100px',
        display: 'flex',
        flexDirection: 'column',
        gap: 16
      }}>
        {/* ──────────────────────────────────────
            STATE: WELCOME (only START button)
            ────────────────────────────────────── */}
        {appState === 'welcome' && (
          <>
            {/* Welcome Message */}
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <AIAvatar />
              <div style={{
                background: '#EFF6FF',
                padding: '14px 18px',
                borderRadius: '2px 20px 20px 20px',
                maxWidth: '85%',
                color: '#111827',
                fontSize: '0.9rem',
                lineHeight: 1.5,
                fontWeight: 500,
                border: '1px solid #DBEAFE'
              }}>
                Hello {firstName}, I'm your <strong>AI Health Assistant</strong>. I'm here to help you understand your symptoms, guide you through a pre-consultation assessment, suggest the right doctors, and offer wellness advice.
                <br /><br />
                Tap <strong>START</strong> to begin your health journey.
              </div>
            </div>

            {/* START Banner */}
            <div style={{
              marginTop: 12,
              background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
              borderRadius: 20,
              padding: '24px 20px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
              boxShadow: '0 8px 24px rgba(59, 130, 246, 0.25)',
            }}>
              <div style={{
                width: 64, height: 64, borderRadius: 32, background: 'rgba(255,255,255,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a2 2 0 0 1 2 2c0 1.1-.9 2-2 2s-2-.9-2-2a2 2 0 0 1 2-2zM21 9h-2V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v2H3v6h2v2c0 1.1.9 2 2 2h10a2 2 0 0 0 2-2v-2h2V9z" />
                </svg>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF', marginBottom: 4 }}>
                  Ready to check your health?
                </div>
                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>
                  AI-powered assessment in minutes
                </div>
              </div>
              <button
                onClick={handleStart}
                style={{
                  background: '#FFFFFF', color: '#2563EB', border: 'none',
                  borderRadius: 14, padding: '14px 48px', fontSize: '0.95rem', fontWeight: 800,
                  cursor: 'pointer', letterSpacing: '0.02em',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  transition: 'transform 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.03)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
              >
                START
              </button>
            </div>

            {/* Feature highlights */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
              {[
                { icon: '🔍', title: 'Symptom Checker', desc: 'AI-powered analysis of your symptoms' },
                { icon: '🩺', title: 'Pre-Consultation', desc: 'Complete assessment before seeing a doctor' },
                { icon: '👨‍⚕️', title: 'Doctor Matching', desc: 'Get matched with the right specialist' },
                { icon: '💪', title: 'Wellness Tips', desc: 'Personalized health recommendations' },
              ].map((item, i) => (
                <div key={i} style={{
                  background: '#FFFFFF', borderRadius: 14, padding: '14px 16px',
                  display: 'flex', alignItems: 'center', gap: 14,
                  border: '1px solid #F3F4F6', boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                }}>
                  <div style={{ fontSize: '1.5rem', width: 40, textAlign: 'center' }}>{item.icon}</div>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#111827' }}>{item.title}</div>
                    <div style={{ fontSize: '0.75rem', color: '#6B7280', fontWeight: 500 }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ──────────────────────────────────────
            STATE: OPTIONS (4 cards after START)
            ────────────────────────────────────── */}
        {appState === 'options' && (
          <>
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <AIAvatar />
              <div style={{
                background: '#EFF6FF',
                padding: '14px 18px',
                borderRadius: '2px 20px 20px 20px',
                maxWidth: '85%',
                color: '#111827',
                fontSize: '0.9rem',
                lineHeight: 1.5,
                fontWeight: 500,
                border: '1px solid #DBEAFE'
              }}>
                Great! Choose how you'd like me to help you today:
              </div>
            </div>

            {/* 4 Option Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 4 }}>
              {[
                {
                  type: 'SYMPTOM_CHECKER' as ChatType,
                  title: 'Check Symptoms',
                  desc: 'AI analysis of your symptoms',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                    </svg>
                  ),
                  color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE',
                },
                {
                  type: 'PRE_CONSULTATION' as ChatType,
                  title: 'Pre-Consultation',
                  desc: 'Complete health check-up before seeing a doctor',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 12l2 2 4-4" /><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" />
                    </svg>
                  ),
                  color: '#16A34A', bg: '#F0FDF4', border: '#BBF7D0',
                },
                {
                  type: 'HEALTH_FAQ' as ChatType,
                  title: 'Find a Doctor',
                  desc: 'Get matched with the right specialist',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  ),
                  color: '#8B5CF6', bg: '#F5F3FF', border: '#DDD6FE',
                },
                {
                  type: 'WELLNESS_COACH' as ChatType,
                  title: 'Wellness Tips',
                  desc: 'Personalized diet, exercise & lifestyle advice',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 8h1a4 4 0 0 1 0 8h-1" /><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" /><line x1="6" y1="1" x2="6" y2="4" /><line x1="10" y1="1" x2="10" y2="4" /><line x1="14" y1="1" x2="14" y2="4" />
                    </svg>
                  ),
                  color: '#EA580C', bg: '#FFF7ED', border: '#FED7AA',
                },
              ].map((option, i) => (
                <div
                  key={i}
                  onClick={() => handleOptionSelect(option.type)}
                  style={{
                    background: option.bg,
                    borderRadius: 18,
                    padding: '20px 16px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 12,
                    border: `2px solid ${option.border}`,
                    cursor: 'pointer',
                    transition: 'transform 0.15s, box-shadow 0.15s',
                    textAlign: 'center',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={{ color: option.color }}>{option.icon}</div>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#111827', marginBottom: 4 }}>
                      {option.title}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#6B7280', fontWeight: 500, lineHeight: 1.4 }}>
                      {option.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Back button */}
            <button
              onClick={handleReset}
              style={{
                background: 'transparent', color: '#6B7280', border: 'none',
                fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6, alignSelf: 'center',
                marginTop: 4,
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
              </svg>
              Back
            </button>
          </>
        )}

        {/* ──────────────────────────────────────
            STATE: CHAT (conversation UI)
            ────────────────────────────────────── */}
        {appState === 'chat' && (
          <>
            {/* Chat type indicator */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              marginTop: 4, marginBottom: 4,
            }}>
              <div style={{
                background: '#EFF6FF', borderRadius: 20, padding: '6px 16px',
                fontSize: '0.7rem', fontWeight: 700, color: '#2563EB',
                border: '1px solid #DBEAFE',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                {chatType === 'SYMPTOM_CHECKER' && 'Symptom Checker'}
                {chatType === 'PRE_CONSULTATION' && 'Pre-Consultation'}
                {chatType === 'WELLNESS_COACH' && 'Wellness Coach'}
                {chatType === 'HEALTH_FAQ' && 'Health FAQ'}
              </div>
              <button
                onClick={handleReset}
                style={{
                  background: 'transparent', color: '#9CA3AF', border: 'none',
                  fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer',
                }}
              >
                ✕ New
              </button>
            </div>

            {/* Chat messages */}
            {messages.map((msg) => (
              msg.role === 'ai' ? (
                <div key={msg.id} style={{ display: 'flex', gap: 10, animation: 'fadeIn 0.3s ease' }}>
                  <AIAvatar size={28} />
                  <div style={{
                    background: '#EFF6FF',
                    padding: '12px 16px',
                    borderRadius: '2px 18px 18px 18px',
                    maxWidth: '85%',
                    color: '#111827',
                    fontSize: '0.88rem',
                    lineHeight: 1.5,
                    fontWeight: 500,
                    border: '1px solid #DBEAFE',
                    whiteSpace: 'pre-wrap',
                  }}>
                    {msg.text}
                  </div>
                </div>
              ) : (
                <div key={msg.id} style={{ display: 'flex', justifyContent: 'flex-end', animation: 'fadeIn 0.3s ease' }}>
                  <div style={{
                    background: '#F3F4F6',
                    padding: '12px 16px',
                    borderRadius: '18px 2px 18px 18px',
                    maxWidth: '85%',
                    color: '#111827',
                    fontSize: '0.88rem',
                    lineHeight: 1.5,
                    fontWeight: 500,
                  }}>
                    {msg.text}
                  </div>
                </div>
              )
            ))}

            {/* Loading indicator */}
            {loading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 8 }}>
                <AIAvatar size={24} />
                <div style={{ display: 'flex', gap: 4 }}>
                  <div style={{ width: 6, height: 6, borderRadius: 3, background: '#16A34A', animation: 'pulse 1.4s infinite' }} />
                  <div style={{ width: 6, height: 6, borderRadius: 3, background: '#86EFAC', animation: 'pulse 1.4s infinite 0.2s' }} />
                  <div style={{ width: 6, height: 6, borderRadius: 3, background: '#86EFAC', animation: 'pulse 1.4s infinite 0.4s' }} />
                </div>
                <span style={{ fontSize: '0.75rem', color: '#6B7280', fontWeight: 600 }}>AI is thinking...</span>
              </div>
            )}

            {/* Summary card (shown when AI completes assessment) */}
            {summary && doctorResults === null && (
              <div style={{
                background: '#F0FDF4',
                borderRadius: 16,
                padding: 16,
                border: '1px solid #BBF7D0',
                marginTop: 4
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, color: '#16A34A' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
                  </svg>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>Assessment Complete</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#111827', fontWeight: 600, lineHeight: 1.4 }}>
                  {summary.aiAssessment?.recommendation || 'Your assessment has been completed. Finding the best doctors for you...'}
                </div>
                {assessmentId && (
                  <button
                    onClick={() => fetchDoctors(assessmentId)}
                    style={{
                      marginTop: 12,
                      background: '#16A34A', color: '#FFFFFF', border: 'none',
                      borderRadius: 10, padding: '10px 20px', fontSize: '0.8rem', fontWeight: 700,
                      cursor: 'pointer', width: '100%',
                    }}
                  >
                    {loadingDoctors ? 'Finding doctors...' : 'View Suggested Doctors'}
                  </button>
                )}
              </div>
            )}

            <div ref={chatEndRef} />
          </>
        )}

        {/* ──────────────────────────────────────
            STATE: RESULTS (Doctor suggestions)
            ────────────────────────────────────── */}
        {appState === 'results' && doctorResults && (
          <>
            {/* Severity banner */}
            <div style={{
              background: severityColor(doctorResults.severityLevel).bg,
              borderRadius: 16,
              padding: '16px 18px',
              border: `2px solid ${severityColor(doctorResults.severityLevel).border}`,
              display: 'flex', alignItems: 'center', gap: 14,
              marginTop: 4,
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: 22, background: '#FFFFFF',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: severityColor(doctorResults.severityLevel).text,
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </div>
              <div>
                <div style={{
                  fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase',
                  color: severityColor(doctorResults.severityLevel).text, marginBottom: 2,
                }}>
                  {doctorResults.severityLevel} SEVERITY
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#111827' }}>
                  {doctorResults.urgencyLabel}
                </div>
              </div>
            </div>

            {/* Suggested specializations */}
            {doctorResults.suggestedSpecializations.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {doctorResults.suggestedSpecializations.map((spec, i) => (
                  <span key={i} style={{
                    background: '#EFF6FF', borderRadius: 20, padding: '4px 12px',
                    fontSize: '0.7rem', fontWeight: 700, color: '#2563EB',
                    border: '1px solid #DBEAFE',
                  }}>
                    {spec}
                  </span>
                ))}
              </div>
            )}

            {/* Doctor Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {doctorResults.doctors.map((doc) => (
                <div key={doc._id} style={{
                  background: '#FFFFFF',
                  borderRadius: 18,
                  padding: '18px',
                  border: '1px solid #E5E7EB',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                  display: 'flex', gap: 14,
                  transition: 'transform 0.15s',
                }}>
                  {/* Doctor avatar */}
                  <div style={{
                    width: 56, height: 56, borderRadius: 16, flexShrink: 0,
                    background: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    overflow: 'hidden',
                  }}>
                    <img
                      src="/doctor-avatar.png"
                      alt="Doctor"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={e => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    {/* Fallback initials */}
                    <span style={{
                      fontSize: '1.2rem', fontWeight: 800, color: '#2563EB',
                      position: 'absolute',
                    }}>
                      {doc.userId?.profile?.firstName?.[0] || 'D'}
                    </span>
                  </div>

                  {/* Doctor info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#111827', marginBottom: 2 }}>
                      Dr. {doc.userId?.profile?.firstName || 'Doctor'} {doc.userId?.profile?.lastName || ''}
                    </div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#2563EB', marginBottom: 4 }}>
                      {doc.specialization}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                      {/* Rating */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="#F59E0B">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#111827' }}>
                          {doc.rating?.toFixed(1) || 'N/A'}
                        </span>
                      </div>
                      {/* Experience */}
                      <span style={{ fontSize: '0.72rem', color: '#6B7280', fontWeight: 500 }}>
                        {doc.experience} yrs exp
                      </span>
                      {/* Fee */}
                      <span style={{ fontSize: '0.72rem', color: '#16A34A', fontWeight: 700 }}>
                        ₹{doc.consultationFee}
                      </span>
                    </div>
                    {/* Bio snippet */}
                    {doc.bio && (
                      <div style={{
                        fontSize: '0.72rem', color: '#6B7280', lineHeight: 1.4,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        maxWidth: '100%',
                      }}>
                        {doc.bio}
                      </div>
                    )}
                  </div>

                  {/* Book button */}
                  <button
                    onClick={() => handleBookDoctor(doc._id)}
                    style={{
                      background: '#3B82F6', color: '#FFFFFF', border: 'none',
                      borderRadius: 12, padding: '10px 18px', fontSize: '0.78rem', fontWeight: 700,
                      cursor: 'pointer', whiteSpace: 'nowrap', alignSelf: 'center',
                      transition: 'background 0.15s',
                    }}
                  >
                    Book
                  </button>
                </div>
              ))}
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button
                onClick={handleViewAllDoctors}
                style={{
                  flex: 1, background: '#FFFFFF', color: '#2563EB', border: '2px solid #DBEAFE',
                  borderRadius: 14, padding: '12px 20px', fontSize: '0.8rem', fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                View All Doctors
              </button>
              <button
                onClick={handleReset}
                style={{
                  flex: 1, background: '#3B82F6', color: '#FFFFFF', border: 'none',
                  borderRadius: 14, padding: '12px 20px', fontSize: '0.8rem', fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                New Assessment
              </button>
            </div>

            <div ref={chatEndRef} />
          </>
        )}
      </div>

      {/* ════════════════════════════════ BOTTOM INPUT (only in chat state) ════════════════════════════════ */}
      {appState === 'chat' && (
        <div style={{
          position: 'absolute',
          bottom: 0, left: 0, right: 0,
          background: '#F9FAFB',
          padding: '0 20px 20px',
          zIndex: 20,
        }}>
          {/* Input Field */}
          <div style={{
            background: '#FFFFFF',
            borderRadius: 24,
            padding: '8px 8px 8px 16px',
            display: 'flex', alignItems: 'center', gap: 10,
            boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
            border: '1px solid #E5E7EB',
          }}>
            <input
              ref={inputRef}
              type="text"
              placeholder="Describe your symptoms..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              style={{
                flex: 1, border: 'none', outline: 'none', fontSize: '0.9rem',
                color: '#111827', background: 'transparent',
              }}
            />
            {/* Send button */}
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              style={{
                background: input.trim() && !loading ? '#22C55E' : '#E5E7EB',
                color: input.trim() && !loading ? '#FFFFFF' : '#9CA3AF',
                border: 'none', borderRadius: 18, width: 40, height: 40,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: input.trim() && !loading ? 'pointer' : 'default',
                transition: 'background 0.15s',
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* CSS Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
