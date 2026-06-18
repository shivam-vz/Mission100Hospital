import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, TextInput, SafeAreaView, Platform, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setAuth, logout } from '../store/slices/authSlice';
import { clearTokens, api } from '../services/api';

const BLOOD_GROUPS = ['A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE'];
const GENDERS = ['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'];

export default function ProfileScreen({ navigation }: any) {
  const { user, accessToken } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const profile = user?.profile;
  const firstName = profile?.firstName || '';
  const lastName = profile?.lastName || '';
  const displayName = firstName ? `${firstName} ${lastName}`.trim().toUpperCase() : user?.email?.split('@')[0].toUpperCase() || 'USER';

  const [form, setForm] = useState({
    firstName: profile?.firstName || '',
    lastName: profile?.lastName || '',
    phone: (user as any)?.phone || '',
    bloodGroup: profile?.bloodGroup || '',
    gender: profile?.gender || '',
    height: profile?.height?.toString() || '',
    weight: profile?.weight?.toString() || '',
    address: profile?.address || '',
    city: profile?.city || '',
    state: profile?.state || '',
    pincode: profile?.pincode || '',
    emergencyContact: profile?.emergencyContact || '',
    emergencyPhone: profile?.emergencyPhone || '',
  });

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      console.log('Logout API failed', e);
    }
    await clearTokens();
    dispatch(logout());
  };

  const handleEdit = () => {
    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload: any = {
        firstName: form.firstName,
        lastName: form.lastName,
        gender: form.gender || undefined,
        bloodGroup: form.bloodGroup || undefined,
        address: form.address || undefined,
        city: form.city || undefined,
        state: form.state || undefined,
        pincode: form.pincode || undefined,
        emergencyContact: form.emergencyContact || undefined,
        emergencyPhone: form.emergencyPhone || undefined,
      };
      if (form.height) payload.height = Number(form.height);
      if (form.weight) payload.weight = Number(form.weight);

      await api.put('/users/profile', payload);
      
      // Refresh user data
      const meRes = await api.get('/auth/me');
      if (meRes.data && meRes.data.data) {
        dispatch(setAuth({ user: meRes.data.data, accessToken: accessToken as string }));
      }
      
      Alert.alert('Success', 'Profile updated successfully!');
      setEditing(false);
    } catch (err) {
      console.error('Failed to update profile:', err);
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const renderInput = (label: string, value: string, field: string, placeholder?: string, keyboardType: any = 'default') => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={(text) => setForm(prev => ({ ...prev, [field]: text }))}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        keyboardType={keyboardType}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* ═══════════════════════════════════════
            HEADER AREA
            ═══════════════════════════════════════ */}
        <View style={styles.header}>
          {/* Top Logo & Bell */}
          <View style={styles.topRow}>
            <View style={styles.logoWrap}>
              <Text style={{ color: '#E02424', fontSize: 20 }}>🏥</Text>
              <Text style={styles.logoText}>MISSION100</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Home')} style={styles.bellBtn}>
              <Text style={{ fontSize: 22, color: '#4B5563' }}>🔔</Text>
              <View style={styles.bellDot} />
            </TouchableOpacity>
          </View>

          {/* Profile Identity */}
          <View style={styles.identityRow}>
            <View style={styles.avatarHalo}>
              <Image 
                source={profile?.avatarUrl ? { uri: profile.avatarUrl } : require('../../assets/user-avatar.png')} 
                style={styles.avatar} 
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.displayName}>{displayName}</Text>
              <Text style={styles.emailText}>{user?.email}</Text>
            </View>
          </View>

          {/* Edit/Save Buttons */}
          {!editing ? (
            <TouchableOpacity style={styles.editBtn} onPress={handleEdit}>
              <Text style={styles.editBtnText}>Edit Profile</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Changes'}</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ─── EDIT FORM ─── */}
          {editing && (
            <View style={styles.formCard}>
              <Text style={styles.formSectionTitle}>Personal Information</Text>
              <View style={styles.formRow}>
                <View style={{ flex: 1, marginRight: 6 }}>{renderInput('First Name', form.firstName, 'firstName', 'First name')}</View>
                <View style={{ flex: 1, marginLeft: 6 }}>{renderInput('Last Name', form.lastName, 'lastName', 'Last name')}</View>
              </View>
              <View style={styles.formRow}>
                <View style={{ flex: 1, marginRight: 6 }}>{renderInput('Gender', form.gender, 'gender', 'e.g. MALE')}</View>
                <View style={{ flex: 1, marginLeft: 6 }}>{renderInput('Blood Group', form.bloodGroup, 'bloodGroup', 'e.g. O_POSITIVE')}</View>
              </View>
              <View style={styles.formRow}>
                <View style={{ flex: 1, marginRight: 6 }}>{renderInput('Height (cm)', form.height, 'height', 'e.g. 170', 'numeric')}</View>
                <View style={{ flex: 1, marginLeft: 6 }}>{renderInput('Weight (kg)', form.weight, 'weight', 'e.g. 65', 'numeric')}</View>
              </View>
              <View style={styles.formRow}>
                <View style={{ flex: 1 }}>{renderInput('Phone', form.phone, 'phone', '+91...', 'phone-pad')}</View>
              </View>

              <Text style={[styles.formSectionTitle, { marginTop: 20 }]}>Address</Text>
              {renderInput('Address', form.address, 'address', 'Street address')}
              <View style={styles.formRow}>
                <View style={{ flex: 1, marginRight: 4 }}>{renderInput('City', form.city, 'city', 'City')}</View>
                <View style={{ flex: 1, marginHorizontal: 4 }}>{renderInput('State', form.state, 'state', 'State')}</View>
                <View style={{ flex: 1, marginLeft: 4 }}>{renderInput('Pincode', form.pincode, 'pincode', '6 digits', 'numeric')}</View>
              </View>

              <Text style={[styles.formSectionTitle, { marginTop: 20 }]}>Emergency Contact</Text>
              <View style={styles.formRow}>
                <View style={{ flex: 1, marginRight: 6 }}>{renderInput('Contact Name', form.emergencyContact, 'emergencyContact', 'Name')}</View>
                <View style={{ flex: 1, marginLeft: 6 }}>{renderInput('Contact Phone', form.emergencyPhone, 'emergencyPhone', '+91...', 'phone-pad')}</View>
              </View>
            </View>
          )}

          {/* ═══════════════════════════════════════
              PREMIUM CARDS (only when not editing)
              ═══════════════════════════════════════ */}
          {!editing && (
            <View style={styles.cardsContainer}>
              {/* Card 1: Medical History */}
              <TouchableOpacity style={styles.premiumCard} onPress={() => navigation.navigate('Records')}>
                <View style={styles.cardLeft}>
                  <View style={styles.iconWrapBlue}><Text style={{ fontSize: 20 }}>📋</Text></View>
                  <Text style={styles.cardTitleTeal}>Medical History</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>

              {/* Card 2: Prescriptions */}
              <TouchableOpacity style={styles.premiumCard} onPress={() => navigation.navigate('Consult', { screen: 'Prescription' })}>
                <View style={styles.cardLeft}>
                  <View style={styles.iconWrapBlue}><Text style={{ fontSize: 20 }}>💊</Text></View>
                  <Text style={styles.cardTitleTeal}>Prescriptions</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                   <Text style={{ fontSize: 10, fontWeight: '900', color: '#38BDF8', marginRight: 4 }}>Rx</Text>
                   <Text style={styles.chevron}>›</Text>
                </View>
              </TouchableOpacity>

              {/* Card 3: Health Hub */}
              <TouchableOpacity style={[styles.premiumCard, { borderColor: 'rgba(234,179,8,0.4)', shadowColor: 'rgba(234,179,8,0.3)' }]} onPress={() => navigation.navigate('MainApp', { screen: 'Health Feed' })}>
                <View style={styles.cardLeft}>
                  <View style={styles.iconWrapBlue}><Text style={{ fontSize: 20 }}>❤️</Text></View>
                  <Text style={styles.cardTitleTeal}>Health Hub</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ fontSize: 9, color: '#64748B' }}>Blood Pressure</Text>
                    <Text style={{ fontSize: 12, fontWeight: '800', color: '#0F766E' }}>120/80</Text>
                  </View>
                  <View style={styles.healthScore}><Text style={{ fontSize: 10, fontWeight: '800', color: '#111827' }}>85</Text></View>
                </View>
              </TouchableOpacity>

              {/* Card 4: Privacy & Security */}
              <TouchableOpacity style={styles.premiumCard}>
                <View style={styles.cardLeft}>
                  <View style={styles.iconWrapBlue}><Text style={{ fontSize: 20 }}>🔒</Text></View>
                  <Text style={styles.cardTitleTeal}>Privacy & Security</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ═══════════════════════════════════════
              ACCOUNT & MORE
              ═══════════════════════════════════════ */}
          {!editing && (
            <>
              <Text style={styles.sectionHeading}>Account & More</Text>
              <View style={styles.menuContainer}>
                <TouchableOpacity style={styles.menuItem}>
                  <View style={styles.menuIconWrapBlue}><Text style={{ fontSize: 18 }}>🎧</Text></View>
                  <Text style={styles.menuItemText}>Help & Support</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.menuItem}>
                  <View style={styles.menuIconWrapBlue}><Text style={{ fontSize: 18 }}>📄</Text></View>
                  <Text style={styles.menuItemText}>Terms & Conditions</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.menuItem, { borderBottomWidth: 0 }]} onPress={handleLogout}>
                  <View style={styles.menuIconWrapRed}><Text style={{ fontSize: 18 }}>🚪</Text></View>
                  <Text style={[styles.menuItemText, { color: '#EF4444' }]}>Logout</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 10 : 30, paddingBottom: 16 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  logoWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logoText: { fontSize: 19, fontWeight: '900', letterSpacing: -0.5, color: '#111827' },
  bellBtn: { position: 'relative' },
  bellDot: { position: 'absolute', top: 2, right: 3, width: 8, height: 8, backgroundColor: '#EF4444', borderRadius: 4, borderWidth: 2, borderColor: '#F8FAFC' },
  identityRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 24 },
  avatarHalo: { width: 64, height: 64, borderRadius: 32, padding: 3, backgroundColor: '#F59E0B', shadowColor: '#F59E0B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 15, elevation: 8 },
  avatar: { width: '100%', height: '100%', borderRadius: 32, borderWidth: 2, borderColor: '#FFF' },
  displayName: { fontSize: 24, fontWeight: '900', color: '#111827', marginBottom: 2 },
  emailText: { fontSize: 13, color: '#64748B' },
  editBtn: { width: '100%', backgroundColor: '#2563EB', paddingVertical: 14, borderRadius: 24, alignItems: 'center', shadowColor: '#2563EB', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 6, marginBottom: 32 },
  editBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  actionRow: { flexDirection: 'row', gap: 12, marginBottom: 32 },
  cancelBtn: { flex: 1, backgroundColor: '#F1F5F9', paddingVertical: 14, borderRadius: 24, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' },
  cancelBtnText: { color: '#475569', fontSize: 15, fontWeight: '700' },
  saveBtn: { flex: 2, backgroundColor: '#10B981', paddingVertical: 14, borderRadius: 24, alignItems: 'center', shadowColor: '#10B981', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 6 },
  saveBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  
  formCard: { backgroundColor: '#FFF', borderRadius: 20, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 15, elevation: 2, marginBottom: 32 },
  formSectionTitle: { fontSize: 16, fontWeight: '800', color: '#111827', marginBottom: 16 },
  formRow: { flexDirection: 'row', marginBottom: 12 },
  inputContainer: { marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '700', color: '#64748B', textTransform: 'uppercase', marginBottom: 4, letterSpacing: 0.5 },
  input: { width: '100%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', backgroundColor: '#F8FAFC', color: '#111827', fontSize: 15 },
  
  cardsContainer: { marginBottom: 40, gap: 16 },
  premiumCard: { backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 30, paddingHorizontal: 20, paddingVertical: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(234,179,8,0.2)', shadowColor: '#EAB308', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 20, elevation: 4 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  iconWrapBlue: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#ECFEFF', alignItems: 'center', justifyContent: 'center' },
  cardTitleTeal: { fontSize: 16, fontWeight: '700', color: '#0F766E' },
  chevron: { fontSize: 24, color: '#94A3B8' },
  healthScore: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#22C55E', borderTopColor: '#EF4444', borderRightColor: '#F59E0B', alignItems: 'center', justifyContent: 'center' },
  
  sectionHeading: { fontSize: 18, fontWeight: '800', color: '#111827', marginBottom: 16, paddingLeft: 8 },
  menuContainer: { backgroundColor: '#FFF', borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 15, elevation: 2 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  menuIconWrapBlue: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  menuIconWrapRed: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FEF2F2', alignItems: 'center', justifyContent: 'center' },
  menuItemText: { fontSize: 16, fontWeight: '600', color: '#111827' }
});
