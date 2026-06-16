// ═══════════════════════════════════════════════════
// Mission100 — VideoCall Screen (Zoom Meeting SDK)
// Embedded Zoom meeting via WebView — no external app needed
// ═══════════════════════════════════════════════════

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert,
  ActivityIndicator, Platform,
} from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { api } from '../services/api';

interface VideoCallParams {
  appointmentId: string;
  doctorId: string;
  patientId: string;
  doctorName?: string;
}

interface MeetingConfig {
  meetingNumber: string;
  meetingPassword: string;
  sdkKey: string;
  signature: string;
  userName: string;
  userEmail: string;
  isHost: boolean;
}

export default function VideoCallScreen({ route, navigation }: any) {
  const { appointmentId, doctorId, patientId, doctorName } =
    (route.params || {}) as VideoCallParams;

  const [loading, setLoading] = useState(true);
  const [inCall, setInCall] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [error, setError] = useState<{
    title: string;
    message: string;
    code?: string;
  } | null>(null);
  const [meetingConfig, setMeetingConfig] = useState<MeetingConfig | null>(null);

  const webViewRef = useRef<WebView>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const meetingEndedRef = useRef(false);

  // ─── Setup Zoom Meeting ───
  useEffect(() => {
    const setupMeeting = async () => {
      try {
        // Validate required params
        if (!appointmentId) {
          setError({
            title: 'Missing Information',
            message: 'No appointment ID provided. Please book an appointment first.',
            code: 'MISSING_APPOINTMENT',
          });
          setLoading(false);
          return;
        }

        if (!doctorId || !patientId) {
          setError({
            title: 'Missing Information',
            message: 'Doctor or patient information is missing.',
            code: 'MISSING_PARAMS',
          });
          setLoading(false);
          return;
        }

        // Step 1: Create or fetch the Zoom meeting
        const createRes = await api.post('/zoom/meetings', {
          appointmentId,
          doctorId,
          patientId,
          topic: `Consultation with ${doctorName || 'Doctor'}`,
          duration: 60,
        });

        if (!createRes.data?.success) {
          setError({
            title: 'Meeting Setup Failed',
            message: createRes.data?.error || 'Failed to create the meeting.',
            code: 'CREATE_FAILED',
          });
          setLoading(false);
          return;
        }

        const meeting = createRes.data.data;

        // Step 2: Get join details
        const joinRes = await api.get(`/zoom/meetings/${appointmentId}/join`);

        if (!joinRes.data?.success) {
          setError({
            title: 'Join Failed',
            message: joinRes.data?.error || 'Failed to retrieve meeting join details.',
            code: 'JOIN_FAILED',
          });
          setLoading(false);
          return;
        }

        const joinData = joinRes.data.data;

        setMeetingConfig({
          meetingNumber: joinData.meetingNumber,
          meetingPassword: joinData.meetingPassword,
          sdkKey: joinData.sdkKey,
          signature: joinData.signature,
          userName: joinData.isHost ? 'Doctor' : 'Patient',
          userEmail: joinData.isHost ? 'doctor@mission100.health' : 'patient@mission100.health',
          isHost: joinData.isHost,
        });

        // Step 3: Start the meeting
        await api.post(`/zoom/meetings/${appointmentId}/start`);

        setLoading(false);
      } catch (err: any) {
        console.error('Meeting setup error:', err);

        // Network error
        if (err.code === 'ECONNABORTED' || err.message?.includes('Network') || err.message?.includes('timeout')) {
          setError({
            title: 'Network Failure',
            message: 'Unable to connect to the server. Please check your internet connection and try again.',
            code: 'NETWORK_FAILURE',
          });
        }
        // Auth error
        else if (err.response?.status === 401) {
          setError({
            title: 'Authentication Failed',
            message: 'Your session has expired. Please log in again.',
            code: 'AUTH_FAILURE',
          });
        }
        // Meeting-specific errors
        else if (err.response?.data?.code === 'MEETING_NOT_FOUND') {
          setError({
            title: 'Meeting Not Found',
            message: 'The meeting could not be found. Please contact support.',
            code: 'MEETING_NOT_FOUND',
          });
        } else if (err.response?.data?.code === 'MEETING_CANCELLED') {
          setError({
            title: 'Meeting Cancelled',
            message: 'This meeting has been cancelled.',
            code: 'MEETING_CANCELLED',
          });
        } else if (err.response?.data?.code === 'MEETING_EXPIRED') {
          setError({
            title: 'Meeting Expired',
            message: 'This meeting link has expired. Please book a new appointment.',
            code: 'MEETING_EXPIRED',
          });
        } else {
          setError({
            title: 'Setup Failed',
            message: err.response?.data?.error || err.message || 'An unexpected error occurred.',
            code: 'UNKNOWN',
          });
        }

        setLoading(false);
      }
    };

    setupMeeting();

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [appointmentId, doctorId, patientId]);

  // ─── Timer ───
  const startTimer = useCallback(() => {
    if (timerRef.current) return;
    timerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
    setInCall(true);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // ─── Handle WebView Messages ───
  const handleWebViewMessage = useCallback(
    async (event: WebViewMessageEvent) => {
      try {
        const message = JSON.parse(event.nativeEvent.data);

        switch (message.type) {
          case 'WEBVIEW_READY':
            // Send meeting config to WebView
            if (meetingConfig) {
              const configMsg = JSON.stringify({
                type: 'MEETING_CONFIG',
                config: meetingConfig,
              });
              webViewRef.current?.postMessage(configMsg);
            }
            break;

          case 'MEETING_JOINED':
            startTimer();
            break;

          case 'MEETING_ERROR':
            setError({
              title: message.data?.title || 'Meeting Error',
              message: message.data?.message || 'An error occurred during the meeting.',
              code: 'MEETING_ERROR',
            });
            setInCall(false);
            break;

          case 'END_MEETING':
            await handleEndMeeting();
            break;

          case 'GO_BACK':
            navigation.goBack();
            break;

          default:
            break;
        }
      } catch (e) {
        console.log('WebView message parse error:', e);
      }
    },
    [meetingConfig, appointmentId]
  );

  // ─── End Meeting ───
  const handleEndMeeting = useCallback(async () => {
    if (meetingEndedRef.current) return;
    meetingEndedRef.current = true;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    try {
      if (appointmentId) {
        const res = await api.post(`/zoom/meetings/${appointmentId}/end`);
        if (res.data?.success) {
          console.log('Meeting ended, recording:', res.data?.data?.recordingUrl || 'pending');
        }
      }
    } catch (err: any) {
      console.log('Failed to end meeting:', err.message);
      // Still go back even if the end API fails
    } finally {
      setInCall(false);
      navigation.goBack();
    }
  }, [appointmentId, navigation]);

  // ─── Confirm End Call ───
  const confirmEndCall = useCallback(() => {
    Alert.alert(
      'End Consultation',
      'Are you sure you want to end this consultation? The recording will be saved automatically.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End Call',
          style: 'destructive',
          onPress: handleEndMeeting,
        },
      ]
    );
  }, [handleEndMeeting]);

  // ─── Loading State ───
  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#20B2AA" />
          <Text style={styles.loadingText}>Setting up your consultation...</Text>
          <Text style={styles.loadingSubtext}>Securely connecting to Zoom</Text>
        </View>
      </View>
    );
  }

  // ─── Error State ───
  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>{error.title}</Text>
          <Text style={styles.errorText}>{error.message}</Text>
          {error.code && (
            <Text style={styles.errorCode}>Error Code: {error.code}</Text>
          )}
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.retryBtnText}>Go Back</Text>
          </TouchableOpacity>
          {error.code !== 'MEETING_EXPIRED' && error.code !== 'MEETING_CANCELLED' && (
            <TouchableOpacity
              style={styles.retryOutlineBtn}
              onPress={() => {
                setError(null);
                setLoading(true);
                // Re-run setup by remounting
                navigation.replace('VideoCall', route.params);
              }}
            >
              <Text style={styles.retryOutlineBtnText}>Retry</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  // ─── Active Call with Zoom WebView ───
  return (
    <View style={styles.container}>
      {/* Zoom Meeting WebView */}
      <WebView
        ref={webViewRef}
        source={
          Platform.OS === 'android'
            ? { uri: 'file:///android_asset/zoom-meeting.html' }
            : { uri: 'file:///assets/zoom-meeting.html' }
        }
        style={styles.webview}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled
        domStorageEnabled
        originWhitelist={['*']}
        allowsFullscreenVideo
        onMessage={handleWebViewMessage}
        onError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.error('WebView error:', nativeEvent);
          setError({
            title: 'Loading Failed',
            message: `Failed to load the meeting interface: ${nativeEvent.description}`,
            code: 'WEBVIEW_ERROR',
          });
        }}
        // Allow camera and microphone permissions
        allowFileAccess
        allowUniversalAccessFromFileURLs
        mixedContentMode="always"
        geolocationEnabled={false}
        userAgent="Mozilla/5.0 (Linux; Android 10; Pixel 4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.114 Mobile Safari/537.36"
      />

      {/* Call overlay with timer and end button */}
      {inCall && (
        <View style={styles.callOverlay} pointerEvents="box-none">
          {/* Timer */}
          <View style={styles.callHeader}>
            <View style={styles.timerBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.timerText}>{formatTime(callDuration)}</Text>
            </View>
          </View>

          {/* Bottom controls */}
          <View style={styles.bottomControls}>
            <TouchableOpacity
              style={styles.endCallBtn}
              onPress={confirmEndCall}
            >
              <Text style={styles.endCallIcon}>📞</Text>
              <Text style={styles.endCallLabel}>End</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 16,
    marginTop: 16,
  },
  loadingSubtext: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 8,
  },

  // Error
  errorIcon: { fontSize: 48, marginBottom: 16 },
  errorTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 15,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 22,
  },
  errorCode: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 24,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  retryBtn: {
    backgroundColor: '#20B2AA',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
  },
  retryBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  retryOutlineBtn: {
    marginTop: 12,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#20B2AA',
  },
  retryOutlineBtnText: { color: '#20B2AA', fontSize: 15, fontWeight: '700' },

  // WebView
  webview: {
    flex: 1,
    backgroundColor: '#0F172A',
  },

  // Call Overlay
  callOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  callHeader: {
    paddingTop: 60,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    marginRight: 8,
  },
  timerText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },

  // Bottom Controls
  bottomControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 48,
    paddingHorizontal: 16,
  },
  endCallBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#EF4444',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
  endCallIcon: { fontSize: 24 },
  endCallLabel: {
    color: '#FFF',
    fontSize: 10,
    marginTop: 2,
    fontWeight: '700',
  },
});
