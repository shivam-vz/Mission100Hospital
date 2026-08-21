import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/network/api_client.dart';

class WellnessDashboardScreen extends StatefulWidget {
  const WellnessDashboardScreen({super.key});

  @override
  State<WellnessDashboardScreen> createState() => _WellnessDashboardScreenState();
}

class _WellnessDashboardScreenState extends State<WellnessDashboardScreen> {
  bool _isLoading = true;
  dynamic _data;

  @override
  void initState() {
    super.initState();
    _fetchData();
  }

  Future<void> _fetchData() async {
    try {
      final res = await api.get('/wellness/fitness'); // Mocking with fitness data
      if (res.data['success'] == true) {
        _data = res.data['data'];
      }
    } catch (e) {
      // Ignore
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    final today = _data?['today'] ?? {};
    final steps = today['steps'] ?? 0;
    final calories = today['calories'] ?? 0;

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        leading: IconButton(icon: const Icon(Icons.arrow_back, color: Colors.black), onPressed: () => context.pop()),
        title: const Text('Wellness Dashboard', style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold)),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            // Daily Stats Summary
            Row(
              children: [
                Expanded(child: _buildStatCard('👟', '\$steps', 'Steps')),
                const SizedBox(width: 16),
                Expanded(child: _buildStatCard('🔥', '\$calories', 'Calories')),
              ],
            ),
            const SizedBox(height: 24),

            // Modules
            _buildModuleCard(context, 'Fitness Tracker', '👟', 'Track steps, calories, and workouts', '/fitness', Colors.blue),
            _buildModuleCard(context, 'Diet & Nutrition', '🥗', 'Meal plans and calorie tracking', '/diet', Colors.green),
            _buildModuleCard(context, 'Mental Happiness', '🧘', 'Meditation and mood tracking', '/happiness', Colors.purple),
            _buildModuleCard(context, 'Ayurveda', '🌿', 'Natural remedies and dosha', '/ayurveda', Colors.orange),
            _buildModuleCard(context, 'Longevity Hub', '🧬', 'Anti-aging and biohacking', '/longevity', Colors.teal),
            const SizedBox(height: 32),

            // Yoga & Exercise Videos Section
            const Align(
              alignment: Alignment.centerLeft,
              child: Text('Yoga & Exercise Videos', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Colors.black)),
            ),
            const SizedBox(height: 16),
            SizedBox(
              height: 200,
              child: ListView(
                scrollDirection: Axis.horizontal,
                children: [
                  _buildVideoCard(
                    'Morning Yoga Stretch',
                    '15 Min daily routine',
                    'https://img.youtube.com/vi/VaoV1PrYft4/0.jpg',
                    'https://www.youtube.com/watch?v=VaoV1PrYft4',
                  ),
                  _buildVideoCard(
                    'Yoga for Beginners',
                    '20 Min full body',
                    'https://img.youtube.com/vi/v7AYKMP6rOE/0.jpg',
                    'https://www.youtube.com/watch?v=v7AYKMP6rOE',
                  ),
                  _buildVideoCard(
                    'Yoga for Back Pain',
                    'Gentle relief stretches',
                    'https://img.youtube.com/vi/XeXz8fIZDCE/0.jpg',
                    'https://www.youtube.com/watch?v=XeXz8fIZDCE',
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStatCard(String icon, String val, String label) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.05), blurRadius: 4)]),
      child: Column(
        children: [
          Text(icon, style: const TextStyle(fontSize: 24)),
          const SizedBox(height: 8),
          Text(val, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
          Text(label, style: const TextStyle(color: Colors.grey, fontSize: 13)),
        ],
      ),
    );
  }

  Widget _buildModuleCard(BuildContext context, String title, String icon, String desc, String route, MaterialColor color) {
    return InkWell(
      onTap: () {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Navigating to \$title')));
      },
      child: Container(
        margin: const EdgeInsets.only(bottom: 16),
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: color.withOpacity(0.3)),
          boxShadow: [BoxShadow(color: color.withOpacity(0.05), blurRadius: 8, offset: const Offset(0, 4))],
        ),
        child: Row(
          children: [
            Container(
              width: 50, height: 50,
              decoration: BoxDecoration(color: color[50], borderRadius: BorderRadius.circular(16)),
              child: Center(child: Text(icon, style: const TextStyle(fontSize: 24))),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: color[700])),
                  const SizedBox(height: 4),
                  Text(desc, style: const TextStyle(color: Colors.grey, fontSize: 13)),
                ],
              ),
            ),
            const Icon(Icons.chevron_right, color: Colors.grey),
          ],
        ),
      ),
    );
  }

  Widget _buildVideoCard(String title, String subtitle, String thumbnailUrl, String videoUrl) {
    return GestureDetector(
      onTap: () async {
        final uri = Uri.parse(videoUrl);
        if (await canLaunchUrl(uri)) {
          await launchUrl(uri, mode: LaunchMode.externalApplication);
        }
      },
      child: Container(
        width: 250,
        margin: const EdgeInsets.only(right: 16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.05), blurRadius: 4, offset: const Offset(0, 4))],
        ),
        clipBehavior: Clip.antiAlias,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: Stack(
                fit: StackFit.expand,
                children: [
                  Image.network(thumbnailUrl, fit: BoxFit.cover, errorBuilder: (c, e, s) => Container(color: Colors.grey[200])),
                  Container(
                    color: Colors.black.withOpacity(0.2),
                    child: const Center(
                      child: Icon(Icons.play_circle_fill, color: Colors.white, size: 48),
                    ),
                  ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16), maxLines: 1, overflow: TextOverflow.ellipsis),
                  const SizedBox(height: 4),
                  Text(subtitle, style: const TextStyle(color: Colors.grey, fontSize: 12)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
