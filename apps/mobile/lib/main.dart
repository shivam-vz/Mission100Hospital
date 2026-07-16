import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:permission_handler/permission_handler.dart';
// ignore: avoid_web_libraries_in_flutter
import 'dart:html' as html;
import 'package:shared_preferences/shared_preferences.dart';
import 'core/router.dart';

import 'package:firebase_core/firebase_core.dart';
import 'firebase_options.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  try {
    await Firebase.initializeApp(
      options: DefaultFirebaseOptions.currentPlatform,
    );
  } catch (e) {
    debugPrint('Firebase initialization failed (non-fatal): $e');
  }

  // Clear any stale mock tokens from previous dev sessions
  final prefs = await SharedPreferences.getInstance();
  final token = prefs.getString('accessToken');
  if (token == 'mock-jwt-token' || token == null) {
    await prefs.remove('accessToken');
    await prefs.remove('refreshToken');
  }

  runApp(const ProviderScope(child: Mission100App()));
}

class Mission100App extends ConsumerStatefulWidget {
  const Mission100App({super.key});

  @override
  ConsumerState<Mission100App> createState() => _Mission100AppState();
}

class _Mission100AppState extends ConsumerState<Mission100App> {
  @override
  void initState() {
    super.initState();
    _requestPermissions();
  }

  Future<void> _requestPermissions() async {
    // Request location permission as soon as the app opens
    try {
      if (kIsWeb) {
        html.window.navigator.geolocation.getCurrentPosition();
      } else {
        await Permission.locationWhenInUse.request();
      }
    } catch (e) {
      debugPrint('Error requesting location permission: $e');
    }
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'Mission100Hospital Mobile',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.teal),
        useMaterial3: true,
      ),
      routerConfig: router,
    );
  }
}
