import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/network/api_client.dart';

class DoctorDetailScreen extends StatefulWidget {
  final String doctorId;
  final dynamic doctor;

  const DoctorDetailScreen({super.key, required this.doctorId, this.doctor});

  @override
  State<DoctorDetailScreen> createState() => _DoctorDetailScreenState();
}

class _DoctorDetailScreenState extends State<DoctorDetailScreen> {
  bool _isSharing = false;

  Future<void> _handleShare() async {
    setState(() => _isSharing = true);
    try {
      final res = await api.post('/doctors/${widget.doctorId}/share');
      if (res.data['success'] == true) {
        final shareUrl = res.data['data']['shareUrl'];
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Link copied: $shareUrl')));
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Failed to share')));
      }
    } finally {
      if (mounted) setState(() => _isSharing = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final doctor = widget.doctor ?? {};
    final user = doctor['user'] ?? {};
    final profile = user['profile'] ?? {};
    final name = 'Dr. ${profile["firstName"] ?? ""} ${profile["lastName"] ?? ""}'.trim();
    final specialty = doctor['specialization'] ?? doctor['specialty'] ?? 'General Physician';
    final experience = doctor['experience'] ?? 5;
    final rating = doctor['rating'] ?? 4.9;
    final fee = doctor['consultationFee'] ?? 999;
    final onlineFee = doctor['onlineConsultationFee'] ?? 499;
    final qualification = doctor['qualification'] ?? 'MBBS';
    final bio = doctor['bio'] ?? 'A dedicated and compassionate healthcare professional.';

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        leading: IconButton(icon: const Icon(Icons.arrow_back, color: Colors.teal), onPressed: () => context.pop()),
        title: const Text('Doctor Profile', style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold, fontSize: 18)),
      ),
      body: SingleChildScrollView(
        child: Column(
          children: [
            // Profile Header
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(32),
              decoration: const BoxDecoration(
                color: Colors.white,
                border: Border(bottom: BorderSide(color: Color(0xFFE2E8F0))),
              ),
              child: Column(
                children: [
                  // Doctor photo
                  (() {
                    final imgPath = doctor['imagePath'] as String?;
                    if (imgPath != null) {
                      return ClipRRect(
                        borderRadius: BorderRadius.circular(60),
                        child: Image.asset(
                          imgPath, width: 100, height: 100, fit: BoxFit.cover,
                          errorBuilder: (_, __, ___) => CircleAvatar(
                            radius: 50, backgroundColor: Colors.teal[50],
                            child: const Icon(Icons.person, color: Colors.teal, size: 50),
                          ),
                        ),
                      );
                    }
                    return CircleAvatar(
                      radius: 50, backgroundColor: Colors.teal[50],
                      child: const Icon(Icons.person, color: Colors.teal, size: 50),
                    );
                  })(),
                  const SizedBox(height: 16),
                  Text(name, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w900)),
                  const SizedBox(height: 4),
                  Text('$specialty • $experience Yrs Exp', style: const TextStyle(color: Colors.grey, fontSize: 16)),
                  const SizedBox(height: 16),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                    decoration: BoxDecoration(color: Colors.green[50], borderRadius: BorderRadius.circular(12)),
                    child: Text(qualification, style: const TextStyle(color: Colors.green, fontWeight: FontWeight.bold)),
                  ),
                  const SizedBox(height: 24),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      _buildStatBox('⭐', rating.toString(), 'Rating'),
                      const SizedBox(width: 32),
                      _buildStatBox('👥', '1k+', 'Patients'),
                      const SizedBox(width: 32),
                      _buildStatBox('💬', '120', 'Reviews'),
                    ],
                  ),
                ],
              ),
            ),

            // About
            Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('About', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 12),
                  Text(bio, style: const TextStyle(color: Colors.grey, height: 1.5)),
                  const SizedBox(height: 32),

                  const Text('Education & Training', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 12),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16)),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(qualification, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                        const SizedBox(height: 8),
                        const Row(
                          children: [
                            Icon(Icons.check_circle, color: Colors.green, size: 16),
                            SizedBox(width: 6),
                            Text('Mission100Hospital Verified', style: TextStyle(color: Colors.grey)),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: Container(
        padding: const EdgeInsets.all(24),
        decoration: const BoxDecoration(
          color: Colors.white,
          border: Border(top: BorderSide(color: Color(0xFFE2E8F0))),
        ),
        child: Row(
          children: [
            Expanded(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Consultation Fee', style: TextStyle(color: Colors.grey, fontSize: 12)),
                  Text('₹$onlineFee (Online)', style: const TextStyle(color: Colors.teal, fontWeight: FontWeight.w900, fontSize: 16)),
                  Text('₹$fee (Clinic)', style: const TextStyle(color: Colors.teal, fontWeight: FontWeight.w900, fontSize: 16)),
                ],
              ),
            ),
            Row(
              children: [
                IconButton(
                  onPressed: _isSharing ? null : _handleShare,
                  style: IconButton.styleFrom(backgroundColor: Colors.blue[50], shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
                  icon: _isSharing ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2)) : const Icon(Icons.share, color: Colors.blue),
                ),
                const SizedBox(width: 12),
                IconButton(
                  onPressed: () {
                    // Navigate to video call
                  },
                  style: IconButton.styleFrom(backgroundColor: Colors.green[50], shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
                  icon: const Icon(Icons.videocam, color: Colors.green),
                ),
                const SizedBox(width: 12),
                ElevatedButton(
                  onPressed: () {
                    context.push('/booking', extra: {'doctorId': widget.doctorId, 'doctor': widget.doctor, 'name': name, 'specialty': specialty});
                  },
                  style: ElevatedButton.styleFrom(backgroundColor: Colors.teal, padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
                  child: const Text('Book Appt', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStatBox(String icon, String val, String label) {
    return Column(
      children: [
        Text(icon, style: const TextStyle(fontSize: 20)),
        const SizedBox(height: 4),
        Text(val, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
        Text(label, style: const TextStyle(color: Colors.grey, fontSize: 12)),
      ],
    );
  }
}
