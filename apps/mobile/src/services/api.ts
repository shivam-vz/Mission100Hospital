import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const getBaseUrl = () => {
  // Priority: EXPO_PUBLIC_ env variable > env variable from EAS Build > expo-constants extra > platform default
  const expoPublicUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (expoPublicUrl) return expoPublicUrl;

  const envUrl = process.env.API_BASE_URL;
  if (envUrl) return envUrl;

  const extraUrl = Constants.expoConfig?.extra?.apiBaseUrl;
  if (extraUrl) return extraUrl;

  // Fallback for local development (Using your Mac's local IP address)
  // This allows physical devices on the same WiFi to connect to the backend
  if (Platform.OS === 'android') {
    // If using an emulator you can keep 10.0.2.2, but 192.168.1.2 works for both emulators and real devices
    return 'https://mission100hospital.onrender.com/api';
  }
  return 'https://mission100hospital.onrender.com/api';
};

export const api = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // 15 second timeout for production
});

api.interceptors.request.use(
  async (config) => {
    let token: string | null = null;
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        token = localStorage.getItem('accessToken');
      }
    } else {
      const SecureStore = require('expo-secure-store');
      token = await SecureStore.getItemAsync('accessToken');
    }
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    // If 401 and haven't retried yet, try refreshing the token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        let refreshToken: string | null = null;
        if (Platform.OS === 'web') {
          if (typeof window !== 'undefined') {
            refreshToken = localStorage.getItem('refreshToken');
          }
        } else {
          const SecureStore = require('expo-secure-store');
          refreshToken = await SecureStore.getItemAsync('refreshToken');
        }
        if (refreshToken) {
          const response = await axios.post(`${getBaseUrl()}/auth/refresh-token`, {
            refreshToken,
          });
          if (response.data.success) {
            const { accessToken } = response.data.data;
            // Store new token
            if (Platform.OS === 'web') {
              if (typeof window !== 'undefined') {
                localStorage.setItem('accessToken', accessToken);
              }
            } else {
              const SecureStore = require('expo-secure-store');
              await SecureStore.setItemAsync('accessToken', accessToken);
            }
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return api(originalRequest);
          }
        }
      } catch (refreshError) {
        // Refresh failed - redirect to login
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export async function clearTokens(): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  } else {
    const SecureStore = require('expo-secure-store');
    await SecureStore.deleteItemAsync('accessToken');
    await SecureStore.deleteItemAsync('refreshToken');
  }
}
