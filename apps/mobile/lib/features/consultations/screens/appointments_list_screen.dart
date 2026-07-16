import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/network/api_client.dart';

class AppointmentsListScreen extends StatefulWidget {
  const AppointmentsListScreen({super.key});

  @override
  State<AppointmentsListScreen> createState() => _AppointmentsListScreenState();
}

class _AppointmentsListScreenState extends State<AppointmentsListScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  List<dynamic> _upcomingAppts = [];
  List<dynamic> _pastAppts = [];
  bool _isLoading = true;
  String _searchQuery = '';
  String? _joiningApptId;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this, initialIndex: 0);
    _fetchAppointments();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _fetchAppointments() async {
    setState(() => _isLoading = true);
    try {
      final res = await api.get('/appointments');
      if (res.data['success'] == true) {
        final all = res.data['data'] as List;
        final now = DateTime.now();
        final upcoming = <dynamic>[];
        final past = <dynamic>[];
        for (final a in all) {
          final status = a['status'] ?? '';
          if (status == 'PENDING') {
            continue; // Ignore pending/unpaid appointments completely
          }
          try {
            final date = DateTime.parse(a['date']);
            // Compare date-only (ignore time), so same-day appointments are "upcoming"
            final todayStart = DateTime(now.year, now.month, now.day);
            final apptDay = DateTime(date.year, date.month, date.day);
            if ((status == 'CONFIRMED' || status == 'IN_PROGRESS') && !apptDay.isBefore(todayStart)) {
              upcoming.add(a);
            } else {
              past.add(a);
            }
          } catch (_) {
            if (status == 'CONFIRMED' || status == 'IN_PROGRESS') {
              upcoming.add(a);
            } else {
              past.add(a);
            }
          }
        }
        if (mounted) {
          setState(() {
            _upcomingAppts = upcoming;
            _pastAppts = past;
          });
        }
      }
    } catch (e) {
      debugPrint('Failed to fetch appointments: $e');
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  List<dynamic> _filtered(List<dynamic> list) {
    if (_searchQuery.isEmpty) return list;
    final q = _searchQuery.toLowerCase();
    return list.where((a) {
      final doc = a['doctorId'];
      final profile = doc is Map ? (doc['profile'] ?? {}) : {};
      final name = '${profile['firstName'] ?? ''} ${profile['lastName'] ?? ''}'.toLowerCase();
      return name.contains(q);
    }).toList();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF0FDF9),
      body: NestedScrollView(
        headerSliverBuilder: (context, _) => [
          SliverAppBar(
            expandedHeight: 250,
            floating: true,
            pinned: true,
            backgroundColor: Colors.white,
            elevation: 0,
            flexibleSpace: FlexibleSpaceBar(
              background: Container(
                padding: const EdgeInsets.fromLTRB(20, 44, 20, 60),
                decoration: const BoxDecoration(
                  gradient: LinearGradient(
                    colors: [Color(0xFF0D9488), Color(0xFF065F46)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('My Appointments', style: TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.w900)),
                            SizedBox(height: 2),
                            Text('Manage your consultations', style: TextStyle(color: Colors.white70, fontSize: 13)),
                          ],
                        ),
                        GestureDetector(
                          onTap: () => context.push('/doctors'),
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                            decoration: BoxDecoration(color: Colors.white.withOpacity(0.2), borderRadius: BorderRadius.circular(20), border: Border.all(color: Colors.white30)),
                            child: const Row(
                              children: [Icon(Icons.add, color: Colors.white, size: 16), SizedBox(width: 4), Text('Book New', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13))],
                            ),
                          ),
                        ),
                      ],
                    ),
                    const Spacer(),
                    // Search bar
                    Container(
                      height: 44, // Slightly taller for better touch target
                      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(12)),
                      child: TextField(
                        onChanged: (v) => setState(() => _searchQuery = v),
                        decoration: const InputDecoration(
                          hintText: 'Search by doctor name...',
                          prefixIcon: Icon(Icons.search, size: 18, color: Colors.grey),
                          border: InputBorder.none,
                          contentPadding: EdgeInsets.symmetric(vertical: 12),
                          hintStyle: TextStyle(fontSize: 13),
                        ),
                      ),
                    ),
                    const SizedBox(height: 24), // Explicit guaranteed gap!
                  ],
                ),
              ),
            ),
            bottom: PreferredSize(
              preferredSize: const Size.fromHeight(57),
              child: Container(
                decoration: const BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
                ),
                padding: const EdgeInsets.only(top: 8),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    TabBar(
                      controller: _tabController,
                      labelColor: const Color(0xFF0D9488),
                      unselectedLabelColor: Colors.grey,
                      indicatorColor: const Color(0xFF0D9488),
                      indicatorWeight: 3,
                      labelStyle: const TextStyle(fontWeight: FontWeight.bold),
                      tabs: const [
                        Tab(text: 'Upcoming'),
                        Tab(text: 'Past'),
                      ],
                    ),
                    const Divider(height: 1, thickness: 1, color: Color(0xFFE2E8F0)),
                  ],
                ),
              ),
            ),
          ),
        ],
        body: _isLoading
            ? const Center(child: CircularProgressIndicator(color: Color(0xFF0D9488)))
            : TabBarView(
                controller: _tabController,
                children: [
                  _buildList(_filtered(_upcomingAppts), isUpcoming: true),
                  _buildList(_filtered(_pastAppts), isUpcoming: false),
                ],
              ),
      ),
    );
  }

  Widget _buildList(List<dynamic> list, {required bool isUpcoming}) {
    if (list.isEmpty) return _buildEmpty(isUpcoming);
    return RefreshIndicator(
      color: const Color(0xFF0D9488),
      onRefresh: _fetchAppointments,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: list.length,
        itemBuilder: (context, index) => _buildCard(list[index], isUpcoming: isUpcoming),
      ),
    );
  }

  Widget _buildEmpty(bool isUpcoming) {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 80, height: 80,
            decoration: BoxDecoration(color: const Color(0xFF0D9488).withOpacity(0.1), shape: BoxShape.circle),
            child: const Icon(Icons.calendar_today_outlined, color: Color(0xFF0D9488), size: 36),
          ),
          const SizedBox(height: 16),
          Text(isUpcoming ? 'No upcoming appointments' : 'No past appointments',
              style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold, color: Color(0xFF1E293B))),
          const SizedBox(height: 8),
          const Text('Book a consultation with our verified specialists.',
              textAlign: TextAlign.center, style: TextStyle(color: Colors.grey, fontSize: 13)),
          const SizedBox(height: 24),
          ElevatedButton.icon(
            onPressed: () => context.push('/doctors'),
            icon: const Icon(Icons.add, size: 18),
            label: const Text('Book Appointment'),
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFF0D9488),
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCard(dynamic appt, {required bool isUpcoming}) {
    // doctorInfo is a pre-populated summary from the backend
    final doctorInfo = appt['doctorInfo'] is Map ? appt['doctorInfo'] as Map : {};
    final doctorName = doctorInfo['doctorName']?.toString() ?? 'Doctor';
    final displayName = doctorName.startsWith('Dr.') ? doctorName : 'Dr. $doctorName';
    final specialty = doctorInfo['specialization']?.toString() ?? 'General Physician';
    final avatarUrl = doctorInfo['avatarUrl']?.toString() ?? '';
    final date = _formatDate(appt['date']);
    final time = appt['startTime']?.toString() ?? '';
    final type = appt['type']?.toString() ?? 'ONLINE';
    final status = appt['status']?.toString() ?? 'PENDING';
    final apptId = appt['_id']?.toString() ?? '';

    final homeAddress = appt['homeAddress'] is Map ? appt['homeAddress'] as Map : {};
    final patientAddress = homeAddress['fullAddress']?.toString() ?? '';
    final patientLat = homeAddress['lat'];
    final patientLng = homeAddress['lng'];

    final isOnline = type == 'ONLINE';
    final isConfirmed = status == 'CONFIRMED';

    // Build local asset path from avatarUrl and doctorName
    final assetPath = _resolveAsset(avatarUrl, displayName);

    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.06), blurRadius: 12, offset: const Offset(0, 4))],
      ),
      child: Column(
        children: [
          // Header strip
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            decoration: BoxDecoration(
              borderRadius: const BorderRadius.vertical(top: Radius.circular(20)),
              color: isOnline ? const Color(0xFF0D9488).withOpacity(0.08) : const Color(0xFF7C3AED).withOpacity(0.07),
            ),
            child: Row(
              children: [
                Icon(isOnline ? Icons.videocam_outlined : Icons.location_on_outlined,
                    color: isOnline ? const Color(0xFF0D9488) : const Color(0xFF7C3AED), size: 16),
                const SizedBox(width: 6),
                Text(isOnline ? 'Online Consultation' : 'In-Person Visit',
                    style: TextStyle(color: isOnline ? const Color(0xFF0D9488) : const Color(0xFF7C3AED),
                        fontWeight: FontWeight.bold, fontSize: 12)),
                const Spacer(),
                _buildStatusBadge(status),
              ],
            ),
          ),
          // Doctor info
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                Row(
                  children: [
                    CircleAvatar(
                      radius: 28,
                      backgroundColor: const Color(0xFF0D9488).withOpacity(0.1),
                      child: assetPath != null
                          ? ClipOval(
                              child: Image.asset(
                                assetPath,
                                width: 56, height: 56,
                                fit: BoxFit.cover,
                                errorBuilder: (_, __, ___) => const Icon(Icons.person, color: Color(0xFF0D9488), size: 28),
                              ),
                            )
                          : const Icon(Icons.person, color: Color(0xFF0D9488), size: 28),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(displayName, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFF1E293B))),
                          const SizedBox(height: 2),
                          Text(specialty, style: const TextStyle(color: Colors.grey, fontSize: 13)),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                // Date & Time row
                Row(
                  children: [
                    _infoChip(Icons.calendar_today, date),
                    const SizedBox(width: 10),
                    _infoChip(Icons.access_time, time.isNotEmpty ? _to12h(time) : '—'),
                  ],
                ),
                // Show patient home address for in-person
                if (!isOnline && patientAddress.isNotEmpty) ...[
                  const SizedBox(height: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                    decoration: BoxDecoration(
                      color: const Color(0xFF7C3AED).withOpacity(0.06),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: const Color(0xFF7C3AED).withOpacity(0.2)),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.home_outlined, color: Color(0xFF7C3AED), size: 14),
                        const SizedBox(width: 6),
                        Expanded(
                          child: Text(
                            patientAddress,
                            style: const TextStyle(fontSize: 11.5, color: Color(0xFF4B3B7C), height: 1.4),
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
                const SizedBox(height: 14),
                // Action buttons
                Row(
                  children: [
                    if (isOnline && isUpcoming) ...[
                      Expanded(
                        child: ElevatedButton.icon(
                          onPressed: isConfirmed && _joiningApptId == null
                              ? () => _joinVideoCall(appt, doctorName: displayName)
                              : null,
                          icon: _joiningApptId == apptId
                              ? const SizedBox(
                                  width: 16,
                                  height: 16,
                                  child: CircularProgressIndicator(
                                    color: Colors.white,
                                    strokeWidth: 2,
                                  ),
                                )
                              : const Icon(Icons.videocam, size: 16),
                          label: Text(
                            _joiningApptId == apptId
                                ? 'Connecting...'
                                : 'Join Consultation',
                            style: const TextStyle(fontSize: 13),
                          ),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: isConfirmed ? const Color(0xFF0D9488) : Colors.grey[300],
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(vertical: 10),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                            disabledBackgroundColor: Colors.grey[200],
                          ),
                        ),
                      ),
                    ] else if (!isOnline && isUpcoming) ...[
                      Expanded(
                        child: ElevatedButton.icon(
                          onPressed: () => _openPatientLocation(patientAddress, patientLat, patientLng),
                          icon: const Icon(Icons.directions, size: 16),
                          label: const Text('View Patient Location', style: TextStyle(fontSize: 13)),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: const Color(0xFF7C3AED),
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(vertical: 10),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                          ),
                        ),
                      ),
                    ] else ...[
                      Expanded(
                        child: OutlinedButton(
                          onPressed: null,
                          style: OutlinedButton.styleFrom(
                            foregroundColor: Colors.grey,
                            side: const BorderSide(color: Colors.grey),
                            padding: const EdgeInsets.symmetric(vertical: 10),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                          ),
                          child: Text(status == 'CANCELLED' ? 'Cancelled' : 'Completed', style: const TextStyle(fontSize: 13)),
                        ),
                      ),
                    ],
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatusBadge(String status) {
    final colors = {
      'PENDING': [const Color(0xFFFEF9C3), const Color(0xFFCA8A04)],
      'CONFIRMED': [const Color(0xFFDCFCE7), const Color(0xFF16A34A)],
      'CANCELLED': [const Color(0xFFFEE2E2), const Color(0xFFDC2626)],
      'COMPLETED': [const Color(0xFFE0E7FF), const Color(0xFF4338CA)],
    };
    final c = colors[status] ?? [const Color(0xFFF1F5F9), const Color(0xFF64748B)];
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
      decoration: BoxDecoration(color: c[0], borderRadius: BorderRadius.circular(20)),
      child: Text(status, style: TextStyle(color: c[1], fontSize: 11, fontWeight: FontWeight.bold)),
    );
  }

  Widget _infoChip(IconData icon, String label) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(color: const Color(0xFFF8FAFC), borderRadius: BorderRadius.circular(8), border: Border.all(color: const Color(0xFFE2E8F0))),
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        Icon(icon, size: 13, color: const Color(0xFF64748B)),
        const SizedBox(width: 5),
        Text(label, style: const TextStyle(fontSize: 12, color: Color(0xFF475569), fontWeight: FontWeight.w500)),
      ]),
    );
  }

  String _formatDate(dynamic raw) {
    if (raw == null) return '—';
    try {
      final d = DateTime.parse(raw.toString());
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      return '${weekdays[d.weekday - 1]}, ${months[d.month - 1]} ${d.day}';
    } catch (_) {
      return raw.toString();
    }
  }

  String _to12h(String time24) {
    try {
      final parts = time24.split(':');
      int hour = int.parse(parts[0]);
      final minute = parts[1];
      final period = hour >= 12 ? 'PM' : 'AM';
      if (hour > 12) hour -= 12;
      if (hour == 0) hour = 12;
      return '${hour.toString().padLeft(2, '0')}:$minute $period';
    } catch (_) {
      return time24;
    }
  }

   Future<void> _joinVideoCall(dynamic appt, {String doctorName = 'Doctor'}) async {
    final apptId = appt['_id']?.toString() ?? '';
    // doctorId may be a string or a populated object with _id
    final rawDocId = appt['doctorId'];
    final doctorId = rawDocId is Map ? (rawDocId['_id']?.toString() ?? '') : (rawDocId?.toString() ?? '');

    setState(() => _joiningApptId = apptId);

    try {
      // Single call: creates meeting if needed + returns SDK signature
      final res = await api.post('/zoom/join-sdk/$apptId', data: {
        'doctorId': doctorId,
      });

      if (res.data['success'] == true) {
        final data = res.data['data'];
        if (mounted) {
          context.push('/video_call', extra: {
            'appointmentId': apptId,
            'doctorId': doctorId,
            'patientId': appt['patientId']?.toString() ?? '',
            'doctorName': doctorName,
            'meetingNumber': data['meetingNumber']?.toString() ?? '',
            'meetingPassword': data['meetingPassword']?.toString() ?? '',
            'signature': data['signature']?.toString() ?? '',
            'sdkKey': data['sdkKey']?.toString() ?? '',
          });
        }
      } else {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Could not start video call. Please try again.'),
              backgroundColor: Colors.red,
            ),
          );
        }
      }
    } catch (e) {
      debugPrint('Join video call error: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error: ${e.toString().substring(0, 60)}'),
            backgroundColor: Colors.red,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _joiningApptId = null);
      }
    }
  }

  String? _resolveAsset(String avatarUrl, String doctorName) {
    final cleanAvatar = avatarUrl.replaceAll(RegExp(r'^/'), '').toLowerCase();
    final cleanName = doctorName.toLowerCase();
    
    // Map avatar URL or name fragments to actual asset filenames
    const assetMap = {
      'laxmi': 'assets/laxmi-singh2.jpeg',
      'priyanka': 'assets/priyanka-bhagat.jpeg',
      'bhagat': 'assets/priyanka-bhagat.jpeg',
      'shikha': 'assets/shikha-sharma.jpeg',
      'sharma': 'assets/shikha-sharma.jpeg',
      'ujjwal': 'assets/ujjawal2.jpeg',
      'aswiin': 'assets/aswiin.jpeg',
      'souvik': 'assets/souvik.jpeg',
      'ayushi': 'assets/ayushi.jpeg',
      'john': 'assets/user-avatar.png',
      'smith': 'assets/user-avatar.png',
      'avatar': 'assets/user-avatar.png',
    };
    
    // Try matching avatarUrl first
    if (cleanAvatar.isNotEmpty) {
      for (final entry in assetMap.entries) {
        if (cleanAvatar.contains(entry.key)) return entry.value;
      }
    }
    
    // Fallback to matching doctorName
    for (final entry in assetMap.entries) {
      if (cleanName.contains(entry.key)) return entry.value;
    }
    
    return null;
  }

  void _openPatientLocation(String address, dynamic lat, dynamic lng) async {
    String url;
    if (lat != null && lng != null) {
      url = 'https://www.google.com/maps/dir/?api=1&destination=$lat,$lng';
    } else if (address.isNotEmpty) {
      final encoded = Uri.encodeComponent(address);
      url = 'https://www.google.com/maps/search/?api=1&query=$encoded';
    } else {
      url = 'https://maps.google.com';
    }
    if (await canLaunchUrl(Uri.parse(url))) {
      await launchUrl(Uri.parse(url), webOnlyWindowName: '_blank');
    }
  }
}
