import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, SafeAreaView, Platform } from 'react-native';
import { theme } from '../theme/colors';

export default function HealthFeedScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState('All');
  const tabs = ['All', 'Diet', 'Videos', 'Articles', 'Awareness'];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* ═══════════════════════════════════════
            HEADER AREA
            ═══════════════════════════════════════ */}
        <View style={styles.header}>
          {/* Top Logo */}
          <View style={styles.logoRow}>
            <Text style={{ color: '#E02424', fontSize: 20 }}>🏥</Text>
            <Text style={styles.logoText}>MISSION100</Text>
          </View>
          
          {/* Title */}
          <Text style={styles.headerTitle}>HEALTH FEED & WELLNESS</Text>
          
          {/* Filter Chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            {tabs.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={[styles.chip, isActive && styles.chipActive]}
                >
                  <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{tab}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ═══════════════════════════════════════
            FEED CONTENT
            ═══════════════════════════════════════ */}
        <View style={styles.feedContent}>
          
          {/* 1. VIDEO GUIDE CARD */}
          <View style={styles.card}>
            <View style={styles.imageContainer}>
              <Image source={require('../../assets/fitness-thumbnail.png')} style={styles.cardImage} />
              <View style={styles.imageTagTop}>
                <Text style={styles.imageTagTopText}>Fitness</Text>
              </View>
              <View style={styles.imageTagBottomLeft}>
                <Text style={styles.imageTagBottomLeftText}>▶ 5:30 min</Text>
              </View>
              <TouchableOpacity style={styles.playBtn} onPress={() => navigation.navigate('Wellness', { screen: 'Fitness' })}>
                <Text style={styles.playBtnText}>▶ Play</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.cardBody}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardTitle}>Video guide: Cardio for Beginners</Text>
                <View style={styles.categoryBadgeBlue}><Text style={styles.categoryBadgeBlueText}>Fitness</Text></View>
              </View>
              <View style={styles.authorRow}>
                <Image source={require('../../assets/doctor-avatar.png')} style={styles.authorAvatar} />
                <Text style={styles.authorName}>Dr. Alex Carter</Text>
              </View>
              <View style={styles.actionsRow}>
                <Text style={styles.actionText}>🤍 Like</Text>
                <Text style={styles.actionText}>🔖 Save</Text>
                <Text style={styles.actionText}>📤 Share</Text>
              </View>
            </View>
          </View>

          {/* 2. WELLNESS TIP OF THE DAY CARD */}
          <View style={[styles.card, { padding: 16 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <Image source={require('../../assets/doctor-avatar-female.png')} style={styles.tipAvatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.tipTitle}>Wellness Tip of the Day</Text>
                <Text style={styles.tipDesc}>Stay hydrated! Drink 8 glasses of water daily.</Text>
              </View>
              <View style={styles.tipIconWrap}>
                <Text style={{ fontSize: 24 }}>💧</Text>
              </View>
            </View>
            <View style={{ borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 12, marginTop: 12, alignItems: 'flex-end' }}>
               <Text style={styles.actionText}>📤 Share</Text>
            </View>
          </View>

          {/* 3. ARTICLE CARD */}
          <View style={styles.card}>
            <View style={styles.imageContainer}>
              <Image source={require('../../assets/healthy-food-thumbnail.png')} style={styles.cardImage} />
              <View style={[styles.imageTagTop, { backgroundColor: '#22C55E' }]}>
                <Text style={[styles.imageTagTopText, { color: '#FFF' }]}>Nutrition</Text>
              </View>
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>Article: Best Superfoods for Heart Health</Text>
              <Text style={styles.articleDesc} numberOfLines={2}>High-quality photo of healthy health, food and octoioic brown ambataive tates and nea...</Text>
              <View style={styles.categoryBadgeGreen}><Text style={styles.categoryBadgeGreenText}>Nutrition</Text></View>
              <View style={styles.actionsRow}>
                <Text style={styles.actionText}>🤍 Like</Text>
                <Text style={styles.actionText}>🔖 Save</Text>
                <Text style={styles.actionText}>📤 Share</Text>
              </View>
            </View>
          </View>

          {/* 4. AWARENESS CAMPAIGN CARD */}
          <View style={[styles.card, { backgroundColor: '#F3E8FF', borderColor: '#E9D5FF', padding: 16 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16 }}>
              <Text style={{ fontSize: 32 }}>🎗️</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>Awareness Campaign: Breast Cancer Screenings</Text>
                <TouchableOpacity style={styles.learnMoreBtn}>
                  <Text style={styles.learnMoreBtnText}>Learn More</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.categoryBadgePurple}><Text style={styles.categoryBadgePurpleText}>Awareness</Text></View>
          </View>

          {/* 5. DAILY DIET PLAN DASHBOARD */}
          <View style={[styles.card, { padding: 16 }]}>
            <Text style={styles.sectionHeader}>DAILY DIET PLAN</Text>
            <View style={styles.mealPills}>
              <Text style={styles.mealPill}>Breakfast</Text>
              <Text style={styles.mealPill}>Lunch</Text>
              <Text style={styles.mealPill}>Dinner</Text>
            </View>
            <View style={{ marginBottom: 20 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#374151', marginBottom: 8 }}>Hydration tracker</Text>
              <View style={{ height: 12, backgroundColor: '#E5E7EB', borderRadius: 6 }}>
                <View style={{ width: '70%', height: '100%', backgroundColor: '#3B82F6', borderRadius: 6 }} />
              </View>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 16 }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: '#4B5563', maxWidth: '60%' }}>Calorie tracking and Nutrition Score (85/100)</Text>
              <View style={styles.scoreCircle}>
                <Text style={styles.scoreText}>85<Text style={{ fontSize: 10 }}>/100</Text></Text>
              </View>
            </View>
          </View>
          
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F3F4F6' },
  container: { flex: 1 },
  header: {
    backgroundColor: '#FFFFFF', paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 10 : 30, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: '#E5E7EB'
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 },
  logoText: { fontSize: 17, fontWeight: '900', letterSpacing: -0.5, color: '#111827' },
  headerTitle: { fontSize: 22, fontWeight: '900', color: '#111827', marginBottom: 16 },
  chipScroll: { flexDirection: 'row' },
  chip: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF', marginRight: 8 },
  chipActive: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },
  feedContent: { padding: 16, gap: 16 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#E5E7EB', ...theme.shadows.sm },
  imageContainer: { width: '100%', height: 200, backgroundColor: '#E5E7EB' },
  cardImage: { width: '100%', height: '100%' },
  imageTagTop: { position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  imageTagTopText: { color: '#FFF', fontSize: 11, fontWeight: '600' },
  imageTagBottomLeft: { position: 'absolute', bottom: 12, left: 12 },
  imageTagBottomLeftText: { color: '#FFF', fontSize: 12, fontWeight: '600', textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 2, textShadowOffset: { width: 0, height: 1 } },
  playBtn: { position: 'absolute', bottom: 12, right: 12, backgroundColor: '#3B82F6', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20 },
  playBtnText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  cardBody: { padding: 16 },
  cardTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  cardTitle: { flex: 1, fontSize: 16, fontWeight: '800', color: '#111827', paddingRight: 10, marginBottom: 8 },
  categoryBadgeBlue: { backgroundColor: '#EFF6FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  categoryBadgeBlueText: { color: '#2563EB', fontSize: 11, fontWeight: '700' },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  authorAvatar: { width: 24, height: 24, borderRadius: 12 },
  authorName: { fontSize: 13, color: '#4B5563', fontWeight: '600' },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 12 },
  actionText: { color: '#6B7280', fontSize: 13, fontWeight: '600' },
  tipAvatar: { width: 48, height: 48, borderRadius: 24 },
  tipTitle: { fontSize: 14, fontWeight: '800', color: '#111827', marginBottom: 4 },
  tipDesc: { fontSize: 12, color: '#4B5563', lineHeight: 18 },
  tipIconWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#ECFEFF', alignItems: 'center', justifyContent: 'center' },
  articleDesc: { fontSize: 13, color: '#4B5563', lineHeight: 20, marginBottom: 12 },
  categoryBadgeGreen: { backgroundColor: '#F0FDF4', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', marginBottom: 16 },
  categoryBadgeGreenText: { color: '#16A34A', fontSize: 11, fontWeight: '700' },
  learnMoreBtn: { backgroundColor: '#3B82F6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, alignSelf: 'flex-start', marginBottom: 12 },
  learnMoreBtnText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  categoryBadgePurple: { backgroundColor: '#E9D5FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start' },
  categoryBadgePurpleText: { color: '#7E22CE', fontSize: 11, fontWeight: '700' },
  sectionHeader: { fontSize: 16, fontWeight: '800', color: '#111827', marginBottom: 16 },
  mealPills: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  mealPill: { backgroundColor: '#EFF6FF', color: '#1E3A8A', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, fontSize: 13, fontWeight: '700', overflow: 'hidden' },
  scoreCircle: { width: 48, height: 48, borderRadius: 24, borderWidth: 4, borderColor: '#22C55E', alignItems: 'center', justifyContent: 'center' },
  scoreText: { fontSize: 13, fontWeight: '800', color: '#16A34A' }
});
