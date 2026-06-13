import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ImageBackground } from 'react-native';

export default function WellnessDashboardScreen({ navigation }: any) {
  const wellnessCards = [
    { title: 'Fitness', icon: '🏃‍♂️', bg: '#DCFCE7', route: 'Fitness', desc: 'Steps, Calories, Activity' },
    { title: 'Diet Plan', icon: '🥗', bg: '#FEF9C3', route: 'Diet', desc: 'Nutrition & Meals' },
    { title: 'Happiness', icon: '😊', bg: '#E0F2FE', route: 'Happiness', desc: 'Mental well-being' },
    { title: 'Ayurveda', icon: '🌿', bg: '#FCE7F3', route: 'Ayurveda', desc: 'Dosha Assessment' },
    { title: 'Longevity', icon: '🧬', bg: '#E0E7FF', route: 'Longevity', desc: 'Biological Age' },
  ];

  return (
    <ScrollView style={styles.container}>
      <ImageBackground 
        source={require('../../assets/health_banner.png')} 
        style={styles.heroBanner}
        imageStyle={{ opacity: 0.8 }}
      >
        <View style={styles.overlay}>
          <Text style={styles.title}>Holistic Wellness</Text>
          <Text style={styles.subtitle}>Unlock your best self through data-driven health and traditional wisdom.</Text>
        </View>
      </ImageBackground>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Your Modules</Text>
        <View style={styles.grid}>
          {wellnessCards.map((card, idx) => (
            <TouchableOpacity 
              key={idx} 
              style={[styles.card, { backgroundColor: card.bg }]}
              onPress={() => navigation.navigate(card.route)}
            >
              <Text style={styles.cardIcon}>{card.icon}</Text>
              <Text style={styles.cardTitle}>{card.title}</Text>
              <Text style={styles.cardDesc}>{card.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  heroBanner: { width: '100%', height: 220, backgroundColor: '#20B2AA' },
  overlay: { flex: 1, backgroundColor: 'rgba(32, 178, 170, 0.4)', justifyContent: 'center', alignItems: 'center', padding: 24, paddingTop: 40 },
  title: { fontSize: 28, fontWeight: '800', color: '#FFF', marginBottom: 8, textShadowColor: 'rgba(0,0,0,0.2)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 4 },
  subtitle: { fontSize: 15, color: '#E2E8F0', textAlign: 'center', lineHeight: 22 },
  
  content: { padding: 24, marginTop: -20 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A', marginBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16 },
  card: { width: '47%', padding: 20, borderRadius: 24, alignItems: 'flex-start', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  cardIcon: { fontSize: 32, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A', marginBottom: 4 },
  cardDesc: { fontSize: 12, color: '#475569', lineHeight: 16 },
});
