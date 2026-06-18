import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, Text, Platform, Modal, TouchableOpacity, StyleSheet, Linking, Animated } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setAuth, logout } from '../store/slices/authSlice';
import { theme } from '../theme/colors';

import LandingScreen from '../screens/LandingScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import OTPVerificationScreen from '../screens/OTPVerificationScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ProfileScreen from '../screens/ProfileScreen';
import DoctorsListScreen from '../screens/DoctorsListScreen';
import DoctorDetailScreen from '../screens/DoctorDetailScreen';
import BookingScreen from '../screens/BookingScreen';
import AppointmentsListScreen from '../screens/AppointmentsListScreen';
import VideoCallScreen from '../screens/VideoCallScreen';
import AIChatScreen from '../screens/AIChatScreen';
import MedicalRecordsScreen from '../screens/MedicalRecordsScreen';
import AISymptomScreen from '../screens/AISymptomScreen';
import PrescriptionScreen from '../screens/PrescriptionScreen';
import WellnessDashboardScreen from '../screens/WellnessDashboardScreen';
import FitnessScreen from '../screens/FitnessScreen';
import DietScreen from '../screens/DietScreen';
import HappinessScreen from '../screens/HappinessScreen';
import AyurvedaScreen from '../screens/AyurvedaScreen';
import LongevityScreen from '../screens/LongevityScreen';
import HealthFeedScreen from '../screens/HealthFeedScreen';
import { api } from '../services/api';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const ConsultStack = createStackNavigator();
const WellnessStack = createStackNavigator();

function HomeIcon({ color }: { color: string }) { return <Text style={{ fontSize: 20, color }}>🏠</Text>; }
function ApptIcon({ color }: { color: string }) { return <Text style={{ fontSize: 20, color }}>📅</Text>; }
function AIIcon({ color }: { color: string }) { return <Text style={{ fontSize: 20, color }}>🤖</Text>; }
function HealthIcon({ color }: { color: string }) { return <Text style={{ fontSize: 20, color }}>🌿</Text>; }

function SOSButton({ onPress }: { onPress: () => void }) {
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.1, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
      ])
    ).start();
  }, [pulseAnim]);

  return (
    <TouchableOpacity onPress={onPress} style={{ top: -20, justifyContent: 'center', alignItems: 'center' }}>
      <Animated.View style={{
        width: 56, height: 56, borderRadius: 28,
        backgroundColor: '#DC2626',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 3, borderColor: '#FFFFFF',
        shadowColor: '#DC2626', shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.45, shadowRadius: 16, elevation: 8,
        transform: [{ scale: pulseAnim }]
      }}>
        <Text style={{ fontSize: 22, color: '#FFF' }}>🆘</Text>
      </Animated.View>
      <Text style={{ color: '#DC2626', fontSize: 10, fontWeight: '800', marginTop: 4 }}>SOS</Text>
    </TouchableOpacity>
  );
}

function SOSModal({ visible, onClose }: { visible: boolean, onClose: () => void }) {
  const emergencyActions = [
    { id: 'ambulance', icon: '🚑', label: 'Call Ambulance', desc: 'Dial 108 for emergency', color: '#DC2626', bg: '#FEF2F2', phone: '108' },
    { id: 'hospital', icon: '🏥', label: 'Find Hospital', desc: 'Locate near you', color: '#059669', bg: '#ECFDF5', url: 'https://www.google.com/maps/search/hospitals+near+me' },
    { id: 'firstaid', icon: '💊', label: 'First Aid Guide', desc: 'Quick reference', color: '#0891B2', bg: '#ECFEFF', url: 'https://www.redcross.org/take-a-class/first-aid/first-aid-steps' },
    { id: 'emergency-contact', icon: '📞', label: 'Call Contact', desc: 'Emergency contact', color: '#BE123C', bg: '#FFF1F2', phone: '' },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: Platform.OS === 'ios' ? 34 : 24 }}>
          <View style={{ backgroundColor: '#DC2626', padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={{ fontSize: 24 }}>🆘</Text>
              <View>
                <Text style={{ color: '#FFF', fontSize: 18, fontWeight: '900' }}>Emergency SOS</Text>
                <Text style={{ color: '#FFF', fontSize: 12, opacity: 0.85 }}>Choose the help you need</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#FFF', fontSize: 16 }}>✕</Text>
            </TouchableOpacity>
          </View>
          <View style={{ padding: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
            {emergencyActions.map(item => (
              <TouchableOpacity key={item.id} style={{ width: '48%', backgroundColor: item.bg, padding: 16, borderRadius: 16, alignItems: 'center', gap: 8 }}
                onPress={() => {
                  if (item.phone !== undefined) {
                    Linking.openURL(`tel:${item.phone}`);
                  } else if (item.url) {
                    Linking.openURL(item.url);
                  }
                  onClose();
                }}>
                <Text style={{ fontSize: 32 }}>{item.icon}</Text>
                <Text style={{ fontSize: 14, fontWeight: '800', color: '#111827', textAlign: 'center' }}>{item.label}</Text>
                <Text style={{ fontSize: 10, color: '#6B7280', textAlign: 'center' }}>{item.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ paddingHorizontal: 16 }}>
            <TouchableOpacity onPress={onClose} style={{ backgroundColor: '#F3F4F6', padding: 16, borderRadius: 14, alignItems: 'center' }}>
              <Text style={{ color: '#6B7280', fontWeight: '700' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function ConsultFlow() {
  return (
    <ConsultStack.Navigator screenOptions={{ headerShown: false }}>
      <ConsultStack.Screen name="DoctorsList" component={DoctorsListScreen} />
      <ConsultStack.Screen name="DoctorDetail" component={DoctorDetailScreen} />
      <ConsultStack.Screen name="Booking" component={BookingScreen} />
      <ConsultStack.Screen name="AppointmentsList" component={AppointmentsListScreen} />
      <ConsultStack.Screen name="VideoCall" component={VideoCallScreen} />
      <ConsultStack.Screen name="AISymptom" component={AISymptomScreen} />
      <ConsultStack.Screen name="Prescription" component={PrescriptionScreen} />
    </ConsultStack.Navigator>
  );
}

function WellnessFlow() {
  return (
    <WellnessStack.Navigator screenOptions={{ headerShown: false }}>
      <WellnessStack.Screen name="WellnessDashboard" component={WellnessDashboardScreen} />
      <WellnessStack.Screen name="Fitness" component={FitnessScreen} />
      <WellnessStack.Screen name="Diet" component={DietScreen} />
      <WellnessStack.Screen name="Happiness" component={HappinessScreen} />
      <WellnessStack.Screen name="Ayurveda" component={AyurvedaScreen} />
      <WellnessStack.Screen name="Longevity" component={LongevityScreen} />
    </WellnessStack.Navigator>
  );
}

function MainTabNavigator() {
  const [sosVisible, setSosVisible] = useState(false);

  return (
    <>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: theme.colors.emerald[600],
          tabBarInactiveTintColor: theme.colors.textTertiary,
          tabBarStyle: {
            backgroundColor: theme.colors.card,
            borderTopColor: theme.colors.borderLight,
            paddingBottom: Platform.OS === 'ios' ? 24 : 8,
            paddingTop: 8,
            height: Platform.OS === 'ios' ? 85 : 70,
            ...theme.shadows.card,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '600',
            marginTop: 4,
          }
        }}
      >
        <Tab.Screen name="Home" component={DashboardScreen} options={{ tabBarLabel: 'Home', tabBarIcon: ({ color }) => <HomeIcon color={color} /> }} />
        <Tab.Screen name="Appointments" component={AppointmentsListScreen} options={{ tabBarLabel: 'Appointments', tabBarIcon: ({ color }) => <ApptIcon color={color} /> }} />
        <Tab.Screen 
          name="SOS" 
          component={View} // Dummy component
          options={{
            tabBarButton: () => <SOSButton onPress={() => setSosVisible(true)} />
          }}
        />
        <Tab.Screen name="AI Assistant" component={AIChatScreen} options={{ tabBarLabel: 'AI Assistant', tabBarIcon: ({ color }) => <AIIcon color={color} /> }} />
        <Tab.Screen name="Health Feed" component={HealthFeedScreen} options={{ tabBarLabel: 'Health Feed', tabBarIcon: ({ color }) => <HealthIcon color={color} /> }} />
      </Tab.Navigator>
      <SOSModal visible={sosVisible} onClose={() => setSosVisible(false)} />
    </>
  );
}

async function getStoredToken(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        return localStorage.getItem('accessToken');
      }
      return null;
    }
    const SecureStore = require('expo-secure-store');
    return await SecureStore.getItemAsync('accessToken');
  } catch {
    return null;
  }
}

export default function AppNavigator() {
  const [isLoading, setIsLoading] = useState(true);
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const dispatch = useDispatch();

  useEffect(() => {
    const initAuth = async () => {
      const token = await getStoredToken();
      if (token) {
        try {
          // Verify token and get user profile
          const res = await api.get('/auth/me');
          if (res.data.success) {
            dispatch(setAuth({ user: res.data.data, accessToken: token }));
          } else {
            dispatch(logout());
          }
        } catch (error) {
          console.error("Token verification failed", error);
          // Don't auto logout on network error, just let interceptor handle it later
          dispatch(setAuth({ user: null, accessToken: token }));
        }
      } else {
        dispatch(logout());
      }
      setIsLoading(false);
    };

    initAuth();
  }, [dispatch]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#ffffff' }}>
        <ActivityIndicator size="large" color="#20B2AA" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Landing" component={LandingScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
            <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="MainApp" component={MainTabNavigator} />
            <Stack.Screen name="Consult" component={ConsultFlow} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Records" component={MedicalRecordsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
