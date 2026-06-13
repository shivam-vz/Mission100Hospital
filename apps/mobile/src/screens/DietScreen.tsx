import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

export default function DietScreen({ navigation }: any) {
  const meals = [
    { title: 'Breakfast', time: '08:00 AM', cals: 350, items: 'Oatmeal, Banana, Green Tea', icon: '🥣' },
    { title: 'Lunch', time: '01:00 PM', cals: 650, items: 'Grilled Chicken, Quinoa, Salad', icon: '🥗' },
    { title: 'Snacks', time: '04:30 PM', cals: 200, items: 'Almonds, Apple', icon: '🍎' },
    { title: 'Dinner', time: '08:00 PM', cals: 500, items: 'Salmon, Steamed Veggies', icon: '🐟' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Diet Plan</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Daily Nutrition Target</Text>
          <View style={styles.progressRow}>
            <View>
              <Text style={styles.calsText}>1,700 <Text style={styles.calsLabel}>/ 2000 kcal</Text></Text>
            </View>
            <View style={styles.macros}>
              <Text style={styles.macroText}>P: 120g</Text>
              <Text style={styles.macroText}>C: 150g</Text>
              <Text style={styles.macroText}>F: 50g</Text>
            </View>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: '85%' }]} />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Today's Meals</Text>
        {meals.map((meal, idx) => (
          <View key={idx} style={styles.mealCard}>
            <View style={styles.mealIconBox}><Text style={styles.mealIcon}>{meal.icon}</Text></View>
            <View style={styles.mealInfo}>
              <View style={styles.mealHeader}>
                <Text style={styles.mealTitle}>{meal.title}</Text>
                <Text style={styles.mealTime}>{meal.time}</Text>
              </View>
              <Text style={styles.mealItems}>{meal.items}</Text>
              <Text style={styles.mealCals}>{meal.cals} kcal</Text>
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>+ Add Meal</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.aiBtn}>
          <Text style={styles.aiBtnText}>🤖 Generate AI Diet Plan</Text>
        </TouchableOpacity>
        <View style={{ height: 40 }} />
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

  summaryCard: { backgroundColor: '#1E293B', padding: 24, borderRadius: 24, marginBottom: 32, shadowColor: '#0F172A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 8 },
  summaryTitle: { color: '#94A3B8', fontSize: 14, fontWeight: '600', marginBottom: 12 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 },
  calsText: { color: '#FFF', fontSize: 28, fontWeight: '800' },
  calsLabel: { color: '#64748B', fontSize: 14 },
  macros: { flexDirection: 'row', gap: 8 },
  macroText: { color: '#E2E8F0', fontSize: 12, fontWeight: '700', backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  progressBarBg: { height: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4 },
  progressBarFill: { height: '100%', backgroundColor: '#22C55E', borderRadius: 4 },

  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 16 },
  mealCard: { flexDirection: 'row', backgroundColor: '#FFF', padding: 16, borderRadius: 20, marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center' },
  mealIconBox: { width: 56, height: 56, borderRadius: 16, backgroundColor: '#F0FDF4', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  mealIcon: { fontSize: 24 },
  mealInfo: { flex: 1 },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  mealTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  mealTime: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  mealItems: { fontSize: 14, color: '#475569', marginBottom: 4 },
  mealCals: { fontSize: 13, color: '#16A34A', fontWeight: '700' },

  primaryBtn: { padding: 18, borderRadius: 16, backgroundColor: '#20B2AA', alignItems: 'center', marginBottom: 16, marginTop: 16 },
  primaryBtnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  aiBtn: { padding: 18, borderRadius: 16, backgroundColor: '#F8FAFC', borderWidth: 2, borderColor: '#E0F2FE', alignItems: 'center' },
  aiBtnText: { color: '#0369A1', fontWeight: '800', fontSize: 16 },
});
