import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class TermsScreen extends StatelessWidget {
  const TermsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        title: const Text('Terms & Conditions', style: TextStyle(color: Colors.black)),
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.black),
          onPressed: () => context.pop(),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: const [
            Text(
              'Terms of Service',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
            ),
            SizedBox(height: 16),
            Text(
              'Welcome to Mission100. These Terms of Service govern your use of our mobile application and related services provided by Mission100 Health.',
              style: TextStyle(fontSize: 14, color: Colors.black87, height: 1.5),
            ),
            SizedBox(height: 24),
            Text(
              '1. Acceptance of Terms',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            SizedBox(height: 8),
            Text(
              'By accessing or using our app, you agree to be bound by these terms. If you do not agree to these terms, please do not use our services.',
              style: TextStyle(fontSize: 14, color: Colors.black87, height: 1.5),
            ),
            SizedBox(height: 24),
            Text(
              '2. Medical Disclaimer',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            SizedBox(height: 8),
            Text(
              'The content provided through Mission100 is for informational purposes only and is not intended as a substitute for professional medical advice, diagnosis, or treatment.',
              style: TextStyle(fontSize: 14, color: Colors.black87, height: 1.5),
            ),
            // Additional mock terms could go here
          ],
        ),
      ),
    );
  }
}
