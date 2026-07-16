import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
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
}
