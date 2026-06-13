import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Image, ScrollView, ActivityIndicator } from 'react-native';
import { api } from '../services/api';

interface Slot {
  time: string;
  available: boolean;
  type: string;
}

export default function BookingScreen({ route, navigation }: any) {
  const { doctorId, name, image, specialty, doctor } = route.params || {};
  const [step, setStep] = useState(1); // 1: Date, 2: Time, 3: Payment, 4: Confirmed
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotData, setSlotData] = useState<Slot[]>([]);
  const [appointmentId, setAppointmentId] = useState<string | null>(null);

  // Generate 7 dates starting from today
  const generateDates = () => {
    const dates: { label: string; value: string }[] = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const value = `${yyyy}-${mm}-${dd}`;
      const isToday = i === 0;
      const isTomorrow = i === 1;
      const label = isToday ? 'Today' : isTomorrow ? 'Tomorrow' : d.toLocaleDateString('default', { month: 'short', day: 'numeric' });
      dates.push({ label, value });
    }
    return dates;
  };

  const dates = generateDates();

  // Fetch available slots when date is selected
  const fetchSlots = useCallback(async (dateVal: string) => {
    setSlotsLoading(true);
    setSelectedSlot(null);
    try {
      const res = await api.get(`/doctors/${doctorId}/slots?date=${dateVal}`);
      if (res.data.success) {
        setSlotData(res.data.data?.slots || []);
      } else {
        setSlotData([]);
      }
    } catch (e: any) {
      console.log('Failed to fetch slots', e);
      setSlotData([]);
    } finally {
      setSlotsLoading(false);
    }
  }, [doctorId]);

  useEffect(() => {
    if (selectedDate) {
      fetchSlots(selectedDate);
    }
  }, [selectedDate, fetchSlots]);

  // Only show available slots
  const availableSlots = slotData.filter((s) => s.available);

  const handlePayment = async () => {
    if (!selectedDate || !selectedSlot) return;
    setLoading(true);
    try {
      // Step 1: Book the appointment
      const apptRes = await api.post('/appointments', {
        doctorId,
        date: selectedDate,
        startTime: selectedSlot,
        type: 'ONLINE',
        reason: 'General Consultation',
      });

      if (!apptRes.data.success) {
        Alert.alert('Booking Failed', apptRes.data.error || 'Could not book appointment.');
        return;
      }

      const newApptId = apptRes.data.data._id;
      setAppointmentId(newApptId);
      const fee = doctor?.consultationFee || 500;

      // Step 2: Create Razorpay order
      const orderRes = await api.post('/payments/create-order', {
        appointmentId: newApptId,
        amount: fee,
      });

      if (!orderRes.data.success) {
        Alert.alert('Payment Failed', orderRes.data.error || 'Could not create payment order.');
        return;
      }

      // Step 3: Verify payment (simulate for test/demo — in production this is done via Razorpay SDK callback)
      const verifyRes = await api.post('/payments/verify', {
        appointmentId: newApptId,
        razorpayOrderId: orderRes.data.data.razorpayOrderId || orderRes.data.data.orderId,
        razorpayPaymentId: `pay_test_${Date.now()}`,
        razorpaySignature: 'test_signature_demo',
      });

      if (verifyRes.data.success) {
        setStep(4);
      } else {
        Alert.alert('Verification Failed', verifyRes.data.error || 'Payment verification failed.');
      }
    } catch (error: any) {
      Alert.alert('Booking Failed', error.response?.data?.error || error.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {[1, 2, 3].map((s) => (
        <View key={s} style={[styles.stepDot, step >= s ? styles.stepDotActive : null]} />
      ))}
    </View>
  );

  if (step === 4) {
    return (
      <View style={styles.containerCenter}>
        <Text style={{ fontSize: 60, marginBottom: 24 }}>🎉</Text>
        <Text style={styles.successTitle}>Booking Confirmed!</Text>
        <Text style={styles.successSubtitle}>
          Your appointment with {name || 'the doctor'} is scheduled for {selectedDate} at {selectedSlot}.
        </Text>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => navigation.navigate('Appts')}
        >
          <Text style={styles.primaryBtnText}>View Appointments</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => (step > 1 ? setStep(step - 1) : navigation.goBack())}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Book Appointment</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content}>
        {renderStepIndicator()}

        <View style={styles.docSummaryCard}>
          {image && <Image source={image} style={styles.avatar} />}
          <View style={styles.docInfo}>
            <Text style={styles.subtitle}>{name || 'Doctor'}</Text>
            <Text style={styles.specialty}>{specialty || 'Specialist'}</Text>
          </View>
        </View>

        {step === 1 && (
          <View>
            <Text style={styles.sectionTitle}>Select Date</Text>
            <View style={styles.gridContainer}>
              {dates.map((date) => (
                <TouchableOpacity
                  key={date.value}
                  style={[styles.gridItem, selectedDate === date.value && styles.gridItemSelected]}
                  onPress={() => setSelectedDate(date.value)}
                >
                  <Text style={[styles.gridText, selectedDate === date.value && styles.gridTextSelected]}>
                    {date.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={[styles.primaryBtn, !selectedDate && styles.btnDisabled]}
              onPress={() => setStep(2)}
              disabled={!selectedDate}
            >
              <Text style={styles.primaryBtnText}>Continue</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 2 && (
          <View>
            <Text style={styles.sectionTitle}>Select Time Slot</Text>
            {slotsLoading ? (
              <ActivityIndicator size="large" color="#20B2AA" style={{ marginVertical: 32 }} />
            ) : availableSlots.length === 0 ? (
              <View style={styles.emptySlotContainer}>
                <Text style={styles.emptySlotText}>
                  {slotData.length === 0
                    ? 'No slots available for this date. Try another day.'
                    : 'All slots are booked for this date. Try another day.'}
                </Text>
              </View>
            ) : (
              <View style={styles.gridContainer}>
                {availableSlots.map((slot) => (
                  <TouchableOpacity
                    key={slot.time}
                    style={[styles.gridItem, selectedSlot === slot.time && styles.gridItemSelected]}
                    onPress={() => setSelectedSlot(slot.time)}
                  >
                    <Text style={[styles.gridText, selectedSlot === slot.time && styles.gridTextSelected]}>
                      {slot.time}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            <TouchableOpacity
              style={[styles.primaryBtn, !selectedSlot && styles.btnDisabled]}
              onPress={() => setStep(3)}
              disabled={!selectedSlot}
            >
              <Text style={styles.primaryBtnText}>Continue</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 3 && (
          <View>
            <Text style={styles.sectionTitle}>Payment Summary</Text>
            <View style={styles.receiptCard}>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Consultation Fee</Text>
                <Text style={styles.receiptValue}>₹{doctor?.consultationFee || 500}</Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Platform Fee</Text>
                <Text style={styles.receiptValue}>₹20</Text>
              </View>
              <View style={[styles.receiptRow, styles.receiptTotal]}>
                <Text style={styles.receiptTotalLabel}>Total Amount</Text>
                <Text style={styles.receiptTotalValue}>₹{(doctor?.consultationFee || 500) + 20}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handlePayment}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryBtnText}>Confirm & Pay</Text>}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  containerCenter: { flex: 1, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center', padding: 24 },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, paddingTop: 60, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  backBtn: { fontSize: 16, color: '#3B82F6', fontWeight: '600' },
  appBarTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  content: { padding: 24 },

  stepIndicator: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 24 },
  stepDot: { width: 30, height: 6, borderRadius: 3, backgroundColor: '#E2E8F0' },
  stepDotActive: { backgroundColor: '#20B2AA' },

  docSummaryCard: { flexDirection: 'row', backgroundColor: '#fff', padding: 20, borderRadius: 20, marginBottom: 32, borderWidth: 1, borderColor: '#F1F5F9' },
  avatar: { width: 60, height: 60, borderRadius: 30, marginRight: 16 },
  docInfo: { justifyContent: 'center' },
  subtitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  specialty: { fontSize: 14, color: '#64748B', marginTop: 4 },

  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 16 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 40 },
  gridItem: { width: '48%', paddingVertical: 16, backgroundColor: '#fff', borderRadius: 16, borderWidth: 2, borderColor: '#E2E8F0', alignItems: 'center' },
  gridItemSelected: { backgroundColor: '#20B2AA', borderColor: '#20B2AA' },
  gridText: { color: '#475569', fontSize: 15, fontWeight: '700' },
  gridTextSelected: { color: '#fff' },

  emptySlotContainer: { backgroundColor: '#FFF', padding: 32, borderRadius: 16, alignItems: 'center', marginBottom: 40, borderWidth: 1, borderColor: '#F1F5F9' },
  emptySlotText: { color: '#64748B', fontSize: 15, textAlign: 'center', lineHeight: 22 },

  receiptCard: { backgroundColor: '#FFF', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 32 },
  receiptRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  receiptLabel: { color: '#64748B', fontSize: 15 },
  receiptValue: { color: '#0F172A', fontSize: 15, fontWeight: '600' },
  receiptTotal: { borderTopWidth: 1, borderTopColor: '#E2E8F0', paddingTop: 16, marginTop: 4, marginBottom: 0 },
  receiptTotalLabel: { color: '#0F172A', fontSize: 16, fontWeight: '800' },
  receiptTotalValue: { color: '#20B2AA', fontSize: 20, fontWeight: '800' },

  primaryBtn: { backgroundColor: '#20B2AA', padding: 18, borderRadius: 16, alignItems: 'center', width: '100%' },
  btnDisabled: { backgroundColor: '#CBD5E1' },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  successTitle: { fontSize: 24, fontWeight: '800', color: '#0F172A', marginBottom: 12 },
  successSubtitle: { fontSize: 15, color: '#64748B', textAlign: 'center', marginBottom: 40, lineHeight: 22 },
});
