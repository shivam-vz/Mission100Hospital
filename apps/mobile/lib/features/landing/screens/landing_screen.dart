import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class LandingScreen extends StatelessWidget {
  const LandingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      body: SingleChildScrollView(
        child: Column(
          children: [
            _buildHeroSection(context),
            _buildStatsBar(),
            _buildHeartOptimizationHero(context),
            _buildClinicalFocusAreas(context),
            _buildFeaturesGrid(context),
            _buildHowItWorks(),
            _buildBottomCTA(context),
            _buildFooter(),
          ],
        ),
      ),
    );
  }

  Widget _buildHeroSection(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.fromLTRB(16, 60, 16, 40),
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF0F172A), Color(0xFF1E3A5F), Color(0xFF065F46)],
        ),
      ),
      child: Column(
        children: [
          Container(
            width: 80,
            height: 80,
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(22),
              boxShadow: const [
                BoxShadow(
                  color: Color(0x5910B981),
                  blurRadius: 40,
                  offset: Offset(0, 12),
                ),
              ],
            ),
            child: Center(
              child: Image.asset(
                'assets/logo.png',
                width: 64,
                height: 64,
                fit: BoxFit.contain,
                errorBuilder: (context, error, stackTrace) => const Icon(
                  Icons.local_hospital,
                  color: Color(0xFF10B981),
                  size: 40,
                ),
              ),
            ),
          ),
          const SizedBox(height: 24),
          const Text(
            'Mission100Hospital',
            style: TextStyle(
              fontSize: 36,
              fontWeight: FontWeight.w900,
              color: Colors.white,
              letterSpacing: -0.5,
              height: 1,
            ),
          ),
          const SizedBox(height: 8),
          const Text(
            'AI-POWERED HEALTHCARE ECOSYSTEM',
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w600,
              color: Color(0xFF94A3B8),
              letterSpacing: 1.5,
            ),
          ),
          const SizedBox(height: 24),
          const Padding(
            padding: EdgeInsets.symmetric(horizontal: 16),
            child: Text(
              'Your complete health companion — from AI diagnosis to doctor consultations, wellness tracking, and digital prescriptions.',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w500,
                color: Color(0xFFE2E8F0),
                height: 1.5,
              ),
            ),
          ),
          const SizedBox(height: 32),
          SizedBox(
            width: double.infinity,
            height: 56,
            child: ElevatedButton(
              onPressed: () => context.go('/signup'),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF10B981),
                foregroundColor: Colors.white,
                elevation: 4,
                shadowColor: const Color(0x5910B981),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14),
                ),
              ),
              child: const Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.arrow_forward_rounded),
                  SizedBox(width: 8),
                  Text(
                    'Get Started Free',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            height: 56,
            child: OutlinedButton(
              onPressed: () => context.go('/login'),
              style: OutlinedButton.styleFrom(
                foregroundColor: Colors.white,
                side: const BorderSide(color: Color(0x33FFFFFF), width: 1.5),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14),
                ),
                backgroundColor: const Color(0x14FFFFFF),
              ),
              child: const Text(
                'Sign In to Your Account',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
              ),
            ),
          ),
          const SizedBox(height: 48),
          _buildLiveConsultationMockup(),
        ],
      ),
    );
  }

  Widget _buildStatsBar() {
    return Container(
      margin: const EdgeInsets.fromLTRB(16, 0, 16, 0),
      transform: Matrix4.translationValues(0, -20, 0),
      padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 8),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: const [
          BoxShadow(
            color: Color(0x0F000000),
            blurRadius: 20,
            offset: Offset(0, 4),
          ),
        ],
      ),
      child: const Row(
        mainAxisAlignment: MainAxisAlignment.spaceAround,
        children: [
          _StatItem(value: '10K+', label: 'Active Users'),
          _StatItem(value: '500+', label: 'Verified Doctors'),
          _StatItem(value: '30+', label: 'Specialties'),
          _StatItem(value: '99.7%', label: 'Uptime'),
        ],
      ),
    );
  }

  Widget _buildFeaturesGrid(BuildContext context) {
    final features = [
      {'icon': Icons.psychology, 'title': 'AI Health Assistant', 'desc': 'Get instant AI-powered health advice, symptom analysis, and personalized recommendations 24/7.', 'color': const Color(0xFF8B5CF6)},
      {'icon': Icons.medical_services, 'title': 'Top Specialists', 'desc': 'Book consultations with verified specialists across 30+ medical fields. In-person or telemedicine.', 'color': const Color(0xFF3B82F6)},
      {'icon': Icons.self_improvement, 'title': 'Holistic Wellness', 'desc': 'Track fitness, diet, happiness, Ayurveda & longevity. Your complete wellness ecosystem.', 'color': const Color(0xFFEC4899)},
      {'icon': Icons.video_camera_front, 'title': 'Video Consultations', 'desc': 'HD video calls with doctors from the comfort of your home. Secure and HIPAA-compliant.', 'color': const Color(0xFF10B981)},
      {'icon': Icons.folder_shared, 'title': 'Digital Records', 'desc': 'All your medical records, prescriptions & reports organized in one secure digital vault.', 'color': const Color(0xFFF59E0B)},
      {'icon': Icons.receipt_long, 'title': 'Digital Prescriptions', 'desc': 'E-prescriptions sent directly to your pharmacy. Manage refills and dosage reminders.', 'color': const Color(0xFF06B6D4)},
      {'icon': Icons.local_pharmacy, 'title': 'Buy Medicine', 'desc': 'Order medicines and healthcare products online with fast home delivery.', 'color': const Color(0xFFF97316)},
      {'icon': Icons.bloodtype, 'title': 'Blood Bank', 'desc': 'Quick access to blood banks and donors in your area during emergencies.', 'color': const Color(0xFFDC2626)},
    ];

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Column(
        children: [
          const _SectionHeader(
            badge: 'WHY MISSION100',
            title: 'Everything you need for your health',
            subtitle: 'One platform. Complete care. Powered by AI.',
          ),
          const SizedBox(height: 24),
          GridView.builder(
            padding: EdgeInsets.zero,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              crossAxisSpacing: 12,
              mainAxisSpacing: 12,
              childAspectRatio: 0.85,
            ),
            itemCount: features.length,
            itemBuilder: (context, index) {
              final feat = features[index];
              final color = feat['color'] as Color;
              return Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: const Color(0xFFF1F5F9)),
                  boxShadow: const [BoxShadow(color: Color(0x0A000000), blurRadius: 10, offset: Offset(0, 2))],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 44,
                      height: 44,
                      decoration: BoxDecoration(
                        color: color.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Icon(feat['icon'] as IconData, color: color, size: 24),
                    ),
                    const SizedBox(height: 12),
                    Text(
                      feat['title'] as String,
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Color(0xFF0F172A)),
                    ),
                    const SizedBox(height: 6),
                    Expanded(
                      child: Text(
                        feat['desc'] as String,
                        style: const TextStyle(fontSize: 12, color: Color(0xFF64748B), height: 1.4),
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _buildHowItWorks() {
    final steps = [
      {'step': '01', 'title': 'Create Your Account', 'desc': 'Sign up in 30 seconds. No paperwork. Just your basic details and you\'re ready to go.', 'color': const Color(0xFF10B981)},
      {'step': '02', 'title': 'Tell Us About Your Health', 'desc': 'Complete a quick health profile. Our AI learns about you to provide personalized recommendations.', 'color': const Color(0xFF3B82F6)},
      {'step': '03', 'title': 'Start Your Health Journey', 'desc': 'Book doctors, track wellness, chat with AI, manage prescriptions — all from one app.', 'color': const Color(0xFF8B5CF6)},
    ];

    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          const SizedBox(height: 16),
          const _SectionHeader(
            badge: 'HOW IT WORKS',
            title: 'Get started in 3 simple steps',
          ),
          const SizedBox(height: 24),
          Column(
            children: steps.map((s) {
              final color = s['color'] as Color;
              return Container(
                margin: const EdgeInsets.only(bottom: 12),
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: const Color(0xFFF1F5F9)),
                  boxShadow: const [BoxShadow(color: Color(0x0A000000), blurRadius: 10, offset: Offset(0, 2))],
                ),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 46,
                      height: 46,
                      decoration: BoxDecoration(
                        color: color.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: color.withOpacity(0.2), width: 2),
                      ),
                      child: Center(
                        child: Text(
                          s['step'] as String,
                          style: TextStyle(color: color, fontWeight: FontWeight.bold, fontSize: 16),
                        ),
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            s['title'] as String,
                            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15, color: Color(0xFF0F172A)),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            s['desc'] as String,
                            style: const TextStyle(fontSize: 13, color: Color(0xFF64748B), height: 1.4),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }



  Widget _buildBottomCTA(BuildContext context) {
    return Container(
      margin: const EdgeInsets.all(16),
      padding: const EdgeInsets.symmetric(vertical: 32, horizontal: 20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(colors: [Color(0xFF0F172A), Color(0xFF1E3A5F)]),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Column(
        children: [
          const Text(
            'Ready to transform your health?',
            style: TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 12),
          const Text(
            'Join 10,000+ people already on their wellness journey with Mission100.',
            style: TextStyle(color: Color(0xFF94A3B8), fontSize: 14, height: 1.5),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 24),
          ElevatedButton(
            onPressed: () => context.go('/signup'),
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFF10B981),
              padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            ),
            child: const Text('Start Free Now', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );
  }

  Widget _buildFooter() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(24, 8, 24, 32),
      child: Column(
        children: [
          const Divider(color: Color(0xFFE2E8F0)),
          const SizedBox(height: 16),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: const [
              Icon(Icons.local_hospital, color: Color(0xFF64748B), size: 16),
              SizedBox(width: 8),
              Text('Mission100', style: TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF475569))),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            '© ${DateTime.now().year} Mission100 Health Technologies',
            style: const TextStyle(fontSize: 12, color: Color(0xFF94A3B8)),
          ),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: const [
              Text('Privacy', style: TextStyle(fontSize: 12, color: Color(0xFF94A3B8))),
              SizedBox(width: 16),
              Text('Terms', style: TextStyle(fontSize: 12, color: Color(0xFF94A3B8))),
              SizedBox(width: 16),
              Text('Contact', style: TextStyle(fontSize: 12, color: Color(0xFF94A3B8))),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildLiveConsultationMockup() {
    return Container(
      margin: const EdgeInsets.only(top: 16),
      width: 280,
      height: 373,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: Colors.white.withOpacity(0.1), width: 4),
        boxShadow: const [
          BoxShadow(
            color: Colors.black45,
            blurRadius: 30,
            offset: Offset(0, 20),
          ),
        ],
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(20),
        child: Stack(
          children: [
            Image.network(
              'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=600&h=800',
              width: double.infinity,
              height: double.infinity,
              fit: BoxFit.cover,
            ),
            Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.bottomCenter,
                  end: Alignment.topCenter,
                  colors: [
                    Colors.black.withOpacity(0.9),
                    Colors.black.withOpacity(0.0),
                  ],
                  stops: const [0.0, 0.5],
                ),
              ),
            ),
            Positioned(
              left: 20,
              right: 20,
              bottom: 80,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 8,
                        height: 8,
                        decoration: BoxDecoration(
                          color: const Color(0xFF10B981),
                          shape: BoxShape.circle,
                          boxShadow: [
                            BoxShadow(
                              color: const Color(0xFF10B981).withOpacity(0.5),
                              blurRadius: 8,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 8),
                      const Text(
                        'LIVE CONSULTATION',
                        style: TextStyle(
                          color: Color(0xFF10B981),
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          letterSpacing: 0.5,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Dr. Sarah Jenkins',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.w900,
                      shadows: [Shadow(color: Colors.black54, blurRadius: 4, offset: Offset(0, 2))],
                    ),
                  ),
                  const SizedBox(height: 2),
                  const Text(
                    'Cardiologist • 05:24',
                    style: TextStyle(
                      color: Colors.white70,
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ],
              ),
            ),
            Positioned(
              bottom: 20,
              left: 0,
              right: 0,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  _buildCallControl(Icons.mic_off_outlined, Colors.white24, Colors.white),
                  const SizedBox(width: 16),
                  _buildCallControl(Icons.videocam_outlined, Colors.white24, Colors.white),
                  const SizedBox(width: 16),
                  _buildCallControl(Icons.call_end, const Color(0xFFEF4444), Colors.white),
                ],
              ),
            ),
            Positioned(
              top: 16,
              right: 16,
              child: Container(
                width: 70,
                height: 100,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.white60, width: 2),
                  boxShadow: const [
                    BoxShadow(color: Colors.black45, blurRadius: 10, offset: Offset(0, 4)),
                  ],
                ),
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(10),
                  child: Image.network(
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200&h=300',
                    fit: BoxFit.cover,
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCallControl(IconData icon, Color bgColor, Color iconColor) {
    return Container(
      width: 48,
      height: 48,
      decoration: BoxDecoration(
        color: bgColor,
        shape: BoxShape.circle,
        border: Border.all(color: Colors.white30),
      ),
      child: Center(
        child: Icon(icon, color: iconColor, size: 22),
      ),
    );
  }

  Widget _buildClinicalFocusAreas(BuildContext context) {
    final areas = [
      {'icon': '❤️', 'title': 'Heart Attack Prevention', 'desc': 'Prioritizing cardiac safety through advanced ECG analysis and risk assessment.'},
      {'icon': '🧠', 'title': 'Mental Health Stress', 'desc': 'Holistic support for stress and happiness measurement to ensure peace of mind.'},
      {'icon': '🦴', 'title': 'Body & Bone Strength', 'desc': 'Monitoring bone measurement and body strength to maintain mobility into old age.'},
      {'icon': '⏳', 'title': 'Anti-Aging Science', 'desc': 'Utilizing preventive healthcare and death prediction modeling to extend your healthy years.'},
      {'icon': '🧘', 'title': 'Yoga & Ayurveda', 'desc': 'Blending ancient wellness practices with modern medicine for a complete health ecosystem.'},
      {'icon': '🧍', 'title': 'Body Preservation', 'desc': 'Preserving body health just before end-of-life stages to ensure maximum longevity.'},
    ];

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 24),
      child: Column(
        children: [
          const Text(
            'Our Main Clinical Focus Areas',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Color(0xFF0F172A)),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 24),
          GridView.builder(
            padding: EdgeInsets.zero,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              crossAxisSpacing: 12,
              mainAxisSpacing: 12,
              childAspectRatio: 0.70,
            ),
            itemCount: areas.length,
            itemBuilder: (context, index) {
              final area = areas[index];
              return Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: const Color(0xFFF2FBF5),
                  borderRadius: BorderRadius.circular(16),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(area['icon']!, style: const TextStyle(fontSize: 24)),
                    const SizedBox(height: 12),
                    Text(
                      area['title']!,
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Color(0xFF047857)),
                    ),
                    const SizedBox(height: 8),
                    Expanded(
                      child: Text(
                        area['desc']!,
                        style: const TextStyle(fontSize: 12, color: Color(0xFF64748B), height: 1.4),
                      ),
                    ),
                    const SizedBox(height: 8),
                    OutlinedButton(
                      onPressed: () {
                        showDialog(
                          context: context,
                          builder: (context) {
                            return AlertDialog(
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
                              contentPadding: const EdgeInsets.all(24),
                              content: Column(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Text(area['icon']!, style: const TextStyle(fontSize: 48)),
                                  const SizedBox(height: 16),
                                  Text(
                                    area['title']!, 
                                    style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Color(0xFF047857)), 
                                    textAlign: TextAlign.center
                                  ),
                                  const SizedBox(height: 12),
                                  Text(
                                    area['desc']!, 
                                    style: const TextStyle(fontSize: 14, color: Color(0xFF64748B), height: 1.5), 
                                    textAlign: TextAlign.center
                                  ),
                                  const SizedBox(height: 24),
                                  SizedBox(
                                    width: double.infinity,
                                    child: ElevatedButton(
                                      onPressed: () => Navigator.pop(context),
                                      style: ElevatedButton.styleFrom(
                                        backgroundColor: const Color(0xFF10B981),
                                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                                        padding: const EdgeInsets.symmetric(vertical: 12),
                                      ),
                                      child: const Text('Close', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                                    ),
                                  ),
                                ],
                              ),
                            );
                          },
                        );
                      },
                      style: OutlinedButton.styleFrom(
                        side: const BorderSide(color: Color(0xFF10B981), width: 1),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 0),
                        minimumSize: const Size(0, 32),
                      ),
                      child: const Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text('Read More', style: TextStyle(color: Color(0xFF10B981), fontSize: 11, fontWeight: FontWeight.bold)),
                          SizedBox(width: 4),
                          Icon(Icons.arrow_forward, color: Color(0xFF10B981), size: 12),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _buildHeartOptimizationHero(BuildContext context) {
    return Container(
      color: Colors.white,
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 40),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Mission 100',
            style: TextStyle(color: Color(0xFF10B981), fontWeight: FontWeight.bold, fontSize: 16, letterSpacing: 1),
          ),
          const Text(
            'LIVE 100 YEARS',
            style: TextStyle(color: Color(0xFF0F172A), fontWeight: FontWeight.w600, fontSize: 10, letterSpacing: 2),
          ),
          const SizedBox(height: 24),
          const Text(
            'Heart Attack Prevention\n& Health Optimization.',
            style: TextStyle(fontSize: 32, fontWeight: FontWeight.w900, color: Color(0xFF0F172A), height: 1.1),
          ),
          const SizedBox(height: 12),
          const Text(
            'Personalized Care for a Healthier Heart.',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: Color(0xFF475569)),
          ),
          const SizedBox(height: 24),
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: const Color(0xFFF9FAFB),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: const Color(0xFFE2E8F0)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('Our Core Pillars:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16, color: Color(0xFF0F172A))),
                const SizedBox(height: 16),
                _buildChecklistItem('Comprehensive preventive healthcare framework for adults.'),
                const SizedBox(height: 12),
                _buildChecklistItem('Early detection of critical heart risks.'),
                const SizedBox(height: 12),
                _buildChecklistItem('Specialized neuro-care and mental health support.'),
                const SizedBox(height: 12),
                _buildChecklistItem('Long-term quality of life preservation.'),
              ],
            ),
          ),
          const SizedBox(height: 24),
          SizedBox(
            height: 54,
            child: ElevatedButton(
              onPressed: () => context.go('/login'),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF10B981),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(100)),
                padding: const EdgeInsets.symmetric(horizontal: 24),
              ),
              child: const Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text('Check Heart Risk Now', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                  SizedBox(width: 8),
                  Icon(Icons.arrow_forward, color: Colors.white, size: 20),
                ],
              ),
            ),
          ),
          const SizedBox(height: 24),
          const Text(
            '*Mission 100 provides preventative care and health optimization. Consultations and risk assessments do not replace emergency medical care.',
            style: TextStyle(fontSize: 12, color: Color(0xFF94A3B8), height: 1.4),
          ),
          const SizedBox(height: 48),
          Center(
            child: Image.asset(
              'assets/nurse_hero.png',
              height: 350,
              fit: BoxFit.contain,
              errorBuilder: (context, error, stackTrace) => Container(
                height: 300,
                width: 250,
                decoration: BoxDecoration(color: const Color(0xFFF1F5F9), borderRadius: BorderRadius.circular(20)),
                child: const Center(child: Icon(Icons.image, size: 64, color: Color(0xFFCBD5E1))),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildChecklistItem(String text) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Icon(Icons.check, color: Color(0xFF10B981), size: 20),
        const SizedBox(width: 12),
        Expanded(child: Text(text, style: const TextStyle(fontSize: 14, color: Color(0xFF475569), height: 1.4))),
      ],
    );
  }
}

class _StatItem extends StatelessWidget {
  final String value;
  final String label;

  const _StatItem({required this.value, required this.label});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text(value, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: Color(0xFF0F172A))),
        const SizedBox(height: 2),
        Text(label, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 10, color: Color(0xFF64748B))),
      ],
    );
  }
}

class _SectionHeader extends StatelessWidget {
  final String badge;
  final String title;
  final String? subtitle;

  const _SectionHeader({required this.badge, required this.title, this.subtitle});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
          decoration: BoxDecoration(
            color: const Color(0xFFECFDF5),
            borderRadius: BorderRadius.circular(20),
          ),
          child: Text(
            badge,
            style: const TextStyle(color: Color(0xFF047857), fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 0.5),
          ),
        ),
        const SizedBox(height: 12),
        Text(
          title,
          textAlign: TextAlign.center,
          style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Color(0xFF0F172A)),
        ),
        if (subtitle != null) ...[
          const SizedBox(height: 8),
          Text(
            subtitle!,
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 13, color: Color(0xFF64748B)),
          ),
        ],
      ],
    );
  }
}
