import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, SafeAreaView, Dimensions, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function LandingScreen() {
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        
        {/* ═══ Hero Section ═══ */}
        <LinearGradient
          colors={['#0F172A', '#1E3A5F', '#065F46']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroContainer}
        >
          {/* Status bar spacer */}
          <View style={{ height: Platform.OS === 'ios' ? 44 : 20 }} />

          {/* Logo + Badge */}
          <View style={styles.logoRow}>
            <View style={styles.logoWrap}>
              <Image source={require('../../assets/logo.png')} style={styles.logoImage} />
              <View style={styles.betaBadge}>
                <Text style={styles.betaText}>BETA</Text>
              </View>
            </View>
            
            <Text style={styles.heroTitle}>Mission100</Text>
            <Text style={styles.heroSubtitle}>AI-POWERED HEALTHCARE ECOSYSTEM</Text>
          </View>

          {/* Tagline */}
          <Text style={styles.tagline}>
            Your complete health companion — from AI diagnosis to doctor consultations, wellness tracking, and digital prescriptions.
          </Text>

          {/* CTA Buttons */}
          <View style={styles.ctaWrapper}>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')} activeOpacity={0.8}>
              <LinearGradient
                colors={['#10B981', '#059669']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.btnPrimary}
              >
                <Text style={styles.btnPrimaryIcon}>👤+</Text>
                <Text style={styles.btnPrimaryText}>Get Started Free</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.btnSecondary}
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.8}
            >
              <Text style={styles.btnSecondaryText}>Sign In to Your Account</Text>
            </TouchableOpacity>
          </View>

          {/* Video Call Mockup */}
          <View style={styles.mockupContainer}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=600&h=800' }} 
              style={styles.mockupBgImage}
            />
            
            <LinearGradient
              colors={['rgba(0,0,0,0.9)', 'rgba(0,0,0,0)']}
              start={{ x: 0, y: 1 }} end={{ x: 0, y: 0.5 }}
              style={styles.mockupOverlay}
            >
              <View style={styles.mockupContent}>
                <View style={styles.liveIndicatorRow}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>LIVE CONSULTATION</Text>
                </View>
                <Text style={styles.mockupDocName}>Dr. Sarah Jenkins</Text>
                <Text style={styles.mockupDocInfo}>Cardiologist • 05:24</Text>

                <View style={styles.mockupControls}>
                  <View style={styles.controlBtn}><Text style={styles.controlIcon}>🎙️</Text></View>
                  <View style={styles.controlBtn}><Text style={styles.controlIcon}>📹</Text></View>
                  <View style={styles.endCallBtn}><Text style={styles.controlIcon}>📞</Text></View>
                </View>
              </View>
            </LinearGradient>

            <View style={styles.mockupSelfView}>
              <Image 
                source={{ uri: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200&h=300' }} 
                style={styles.mockupSelfImage}
              />
            </View>
          </View>
        </LinearGradient>

        {/* ═══ Stats Bar ═══ */}
        <View style={styles.statsRow}>
          {[
            { value: '10K+', label: 'Active Users' },
            { value: '500+', label: 'Verified Doctors' },
            { value: '30+', label: 'Specialties' },
            { value: '99.7%', label: 'Uptime' },
          ].map((s) => (
            <View key={s.label} style={styles.statItem}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ═══ 3 Steps Section ═══ */}
        <View style={styles.stepsSection}>
          <View style={styles.stepsBadge}><Text style={styles.stepsBadgeText}>HOW IT WORKS</Text></View>
          <Text style={styles.stepsTitle}>Get started in 3 simple steps</Text>

          {[
            { num: '01', title: 'Create Your Account', desc: "Sign up in 30 seconds. No paperwork. Just your basic details and you're ready to go.", color: '#10B981', bg: '#F0FDF4' },
            { num: '02', title: 'Tell Us About Your Health', desc: 'Complete a quick health profile. Our AI learns about you to provide personalized recommendations.', color: '#3B82F6', bg: '#EFF6FF' },
            { num: '03', title: 'Start Your Health Journey', desc: 'Book doctors, track wellness, chat with AI, manage prescriptions — all from one app.', color: '#8B5CF6', bg: '#F5F3FF' }
          ].map((step, i) => (
            <View key={i} style={styles.stepCard}>
              <View style={[styles.stepNumWrap, { backgroundColor: step.bg }]}>
                <Text style={[styles.stepNum, { color: step.color }]}>{step.num}</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepDesc}>{step.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* ═══ Features Grid ═══ */}
        <View style={styles.featuresSection}>
          <Text style={styles.featuresSub}>One platform. Complete care. Powered by AI.</Text>

          <View style={styles.featuresGrid}>
            {[
              { title: 'AI Health Assistant', desc: 'Get instant AI-powered health advice, symptom analysis, and personalized recommendations 24/7.', icon: '💬', color: '#8B5CF6' },
              { title: 'Top Specialists', desc: 'Book consultations with verified specialists across 30+ medical fields. In-person or telemedicine.', icon: '👥', color: '#3B82F6' },
              { title: 'Holistic Wellness', desc: 'Track fitness, diet, happiness, Ayurveda & longevity. Your complete wellness ecosystem.', icon: '❤️', color: '#EC4899' },
              { title: 'Video Consultations', desc: 'HD video calls with doctors from the comfort of your home. Secure and HIPAA-compliant.', icon: '💻', color: '#10B981' },
              { title: 'Digital Records', desc: 'All your medical records, prescriptions & reports organized in one secure digital vault.', icon: '📄', color: '#F59E0B' },
              { title: 'Digital Prescriptions', desc: 'E-prescriptions sent directly to your pharmacy. Manage refills and dosage reminders.', icon: '💊', color: '#06B6D4' },
            ].map((feat, i) => (
              <View key={i} style={styles.featureCard}>
                <Text style={{ fontSize: 24, marginBottom: 12, color: feat.color }}>{feat.icon}</Text>
                <Text style={styles.featureTitle}>{feat.title}</Text>
                <Text style={styles.featureDesc}>{feat.desc}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ═══ Final CTA ═══ */}
        <View style={styles.ctaCard}>
          <LinearGradient
            colors={['#0F172A', '#1E3A5F']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.ctaCardBg}
          >
            <Text style={styles.ctaTitle}>Ready to transform your health?</Text>
            <Text style={styles.ctaDesc}>
              Join 10,000+ people already on their wellness journey with Mission100.
            </Text>
            
            <TouchableOpacity onPress={() => navigation.navigate('Signup')} activeOpacity={0.8} style={styles.ctaBtnWrapper}>
              <LinearGradient
                colors={['#10B981', '#059669']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.ctaBtn}
              >
                <Text style={styles.ctaBtnText}>Start Free Now ➔</Text>
              </LinearGradient>
            </TouchableOpacity>
          </LinearGradient>
        </View>

        {/* ═══ Footer ═══ */}
        <View style={styles.footer}>
          <View style={styles.footerBrandRow}>
            <Image source={require('../../assets/logo.png')} style={styles.footerLogo} />
            <Text style={styles.footerBrandText}>Mission100</Text>
          </View>
          <Text style={styles.footerCopy}>
            © {new Date().getFullYear()} Mission100 Health Technologies · v1.0.0
          </Text>
          <View style={styles.footerLinksRow}>
            <Text style={styles.footerLink}>Privacy</Text>
            <Text style={styles.footerLink}>Terms</Text>
            <Text style={styles.footerLink}>Contact</Text>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent: { paddingBottom: 60 },
  
  heroContainer: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 32,
    alignItems: 'center',
    position: 'relative'
  },
  logoRow: { alignItems: 'center', marginBottom: 24 },
  logoWrap: {
    width: 80, height: 80, borderRadius: 22, backgroundColor: '#FFF',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16, shadowColor: '#10B981', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35, shadowRadius: 20, elevation: 8
  },
  logoImage: { width: 64, height: 64, resizeMode: 'contain' },
  betaBadge: {
    position: 'absolute', top: -6, right: -10,
    backgroundColor: '#F59E0B', paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: 10, shadowColor: '#F59E0B', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4, shadowRadius: 4
  },
  betaText: { color: '#0F172A', fontSize: 10, fontWeight: '900' },
  heroTitle: { fontSize: 34, fontWeight: '900', color: '#FFF', letterSpacing: -0.5, marginBottom: 6 },
  heroSubtitle: { fontSize: 13, color: '#94A3B8', fontWeight: '600', letterSpacing: 1 },
  
  tagline: {
    fontSize: 15, fontWeight: '600', color: '#E2E8F0', textAlign: 'center',
    lineHeight: 24, maxWidth: 320, marginBottom: 32
  },

  ctaWrapper: { width: '100%', maxWidth: 320, gap: 12, marginBottom: 48 },
  btnPrimary: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, borderRadius: 14,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 6
  },
  btnPrimaryIcon: { fontSize: 18, color: '#FFF', marginRight: 8 },
  btnPrimaryText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  
  btnSecondary: {
    alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)'
  },
  btnSecondaryText: { color: '#FFF', fontSize: 16, fontWeight: '700' },

  mockupContainer: {
    width: '100%', maxWidth: 320, aspectRatio: 3/4,
    borderRadius: 24, backgroundColor: '#1E293B', overflow: 'hidden',
    borderWidth: 4, borderColor: 'rgba(255,255,255,0.1)',
    shadowColor: '#000', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.4, shadowRadius: 24, elevation: 10
  },
  mockupBgImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  mockupOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '50%', justifyContent: 'flex-end', padding: 20 },
  mockupContent: { width: '100%' },
  liveIndicatorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10B981', marginRight: 8 },
  liveText: { color: '#10B981', fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  mockupDocName: { color: '#FFF', fontSize: 20, fontWeight: '900', textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  mockupDocInfo: { color: 'rgba(255,255,255,0.9)', fontSize: 14, fontWeight: '600', marginBottom: 16 },
  mockupControls: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginBottom: 8 },
  controlBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  endCallBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#EF4444', alignItems: 'center', justifyContent: 'center', shadowColor: '#EF4444', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10 },
  controlIcon: { fontSize: 20 },
  
  mockupSelfView: {
    position: 'absolute', top: 16, right: 16, width: 70, height: 100,
    borderRadius: 12, borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)', overflow: 'hidden'
  },
  mockupSelfImage: { width: '100%', height: '100%', resizeMode: 'cover' },

  statsRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: '#FFF', marginHorizontal: 16, marginTop: -16,
    borderRadius: 16, paddingVertical: 16, paddingHorizontal: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 4,
    zIndex: 2
  },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 16, fontWeight: '900', color: '#111827' },
  statLabel: { fontSize: 10, fontWeight: '700', color: '#6B7280', marginTop: 2 },

  stepsSection: { padding: 24, paddingTop: 48, backgroundColor: '#F8FAFC', alignItems: 'center' },
  stepsBadge: { backgroundColor: '#EFF6FF', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginBottom: 12 },
  stepsBadgeText: { color: '#2563EB', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  stepsTitle: { fontSize: 24, fontWeight: '900', color: '#111827', marginBottom: 24, textAlign: 'center' },
  
  stepCard: { flexDirection: 'row', backgroundColor: '#FFF', padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E5E7EB', width: '100%' },
  stepNumWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  stepNum: { fontSize: 16, fontWeight: '900' },
  stepContent: { flex: 1 },
  stepTitle: { fontSize: 15, fontWeight: '800', color: '#111827', marginBottom: 4 },
  stepDesc: { fontSize: 13, color: '#6B7280', lineHeight: 20, fontWeight: '500' },

  featuresSection: { paddingHorizontal: 16, paddingBottom: 40, backgroundColor: '#F8FAFC', alignItems: 'center' },
  featuresSub: { fontSize: 15, color: '#6B7280', fontWeight: '600', marginBottom: 24, textAlign: 'center' },
  featuresGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  featureCard: {
    width: (width - 44) / 2, backgroundColor: '#FFF', padding: 16, borderRadius: 16,
    borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 4
  },
  featureTitle: { fontSize: 14, fontWeight: '800', color: '#111827', marginBottom: 6 },
  featureDesc: { fontSize: 12, color: '#6B7280', lineHeight: 18, fontWeight: '500' },

  ctaCard: { marginHorizontal: 16, marginBottom: 24, borderRadius: 24, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 6 },
  ctaCardBg: { paddingVertical: 32, paddingHorizontal: 24, alignItems: 'center' },
  ctaTitle: { fontSize: 24, fontWeight: '800', color: '#FFF', textAlign: 'center', marginBottom: 12 },
  ctaDesc: { fontSize: 14, color: '#94A3B8', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  ctaBtnWrapper: { width: '100%', maxWidth: 240 },
  ctaBtn: { paddingVertical: 16, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  ctaBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },

  footer: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40, alignItems: 'center', borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  footerBrandRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  footerLogo: { width: 24, height: 24, resizeMode: 'contain' },
  footerBrandText: { fontSize: 14, fontWeight: '800', color: '#111827' },
  footerCopy: { fontSize: 11, color: '#9CA3AF', marginBottom: 12 },
  footerLinksRow: { flexDirection: 'row', gap: 16 },
  footerLink: { fontSize: 11, color: '#9CA3AF', fontWeight: '500' }
});
