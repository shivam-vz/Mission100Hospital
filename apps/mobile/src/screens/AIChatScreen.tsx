import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Image, ActivityIndicator } from 'react-native';
import { api } from '../services/api';

export default function AIChatScreen() {
  const [messages, setMessages] = useState<any[]>([
    { id: '1', text: 'Hello! I am the Mission100 AI Assistant. How can I help you today?', sender: 'ai' }
  ]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMsgText = input;
    const userMsg = { id: Date.now().toString(), text: userMsgText, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    
    try {
      const res = await api.post('/ai/chat', {
        message: userMsgText,
        type: 'SYMPTOM_CHECKER',
        conversationId: conversationId || undefined
      });
      
      if (res.data.success) {
        if (!conversationId) setConversationId(res.data.data.conversationId);
        
        const aiMsg = { 
          id: (Date.now() + 1).toString(), 
          text: res.data.data.message.content, 
          sender: 'ai' 
        };
        setMessages(prev => [...prev, aiMsg]);
      }
    } catch (e) {
      const errorMsg = { 
        id: (Date.now() + 1).toString(), 
        text: 'Sorry, I am having trouble connecting to my servers right now.', 
        sender: 'ai' 
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <View style={styles.header}>
        <View style={styles.robotAvatar}>
          <Text style={{fontSize: 24}}>🤖</Text>
        </View>
        <View>
          <Text style={styles.headerTitle}>Mission100 AI</Text>
          <Text style={styles.headerSubtitle}>Online • Always here to help</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.chatList}>
        <Text style={styles.timestamp}>Today, 10:45 AM</Text>
        {messages.map((msg) => (
          <View key={msg.id} style={[styles.bubbleWrapper, msg.sender === 'user' ? styles.wrapperUser : styles.wrapperAi]}>
            {msg.sender === 'ai' && (
              <View style={styles.smallRobotAvatar}><Text style={{fontSize: 14}}>🤖</Text></View>
            )}
            <View style={[styles.bubble, msg.sender === 'user' ? styles.bubbleUser : styles.bubbleAi]}>
              <Text style={[styles.msgText, msg.sender === 'user' ? styles.msgTextUser : styles.msgTextAi]}>{msg.text}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.inputContainer}>
        <TextInput 
          style={styles.input} 
          placeholder="Type your symptoms here..." 
          placeholderTextColor="#94A3B8"
          value={input}
          onChangeText={setInput}
        />
        <TouchableOpacity style={[styles.sendButton, !input.trim() && styles.sendButtonDisabled]} onPress={handleSend}>
          <Text style={styles.sendIcon}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9', shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.02, elevation: 2 },
  robotAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#F0FDF4', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  headerSubtitle: { fontSize: 13, color: '#10B981', fontWeight: '600', marginTop: 2 },
  
  chatList: { padding: 20, paddingBottom: 40 },
  timestamp: { textAlign: 'center', color: '#94A3B8', fontSize: 12, fontWeight: '600', marginBottom: 24 },
  bubbleWrapper: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 16 },
  wrapperAi: { justifyContent: 'flex-start' },
  wrapperUser: { justifyContent: 'flex-end' },
  smallRobotAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#F0FDF4', alignItems: 'center', justifyContent: 'center', marginRight: 8, marginBottom: 4 },
  bubble: { maxWidth: '75%', padding: 16, borderRadius: 20 },
  bubbleAi: { backgroundColor: '#FFF', borderBottomLeftRadius: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  bubbleUser: { backgroundColor: '#008080', borderBottomRightRadius: 4 },
  msgText: { fontSize: 15, lineHeight: 22 },
  msgTextAi: { color: '#1E293B' },
  msgTextUser: { color: '#FFF' },
  
  inputContainer: { flexDirection: 'row', padding: 16, paddingBottom: 30, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#F1F5F9', alignItems: 'center' },
  input: { flex: 1, height: 50, backgroundColor: '#F8FAFC', borderRadius: 25, paddingHorizontal: 20, fontSize: 15, color: '#0F172A', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 },
  sendButton: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#008080', alignItems: 'center', justifyContent: 'center', shadowColor: '#008080', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.3, shadowRadius: 8 },
  sendButtonDisabled: { backgroundColor: '#CBD5E1', shadowOpacity: 0 },
  sendIcon: { color: '#FFF', fontSize: 24, fontWeight: '800' }
});
