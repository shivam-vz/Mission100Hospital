import 'package:firebase_core/firebase_core.dart' show FirebaseOptions;
import 'package:flutter/foundation.dart'
    show defaultTargetPlatform, kIsWeb, TargetPlatform;

class DefaultFirebaseOptions {
  static FirebaseOptions get currentPlatform {
    if (kIsWeb) {
      return web;
    }
    // Throw error for unsupported platforms or just default to web for now
    // as we only have the web configuration.
    return web;
  }

  static const FirebaseOptions web = FirebaseOptions(
    apiKey: 'AIzaSyCKeS006bkCzsONdi2DLxyRQX9ida8ALqU',
    appId: '1:957311456652:web:3502225dd3d6fad12872a9',
    messagingSenderId: '957311456652',
    projectId: 'mission100hospital-ef9c3',
    authDomain: 'mission100hospital-ef9c3.firebaseapp.com',
    storageBucket: 'mission100hospital-ef9c3.firebasestorage.app',
    measurementId: 'G-8G8JL87D8M',
  );
}
