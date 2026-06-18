import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { theme } from '../theme/colors';
import Card from '../components/Card';
import Button from '../components/Button';

export default function DietScreen({ navigation }: any) {
  const meals = [
    { title: 'Breakfast', time: '08:00 AM', cals: 350, items: 'Oatmeal, Banana, Green Tea', icon: '🥣' },
    { title: 'Lunch', time: '01:00 PM', cals: 650, items: 'Grilled Chicken, Quinoa, Salad', icon: '🥗' },
    { title: 'Snacks', time: '04:30 PM', cals: 200, items: 'Almonds, Apple', icon: '🍎' },
    { title: 'Dinner', time: '08:00 PM', cals: 500, items: 'Salmon, Steamed Veggies', icon: '🐟' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Diet Plan</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content}>
        <Card style={styles.summaryCard}>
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
        </Card>

        <Text style={styles.sectionTitle}>Today's Meals</Text>
        {meals.map((meal, idx) => (
          <Card key={idx} style={styles.mealCard}>
            <View style={styles.mealIconBox}><Text style={styles.mealIcon}>{meal.icon}</Text></View>
            <View style={styles.mealInfo}>
              <View style={styles.mealHeader}>
                <Text style={styles.mealTitle}>{meal.title}</Text>
                <Text style={styles.mealTime}>{meal.time}</Text>
              </View>
              <Text style={styles.mealItems}>{meal.items}</Text>
              <Text style={styles.mealCals}>{meal.cals} kcal</Text>
            </View>
          </Card>
        ))}

        <Button 
          title="+ Add Meal" 
          onPress={() => {}} 
          style={{ marginTop: 16, marginBottom: 16 }}
        />
        <Button 
          title="🤖 Generate AI Diet Plan" 
          variant="outline" 
          onPress={() => {}} 
        />
        <View style={{ height: 40 }} />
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

  summaryCard: { 
    backgroundColor: theme.colors.slate[800], 
    padding: 24, 
    marginBottom: 32, 
    borderWidth: 0
  },
  summaryTitle: { color: theme.colors.slate[300], fontSize: 14, fontWeight: '600', marginBottom: 12 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 },
  calsText: { color: theme.colors.white, fontSize: 28, fontWeight: '800' },
  calsLabel: { color: theme.colors.slate[300], fontSize: 14 },
  macros: { flexDirection: 'row', gap: 8 },
  macroText: { color: theme.colors.slate[100], fontSize: 12, fontWeight: '700', backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  progressBarBg: { height: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4 },
  progressBarFill: { height: '100%', backgroundColor: theme.colors.green[500], borderRadius: 4 },

  sectionTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 16 },
  mealCard: { flexDirection: 'row', padding: 16, marginBottom: 16, alignItems: 'center' },
  mealIconBox: { width: 56, height: 56, borderRadius: 16, backgroundColor: theme.colors.green[50], alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  mealIcon: { fontSize: 24 },
  mealInfo: { flex: 1 },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  mealTitle: { fontSize: 16, fontWeight: '800', color: theme.colors.textPrimary },
  mealTime: { fontSize: 12, color: theme.colors.textSecondary, fontWeight: '600' },
  mealItems: { fontSize: 14, color: theme.colors.textSecondary, marginBottom: 4 },
  mealCals: { fontSize: 13, color: theme.colors.green[600], fontWeight: '700' },
});
