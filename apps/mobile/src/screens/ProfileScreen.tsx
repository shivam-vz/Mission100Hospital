import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ImageBackground, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { logout } from '../store/slices/authSlice';
import { clearTokens, api } from '../services/api';

export default function ProfileScreen({ navigation }: any) {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      console.log('Logout API failed', e);
    }
    await clearTokens();
    dispatch(logout());
  };

  return (
    <ScrollView style={styles.container}>
      <ImageBackground
        source={require('../../assets/health_banner.png')}
        style={styles.headerBackground}
        imageStyle={{ opacity: 0.9 }}
      >
        <View style={styles.overlay}>
          <View style={styles.avatarContainer}>
            <Image
              source={require('../../assets/patient_avatar.png')}
              style={styles.avatar}
            />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>✓ Verified</Text>
            </View>
          </View>
          <Text style={styles.name}>{user ? `${user.profile?.firstName || ''} ${user.profile?.lastName || ''}`.trim() : 'Loading...'}</Text>
          <Text style={styles.email}>{user?.email || ''}</Text>
        </View>
      </ImageBackground>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Account Settings</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrapper, { backgroundColor: '#E0F2FE' }]}><Text style={styles.icon}>👤</Text></View>
              <Text style={styles.rowText}>Personal Information</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrapper, { backgroundColor: '#F0FDF4' }]}><Text style={styles.icon}>📋</Text></View>
              <Text style={styles.rowText}>Medical History</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrapper, { backgroundColor: '#FEF3C7' }]}><Text style={styles.icon}>🛡️</Text></View>
              <Text style={styles.rowText}>Insurance Details</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrapper, { backgroundColor: '#FEE2E2' }]}><Text style={styles.icon}>🆘</Text></View>
              <Text style={styles.rowText}>Emergency Contacts</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.row, { borderBottomWidth: 0 }]}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrapper, { backgroundColor: '#F1F5F9' }]}><Text style={styles.icon}>⚙️</Text></View>
              <Text style={styles.rowText}>Settings</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.editProfileBtn}>
          <Text style={styles.editProfileText}>Edit Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  headerBackground: { width: '100%', backgroundColor: '#1B365D', paddingBottom: 40 },
  overlay: { alignItems: 'center', paddingTop: 60, backgroundColor: 'rgba(27, 54, 93, 0.4)' },
  avatarContainer: { position: 'relative', marginBottom: 16 },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 4, borderColor: '#FFFFFF' },
  badge: { position: 'absolute', bottom: -10, alignSelf: 'center', backgroundColor: '#10B981', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, borderWidth: 2, borderColor: '#FFF' },
  badgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  name: { fontSize: 26, fontWeight: '800', color: '#FFFFFF', marginBottom: 4 },
  email: { fontSize: 16, color: '#E2E8F0', marginBottom: 20 },
  content: { marginTop: -20, paddingHorizontal: 24 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#64748B', textTransform: 'uppercase', marginBottom: 16, marginTop: 24, letterSpacing: 1 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2, borderWidth: 1, borderColor: '#F1F5F9' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  rowLeft: { flexDirection: 'row', alignItems: 'center' },
  iconWrapper: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  icon: { fontSize: 20 },
  rowText: { fontSize: 16, color: '#0F172A', fontWeight: '700' },
  chevron: { fontSize: 24, color: '#CBD5E1', paddingRight: 8 },
  editProfileBtn: { marginTop: 24, padding: 16, backgroundColor: '#20B2AA', borderRadius: 20, alignItems: 'center' },
  editProfileText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  logoutButton: { marginTop: 16, padding: 16, backgroundColor: '#FEF2F2', borderRadius: 20, alignItems: 'center', borderWidth: 1, borderColor: '#FECACA', marginBottom: 40 },
  logoutText: { color: '#EF4444', fontSize: 16, fontWeight: '800' },
});
