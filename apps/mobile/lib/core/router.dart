import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../features/auth/screens/login_screen.dart';
import '../features/auth/screens/signup_screen.dart';
import '../features/auth/screens/otp_screen.dart';
import '../features/dashboard/screens/dashboard_screen.dart';
import '../features/dashboard/screens/profile_screen.dart';
import '../features/dashboard/screens/support_screen.dart';
import '../features/dashboard/screens/terms_screen.dart';
import '../features/consultations/screens/doctors_list_screen.dart';
import '../features/consultations/screens/appointments_list_screen.dart';
import '../features/consultations/screens/doctor_detail_screen.dart';
import '../features/consultations/screens/booking_screen.dart';
import '../features/records/screens/medical_records_screen.dart';
import '../features/records/screens/prescription_screen.dart';
import '../features/records/screens/wellness_dashboard_screen.dart';
import '../features/consultations/screens/video_call_screen.dart';
import '../features/consultations/screens/ai_chat_screen.dart';
import '../features/landing/screens/landing_screen.dart';
import '../features/feed/screens/health_feed_screen.dart';
import 'main_layout.dart';
import 'app_config.dart';

// Public routes that don't require authentication
const _publicRoutes = ['/', '/login', '/signup', '/otp'];

final router = GoRouter(
  initialLocation: '/',
  redirect: (context, state) async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('accessToken');
    final isLoggedIn = token != null && token.isNotEmpty && token != 'mock-jwt-token';
    final isPublicRoute = _publicRoutes.contains(state.matchedLocation);

    // If not logged in and trying to access a protected route, redirect to login
    if (!isLoggedIn && !isPublicRoute) {
      return '/';
    }

    // If logged in and on the login page, redirect to dashboard
    if (isLoggedIn && (state.matchedLocation == '/login' || state.matchedLocation == '/')) {
      return '/dashboard';
    }

    return null; // No redirect
  },
  routes: [
    GoRoute(
      path: '/',
      builder: (context, state) => const LandingScreen(),
    ),
    GoRoute(
      path: '/login',
      builder: (context, state) => const LoginScreen(),
    ),
    GoRoute(
      path: '/signup',
      builder: (context, state) => const SignupScreen(),
    ),
    GoRoute(
      path: '/otp',
      builder: (context, state) {
        final phone = state.extra as String? ?? '';
        return OtpVerificationScreen(phone: phone);
      },
    ),
    GoRoute(
      path: '/profile',
      builder: (context, state) => const ProfileScreen(),
    ),
    GoRoute(
      path: '/doctors',
      builder: (context, state) => const DoctorsListScreen(),
    ),
    GoRoute(
      path: '/doctor_detail',
      builder: (context, state) {
        final extra = state.extra as Map<String, dynamic>? ?? {};
        return DoctorDetailScreen(
          doctorId: extra['doctorId'] ?? '',
          doctor: extra['doctor'],
        );
      },
    ),
    GoRoute(
      path: '/booking',
      builder: (context, state) {
        final extra = state.extra as Map<String, dynamic>? ?? {};
        return BookingScreen(
          doctorId: extra['doctorId'] ?? '',
          name: extra['name'] ?? '',
          specialty: extra['specialty'] ?? '',
          doctor: extra['doctor'],
        );
      },
    ),
    GoRoute(
      path: '/records',
      builder: (context, state) => const MedicalRecordsScreen(),
    ),
    GoRoute(
      path: '/prescription',
      builder: (context, state) => const PrescriptionScreen(),
    ),
    GoRoute(
      path: '/wellness',
      builder: (context, state) => AppConfig.isPlayStoreMode
          ? Scaffold(
              backgroundColor: const Color(0xFFF8FAFC),
              appBar: AppBar(
                backgroundColor: Colors.white,
                elevation: 0,
                title: const Text('Wellness', style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold)),
              ),
              body: const Center(
                child: Padding(
                  padding: EdgeInsets.all(32),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text('🧘', style: TextStyle(fontSize: 48)),
                      SizedBox(height: 16),
                      Text('Wellness Dashboard', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900)),
                      SizedBox(height: 8),
                      Text(
                        'Advanced wellness tracking is coming soon! Stay tuned for fitness, nutrition, and mindfulness features.',
                        textAlign: TextAlign.center,
                        style: TextStyle(color: Color(0xFF6B7280), height: 1.5),
                      ),
                    ],
                  ),
                ),
              ),
            )
          : const WellnessDashboardScreen(),
    ),
    GoRoute(
      path: '/support',
      builder: (context, state) => const SupportScreen(),
    ),
    GoRoute(
      path: '/terms',
      builder: (context, state) => const TermsScreen(),
    ),
    GoRoute(
      path: '/video_call',
      builder: (context, state) {
        final extra = state.extra as Map<String, dynamic>? ?? {};
        return VideoCallScreen(
          appointmentId: extra['appointmentId'] ?? '',
          doctorId: extra['doctorId'] ?? '',
          patientId: extra['patientId'] ?? '',
          doctorName: extra['doctorName'] ?? 'Doctor',
          meetingNumber: extra['meetingNumber'] ?? '',
          meetingPassword: extra['meetingPassword'] ?? '',
          signature: extra['signature'] ?? '',
          sdkKey: extra['sdkKey'] ?? '',
        );
      },
    ),
    StatefulShellRoute.indexedStack(
      builder: (context, state, navigationShell) {
        return MainLayout(navigationShell: navigationShell);
      },
      branches: [
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/dashboard',
              builder: (context, state) => const DashboardScreen(),
            ),
          ],
        ),
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/appointments',
              builder: (context, state) => const AppointmentsListScreen(),
            ),
          ],
        ),
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/ai_assistant',
              builder: (context, state) => const AIChatScreen(),
            ),
          ],
        ),
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/health_feed',
              builder: (context, state) => const HealthFeedScreen(),
            ),
          ],
        ),
      ],
    ),
  ],
);
