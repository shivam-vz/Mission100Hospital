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
          children: [
            const Text(
              'Terms of Service',
              style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: Color(0xFF1E293B)),
            ),
            const SizedBox(height: 8),
            const Text(
              'Last Updated: July 21, 2026',
              style: TextStyle(fontSize: 13, color: Colors.grey, fontWeight: FontWeight.w500),
            ),
            const SizedBox(height: 24),
            _buildSection(
              title: '1. Introduction & Acceptance of Terms',
              content: 'Welcome to the official mobile application of Mission100Hospital ("we," "our," or "us"). By downloading, accessing, or using this application, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you must discontinue use of the application immediately.',
            ),
            _buildSection(
              title: '2. Medical Disclaimer (Not for Emergencies)',
              content: 'The content and services provided through this application are for informational and administrative purposes only. This application is NOT a substitute for professional medical advice, diagnosis, or treatment. In the event of a medical emergency, please call your local emergency services or visit the nearest emergency room immediately.',
            ),
            _buildSection(
              title: '3. User Accounts & Data Security',
              content: 'To access certain features (such as medical records and appointments), you must create an account. You are responsible for maintaining the confidentiality of your login credentials. All personal and medical data is securely processed in accordance with HIPAA standards and our internal Privacy Policy.',
            ),
            _buildSection(
              title: '4. Limitation of Liability',
              content: 'To the maximum extent permitted by applicable law, Mission100Hospital and its affiliates shall not be liable for any direct, indirect, incidental, or consequential damages arising out of your use of or inability to use the application or its services.',
            ),
            _buildSection(
              title: '5. Contact Information',
              content: 'If you have any inquiries, concerns, or require support regarding these Terms, you may reach our administrative team at:\n\nEmail: info@mission100hospital.com\nPhone: +91 9220-620-209\n\nMission100Hospital\nMetroplex East Tower, Office No. 147\nLaxmi Nagar, Delhi - 110092, India',
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSection({required String title, required String content}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 24.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Color(0xFF334155)),
          ),
          const SizedBox(height: 8),
          Text(
            content,
            style: const TextStyle(fontSize: 15, color: Color(0xFF475569), height: 1.6),
          ),
        ],
      ),
    );
  }
}
