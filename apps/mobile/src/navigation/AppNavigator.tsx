import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, Text, Platform } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setAuth, logout } from '../store/slices/authSlice';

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
import { api } from '../services/api';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const ConsultStack = createStackNavigator();
const WellnessStack = createStackNavigator();

function HomeIcon({ color }: { color: string }) { return <Text style={{ fontSize: 20, color }}>🏠</Text>; }
function ProfileIcon({ color }: { color: string }) { return <Text style={{ fontSize: 20, color }}>👤</Text>; }
function DocIcon({ color }: { color: string }) { return <Text style={{ fontSize: 20, color }}>🩺</Text>; }
function WellnessIcon({ color }: { color: string }) { return <Text style={{ fontSize: 20, color }}>🌿</Text>; }
function RecordIcon({ color }: { color: string }) { return <Text style={{ fontSize: 20, color }}>📋</Text>; }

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
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#20B2AA', // Green
        tabBarInactiveTintColor: '#94a3b8',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e2e8f0',
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
      }}
    >
      <Tab.Screen name="Home" component={DashboardScreen} options={{ tabBarIcon: ({ color }) => <HomeIcon color={color} /> }} />
      <Tab.Screen name="Consult" component={ConsultFlow} options={{ tabBarIcon: ({ color }) => <DocIcon color={color} /> }} />
      <Tab.Screen name="Wellness" component={WellnessFlow} options={{ tabBarIcon: ({ color }) => <WellnessIcon color={color} /> }} />
      <Tab.Screen name="Records" component={MedicalRecordsScreen} options={{ tabBarIcon: ({ color }) => <RecordIcon color={color} /> }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: ({ color }) => <ProfileIcon color={color} /> }} />
    </Tab.Navigator>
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
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
            <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />
          </>
        ) : (
          <Stack.Screen name="MainApp" component={MainTabNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
