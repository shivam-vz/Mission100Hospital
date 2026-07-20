import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../auth/providers/auth_provider.dart';
import '../../../core/network/api_client.dart';
import 'package:dio/dio.dart';
import 'package:geolocator/geolocator.dart';
import '../../../core/app_config.dart';

class DashboardScreen extends ConsumerStatefulWidget {
  const DashboardScreen({super.key});

  @override
  ConsumerState<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends ConsumerState<DashboardScreen> {
  final PageController _pageController = PageController();
  int _currentSlide = 0;
  Timer? _timer;
  List<dynamic> _featuredDoctors = [];
  bool _isLoadingDoctors = true;
  String _currentLocationText = 'Locating...';

  final List<Map<String, String>> _heroSlides = [
    {
      'image': 'assets/hero-slide-1.png',
      'title': 'WORLD-CLASS FACILITIES',
      'subtitle': 'Experience the pinnacle of modern healthcare.'
    },
    {
      'image': 'assets/hero-slide-2.png',
      'title': 'ADVANCED TECHNOLOGY',
      'subtitle': 'State-of-the-art diagnostics and treatment.'
    },
    {
      'image': 'assets/hero-slide-3.png',
      'title': 'TOP SPECIALISTS',
      'subtitle': 'Consult with globally recognized medical experts.'
    }
  ];

  @override
  void initState() {
    super.initState();
    _fetchCurrentLocation();
    _fetchFeaturedDoctors();
    _fetchUpcomingAppointment();
    _timer = Timer.periodic(const Duration(seconds: 4), (Timer timer) {
      if (_currentSlide < _heroSlides.length - 1) {
        _currentSlide++;
      } else {
        _currentSlide = 0;
      }
      if (_pageController.hasClients) {
        _pageController.animateToPage(
          _currentSlide,
          duration: const Duration(milliseconds: 800),
          curve: Curves.easeInOut,
        );
      }
    });
  }

  static const Map<String, String> _doctorAssets = {
    'souvik':   'assets/souvik.jpeg',
    'ayushi':   'assets/ayushi.jpeg',
    'shikha':   'assets/shikha-sharma.jpeg',
    'ujjwal':   'assets/ujjawal2.jpeg',
    'laxmi':    'assets/laxmi-singh2.jpeg',
    'priyanka': 'assets/priyanka-bhagat.jpeg',
    'aswin':    'assets/aswiin.jpeg',
    'john':     'assets/user-avatar.png',
    'smith':    'assets/user-avatar.png',
    'priya':    'assets/user-avatar.png',
    'rahul':    'assets/user-avatar.png',
    'anita':    'assets/user-avatar.png',
    'suresh':   'assets/user-avatar.png',
  };

  static String? _resolveAsset(Map<dynamic, dynamic> doc) {
    final existing = doc['imagePath'] as String?;
    if (existing != null && existing.startsWith('assets/')) return existing;
    final profile = (doc['user'] as Map?)?['profile'] as Map?;
    final firstName = (profile?['firstName'] as String? ?? '').toLowerCase();
    return _doctorAssets[firstName];
  }

  Future<void> _fetchCurrentLocation() async {
    try {
      final position = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.low,
      );
      final dio = Dio();
      final response = await dio.get(
        'https://nominatim.openstreetmap.org/reverse',
        queryParameters: {
          'format': 'json',
          'lat': position.latitude,
          'lon': position.longitude,
          'zoom': 10,
        },
        options: Options(
          headers: {'User-Agent': 'Mission100HospitalMobileApp'},
        ),
      );
      
      if (response.statusCode == 200) {
        final address = response.data['address'];
        if (address != null) {
          final city = address['city'] ?? address['town'] ?? address['village'] ?? address['county'] ?? 'Unknown';
          final state = address['state'] ?? '';
          if (mounted) {
            setState(() {
              _currentLocationText = '$city, $state'.trim();
              if (_currentLocationText.endsWith(',')) _currentLocationText = _currentLocationText.substring(0, _currentLocationText.length - 1);
            });
          }
        }
      }
    } catch (e) {
      debugPrint('Error fetching location: $e');
      if (mounted) {
        setState(() {
          _currentLocationText = 'Unknown Location';
        });
      }
    }
  }

  Map<String, dynamic>? _upcomingAppointment;
  bool _isLoadingAppointment = true;

  Future<void> _fetchUpcomingAppointment() async {
    try {
      final res = await api.get('/appointments');
      if (res.data['success'] == true) {
        final all = res.data['data'] as List;
        final now = DateTime.now();
        List<dynamic> upcoming = [];
        for (final a in all) {
          try {
            if (a['status'] == 'CONFIRMED') {
              final date = DateTime.parse(a['date']);
              if (date.isAfter(now)) {
                upcoming.add(a);
              }
            }
          } catch (_) {
            if (a['status'] == 'CONFIRMED') {
              upcoming.add(a);
            }
          }
        }
        if (mounted) {
          setState(() {
            _upcomingAppointment = upcoming.isNotEmpty ? upcoming.first : null;
          });
        }
      }
    } catch (e) {
      debugPrint('Failed to fetch upcoming appointment: $e');
    } finally {
      if (mounted) setState(() => _isLoadingAppointment = false);
    }
  }

  String _formatAppointmentDate(String dateStr) {
    try {
      final date = DateTime.parse(dateStr).toLocal();
      final now = DateTime.now();
      final isToday = date.year == now.year && date.month == now.month && date.day == now.day;
      final isTomorrow = date.year == now.year && date.month == now.month && date.day == now.day + 1; 
      final monthStr = const ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.month - 1];
      final ampm = date.hour >= 12 ? 'PM' : 'AM';
      final hour = date.hour > 12 ? date.hour - 12 : (date.hour == 0 ? 12 : date.hour);
      final min = date.minute.toString().padLeft(2, '0');
      
      String dayPart = '${date.day} $monthStr';
      if (isToday) dayPart = 'Today';
      else if (isTomorrow) dayPart = 'Tomorrow';

      return '$dayPart, $hour:$min $ampm';
    } catch (_) {
      return dateStr;
    }
  }

  Future<void> _fetchFeaturedDoctors() async {
    try {
      final res = await api.get('/doctors/search');
      List<dynamic> loadedDocs = [];
      if (res.data['success'] == true) {
        final dynamicList = res.data['data'] as List;
        loadedDocs = dynamicList.map((doc) {
          final mappedDoc = Map<String, dynamic>.from(doc);
          mappedDoc['user'] = doc['userId'];
          mappedDoc['imagePath'] = _resolveAsset(mappedDoc);
          return mappedDoc;
        }).toList();
      }

      final staticDocs = [
        {
          '_id': 'static-1',
          'user': {'profile': {'firstName': 'Souvik', 'lastName': 'Mahapatra'}},
          'specialization': 'General Physician (MBBS)',
          'experience': 8,
          'consultationFee': 499,
          'rating': '4.9',
          'qualification': 'MBBS, MD',
          'bio': 'Dr. Souvik Mahapatra is an experienced general physician with 8+ years of practice. Specializes in preventive care, lifestyle medicine and chronic disease management.',
          'about': '"Comprehensive Medical Care & Patient Management" — Dedicated General Physician committed to holistic healthcare and preventive medicine.',
          'specialties': ['Comprehensive Medical Care', 'Patient Management', 'Preventive Healthcare'],
          'imagePath': 'assets/souvik.jpeg'
        },
        {
          '_id': 'static-2',
          'user': {'profile': {'firstName': 'Ayushi', 'lastName': 'Gangwar'}},
          'specialization': 'Nutritionist & Dietitian',
          'experience': 6,
          'consultationFee': 399,
          'rating': '4.8',
          'qualification': 'M.Sc (Food and Nutrition)',
          'bio': 'Dr. Ayushi Gangwar is a certified nutritionist and dietitian. She creates personalized diet plans for weight management, PCOS, diabetes, and sports nutrition.',
          'about': '"Clinical Nutrition & Personalized Diet Planning" — Expert Dietitian providing evidence-based dietary guidance for better health.',
          'specialties': ['Diabetes Management', 'Hypertension', 'Weight Management', 'Gluten-Free Diets'],
          'imagePath': 'assets/ayushi.jpeg'
        },
        {
          '_id': 'static-3',
          'user': {'profile': {'firstName': 'Shikha', 'lastName': 'Sharma'}},
          'specialization': 'Clinical Nutritionist',
          'experience': 5,
          'consultationFee': 349,
          'rating': '4.7',
          'qualification': 'MSc Nutrition Science',
          'bio': 'Shikha Sharma is a clinical nutritionist focusing on therapeutic diets, gut health, and metabolic disorders. She helps patients achieve lasting lifestyle changes.',
          'about': '"Clinical Nutrition & Hospital-Based Diet Planning" — Experienced clinical nutritionist creating balanced diet plans for vegetarian and non-vegetarian lifestyles.',
          'specialties': ['Clinical Nutrition', 'Vegetarian & Non-Vegetarian Diets', 'Medical Nutritional Therapy'],
          'imagePath': 'assets/shikha-sharma.jpeg'
        },
        {
          '_id': 'static-4',
          'user': {'profile': {'firstName': 'Ujjwal', 'lastName': 'Kumar'}},
          'specialization': 'Homeopathic Doctor',
          'experience': 10,
          'consultationFee': 299,
          'rating': '4.8',
          'qualification': 'BHMS',
          'bio': 'Dr. Ujjwal Kumar is a seasoned homeopathic physician with over 10 years of experience treating chronic illnesses, skin conditions, and autoimmune disorders naturally.',
          'about': '"Holistic Healthcare & Patient Management" — Dedicated healthcare professional committed to holistic patient care with expertise in homeopathic medicine.',
          'specialties': ['Holistic Healthcare', 'Homeopathic Treatment', 'Patient Management', 'Emergency Handling'],
          'imagePath': 'assets/ujjawal2.jpeg'
        },
        {
          '_id': 'static-5',
          'user': {'profile': {'firstName': 'Laxmi', 'lastName': 'Singh'}},
          'specialization': 'Yoga & Wellness Expert',
          'experience': 7,
          'consultationFee': 249,
          'rating': '4.9',
          'qualification': 'PG Diploma in Yoga Education',
          'bio': 'Laxmi Singh is a certified yoga educator and wellness coach. She offers personalized yoga therapy sessions for stress relief, flexibility, back pain and mental health.',
          'about': '"Yoga Teaching, Evaluation & Holistic Wellness" — Certified Yoga Instructor combining traditional yoga practices with modern wellness techniques.',
          'specialties': ['Yoga Teaching', 'Yoga Evaluation', 'Stress Management', 'Holistic Wellness', 'Lifestyle Improvement'],
          'imagePath': 'assets/laxmi-singh2.jpeg'
        },
        {
          '_id': 'static-6',
          'user': {'profile': {'firstName': 'Priyanka', 'lastName': 'Bhagat'}},
          'specialization': 'Certified Nutritionist',
          'experience': 4,
          'consultationFee': 329,
          'rating': '4.8',
          'qualification': 'Certified Nutritionist & Health Coach',
          'bio': 'Priyanka Bhagat is a certified nutritionist and health coach. She specializes in weight management, hormonal balance, and plant-based nutrition plans.',
          'about': '"Weight Management, Nutrition Counseling & Holistic Wellness" — 6+ years experience, 100+ clients guided toward healthier lifestyles through personalized nutrition strategies.',
          'specialties': ['Weight Loss Management', 'Nutrition Counseling', 'Lifestyle Modification', 'Gut Health'],
          'imagePath': 'assets/priyanka-bhagat.jpeg'
        },
        {
          '_id': 'static-7',
          'user': {'profile': {'firstName': 'Aswin', 'lastName': 'Kumar'}},
          'specialization': 'Fitness Coach',
          'experience': 5,
          'consultationFee': 199,
          'rating': '4.7',
          'qualification': 'Certified Personal Trainer',
          'bio': 'Aswin Kumar is a certified fitness coach with expertise in strength training, weight loss, and functional fitness. He creates custom workout plans for all fitness levels.',
          'about': '"Certified Fitness Trainer and Gym Coach with dedicated experience." — Anytime Fitness trainer providing holistic fitness solutions and personal training.',
          'specialties': ['Strength Training', 'Body Conditioning', 'Weight Management', 'Gym Coaching'],
          'imagePath': 'assets/aswiin.jpeg'
        }
      ];

      if (mounted) {
        setState(() => _featuredDoctors = loadedDocs);
      }
    } catch (e) {
      debugPrint('Failed to fetch featured doctors: $e');
    } finally {
      if (mounted) setState(() => _isLoadingDoctors = false);
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authProvider);
    final String firstName = authState.user?['profile']?['firstName'] ?? 'Guest';
    final String? avatarUrl = authState.user?['avatarUrl'];

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      body: SafeArea(
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // ═══════════════════════════════════════
              // LOCATION SELECTOR & HEADER AREA
              // ═══════════════════════════════════════
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // Location
                    Row(
                      children: [
                        const Icon(Icons.location_on, color: Colors.blue, size: 18),
                        const SizedBox(width: 8),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Current Location', style: TextStyle(fontSize: 11, color: Colors.grey, fontWeight: FontWeight.bold)),
                            Text(_currentLocationText, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w900, color: Color(0xFF111827))),
                          ],
                        ),
                        const SizedBox(width: 4),
                        const Icon(Icons.keyboard_arrow_down, size: 18),
                      ],
                    ),
                    const SizedBox(height: 16),

                    // Profile Row
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Container(
                              width: 48,
                              height: 48,
                              decoration: BoxDecoration(
                                shape: BoxShape.circle,
                                border: Border.all(color: const Color(0xFFE2E8F0), width: 2),
                                image: const DecorationImage(image: AssetImage('assets/user-avatar.png'), fit: BoxFit.cover),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text('Hi, $firstName', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w900, color: Color(0xFF111827), letterSpacing: -0.5)),
                                const SizedBox(height: 4),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                  decoration: BoxDecoration(
                                    gradient: const LinearGradient(colors: [Color(0xFFD97706), Color(0xFFF59E0B)]),
                                    borderRadius: BorderRadius.circular(16),
                                    boxShadow: const [BoxShadow(color: Color(0x33D97706), blurRadius: 6, offset: Offset(0, 2))],
                                  ),
                                  child: const Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Icon(Icons.workspace_premium, color: Colors.white, size: 12),
                                      SizedBox(width: 4),
                                      Text('Wellness Plus', style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 0.2)),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                        InkWell(
                          onTap: () => context.push('/profile'),
                          borderRadius: BorderRadius.circular(24),
                          child: Container(
                            width: 48,
                            height: 48,
                            padding: const EdgeInsets.all(2),
                            decoration: const BoxDecoration(
                              shape: BoxShape.circle,
                              gradient: LinearGradient(
                                colors: [Color(0xFF3B82F6), Color(0xFF8B5CF6)],
                                begin: Alignment.topLeft,
                                end: Alignment.bottomRight,
                              ),
                              boxShadow: [BoxShadow(color: Color(0x263B82F6), blurRadius: 10, offset: Offset(0, 4))],
                            ),
                            child: Container(
                              decoration: BoxDecoration(
                                color: Colors.white,
                                shape: BoxShape.circle,
                                border: Border.all(color: Colors.white, width: 2),
                                image: avatarUrl != null
                                    ? DecorationImage(image: NetworkImage(avatarUrl), fit: BoxFit.cover)
                                    : null,
                              ),
                              child: avatarUrl == null 
                                  ? const Icon(Icons.person_rounded, color: Color(0xFF8B5CF6), size: 24)
                                  : null,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),

                    // Search Bar
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      height: 52,
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(26),
                        border: Border.all(color: Colors.grey.shade100),
                        boxShadow: const [BoxShadow(color: Color(0x0A000000), blurRadius: 16, offset: Offset(0, 8))],
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.search, color: Color(0xFF9CA3AF)),
                          const SizedBox(width: 12),
                          Expanded(
                            child: TextField(
                              onSubmitted: (val) {
                                if (val.trim().isNotEmpty) {
                                  context.push('/doctors'); // Real app would pass state
                                }
                              },
                              decoration: const InputDecoration(
                                hintText: 'Search doctors, clinics, specialties...',
                                hintStyle: TextStyle(fontSize: 14, color: Color(0xFF9CA3AF), fontWeight: FontWeight.w500),
                                border: InputBorder.none,
                              ),
                            ),
                          ),
                          Container(
                            width: 1,
                            height: 24,
                            color: const Color(0xFFE2E8F0),
                            margin: const EdgeInsets.symmetric(horizontal: 12),
                          ),
                          const Icon(Icons.tune, color: Color(0xFF4F46E5), size: 20),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 8),

              // ═══════════════════════════════════════
              // HERO BANNER SLIDER
              // ═══════════════════════════════════════
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Column(
                  children: [
                    Container(
                      height: 220,
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(24),
                        boxShadow: const [BoxShadow(color: Color(0x1A000000), blurRadius: 20, offset: Offset(0, 8))],
                      ),
                      clipBehavior: Clip.antiAlias,
                      child: PageView.builder(
                        controller: _pageController,
                        onPageChanged: (idx) => setState(() => _currentSlide = idx),
                        itemCount: _heroSlides.length,
                        itemBuilder: (context, index) {
                          return Stack(
                            fit: StackFit.expand,
                            children: [
                              Image.asset(
                                _heroSlides[index]['image']!, 
                                fit: BoxFit.cover,
                                alignment: Alignment.centerRight,
                              ),
                              Container(
                                decoration: const BoxDecoration(
                                  gradient: LinearGradient(
                                    colors: [Color(0xE60F172A), Color(0x990F172A), Colors.transparent],
                                    begin: Alignment.centerLeft,
                                    end: Alignment.centerRight,
                                  ),
                                ),
                              ),
                              Positioned(
                                left: 24,
                                top: 0,
                                bottom: 0,
                                width: MediaQuery.of(context).size.width * 0.6,
                                child: Column(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      _heroSlides[index]['title']!, 
                                      style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: Colors.white, height: 1.1, letterSpacing: 0.5)
                                    ),
                                    const SizedBox(height: 8),
                                    Text(
                                      _heroSlides[index]['subtitle']!, 
                                      style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: Colors.white.withOpacity(0.95), height: 1.4)
                                    ),
                                    const SizedBox(height: 16),
                                    ElevatedButton(
                                      onPressed: () {
                                        // TODO: Add booking action
                                      },
                                      style: ElevatedButton.styleFrom(
                                        backgroundColor: Colors.white,
                                        foregroundColor: const Color(0xFF0F172A),
                                        elevation: 0,
                                        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
                                        shape: RoundedRectangleBorder(
                                          borderRadius: BorderRadius.circular(20),
                                        ),
                                      ),
                                      child: const Text('Book Now', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold)),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          );
                        },
                      ),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: List.generate(
                        _heroSlides.length,
                        (index) => AnimatedContainer(
                          duration: const Duration(milliseconds: 300),
                          margin: const EdgeInsets.symmetric(horizontal: 4),
                          height: 6,
                          width: _currentSlide == index ? 24 : 8,
                          decoration: BoxDecoration(
                            color: _currentSlide == index ? const Color(0xFF4F46E5) : Colors.grey.shade300,
                            borderRadius: BorderRadius.circular(4),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              // ═══════════════════════════════════════
              // UPCOMING APPOINTMENT
              // ═══════════════════════════════════════
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Upcoming Appointment', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900, color: Color(0xFF111827))),
                    const SizedBox(height: 12),
                    if (_isLoadingAppointment)
                      const Center(child: Padding(padding: EdgeInsets.all(16), child: CircularProgressIndicator(color: Color(0xFF4F46E5))))
                    else if (_upcomingAppointment == null)
                      // Edge case: No upcoming appointments
                      Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF9FAFB),
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: const Color(0xFFEEF2F6), width: 2),
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 48,
                              height: 48,
                              decoration: const BoxDecoration(color: Color(0xFFF3F4F6), shape: BoxShape.circle),
                              child: const Icon(Icons.event_available_rounded, color: Color(0xFF9CA3AF), size: 24),
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text('No scheduled appointments', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: Color(0xFF4B5563))),
                                  const SizedBox(height: 4),
                                  const Text('Book a consultation today.', style: TextStyle(fontSize: 12, color: Color(0xFF6B7280))),
                                ],
                              ),
                            ),
                            TextButton(
                              onPressed: () => context.push('/doctors'),
                              style: TextButton.styleFrom(
                                backgroundColor: const Color(0xFF4F46E5).withOpacity(0.1),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                              ),
                              child: const Text('Book Now', style: TextStyle(color: Color(0xFF4F46E5), fontSize: 13, fontWeight: FontWeight.bold)),
                            )
                          ],
                        ),
                      )
                    else
                      Builder(builder: (context) {
                        final a = _upcomingAppointment!;
                        final doctorInfo = a['doctorInfo'] is Map ? a['doctorInfo'] as Map : {};
                        final doctorName = doctorInfo['doctorName']?.toString() ?? 'Doctor';
                        final name = doctorName.startsWith('Dr.') ? doctorName : 'Dr. $doctorName';
                        final avatarUrl = doctorInfo['avatarUrl']?.toString() ?? '';
                        final type = a['type']?.toString() ?? 'ONLINE';
                        final isOnline = type == 'ONLINE';
                        final dateFormatted = _formatAppointmentDate(a['date'] ?? '');
                        
                        // Map avatar URL or name fragments to actual asset filenames
                        String? assetPath;
                        final cleanAvatar = avatarUrl.replaceAll(RegExp(r'^/'), '').toLowerCase();
                        final cleanName = name.toLowerCase();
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
                        
                        for (final entry in assetMap.entries) {
                          if (cleanAvatar.contains(entry.key) || cleanName.contains(entry.key)) {
                            assetPath = entry.value;
                            break;
                          }
                        }

                        return Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(color: const Color(0xFFEEF2F6)),
                            boxShadow: const [BoxShadow(color: Color(0x08000000), blurRadius: 16, offset: Offset(0, 8))],
                          ),
                          child: Row(
                            children: [
                              Container(
                                width: 56,
                                height: 56,
                                decoration: BoxDecoration(
                                  borderRadius: BorderRadius.circular(16),
                                  color: const Color(0xFFF3F4F6),
                                ),
                                child: assetPath != null
                                    ? ClipRRect(
                                        borderRadius: BorderRadius.circular(16),
                                        child: Image.asset(assetPath, fit: BoxFit.cover),
                                      )
                                    : const Icon(Icons.person, color: Color(0xFF9CA3AF), size: 28),
                              ),
                              const SizedBox(width: 16),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(name, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: Color(0xFF111827))),
                                    const SizedBox(height: 4),
                                    Text('$dateFormatted • ${isOnline ? 'Video Call' : 'In-Person'}', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: const Color(0xFF4F46E5).withOpacity(0.9))),
                                  ],
                                ),
                              ),
                              Container(
                                width: 40,
                                height: 40,
                                decoration: BoxDecoration(color: isOnline ? const Color(0xFFEEF2FF) : const Color(0xFFF0FDF4), shape: BoxShape.circle),
                                child: Icon(isOnline ? Icons.videocam_rounded : Icons.local_hospital_rounded, color: isOnline ? const Color(0xFF4F46E5) : const Color(0xFF10B981), size: 20),
                              ),
                            ],
                          ),
                        );
                      }),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              // ═══════════════════════════════════════
              // QUICK ACTION GRID
              // ═══════════════════════════════════════
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16.0),
                child: GridView.count(
                  crossAxisCount: 2,
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  mainAxisSpacing: 12,
                  crossAxisSpacing: 12,
                  childAspectRatio: 1.35,
                  children: [
                    _buildActionItem(context, 'My Appointments', Icons.calendar_month, const Color(0xFFEEF2FF), const Color(0xFF4F46E5), () => context.go('/appointments')),
                    _buildActionItem(context, 'Consult Online', Icons.video_camera_front, const Color(0xFFFEF2F2), const Color(0xFFEF4444), () => context.push('/doctors')),
                    _buildActionItem(context, 'Wellness', Icons.article_rounded, const Color(0xFFF0FDF4), const Color(0xFF22C55E), () => context.go('/health_feed')),
                    AppConfig.isPlayStoreMode
                        ? _buildActionItem(context, 'Health Tips', Icons.tips_and_updates_rounded, const Color(0xFFFDF4FF), const Color(0xFFD946EF), () => context.go('/health_feed'))
                        : _buildActionItem(context, 'Ask Medical AI', Icons.smart_toy_rounded, const Color(0xFFFDF4FF), const Color(0xFFD946EF), () => context.go('/ai_assistant')),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              // ═══════════════════════════════════════
              // FEATURED DOCTORS
              // ═══════════════════════════════════════
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16.0),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Top Specialists', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900, color: Color(0xFF111827))),
                    TextButton(onPressed: () => context.push('/doctors'), child: const Text('See All', style: TextStyle(color: Color(0xFF4F46E5), fontWeight: FontWeight.bold))),
                  ],
                ),
              ),
              if (_isLoadingDoctors)
                const Padding(
                  padding: EdgeInsets.all(32.0),
                  child: Center(child: CircularProgressIndicator(color: Color(0xFF10B981))),
                )
              else if (_featuredDoctors.isEmpty)
                const Padding(
                  padding: EdgeInsets.all(32.0),
                  child: Center(child: Text('No featured doctors available.', style: TextStyle(color: Colors.grey))),
                )
              else
                SizedBox(
                  height: 350, // Increased height to fit full descriptions
                  child: ListView.builder(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 16.0),
                    itemCount: _featuredDoctors.length,
                    itemBuilder: (context, index) {
                      return Padding(
                        padding: const EdgeInsets.only(right: 16.0),
                        child: SizedBox(
                          width: MediaQuery.of(context).size.width * 0.8,
                          child: _buildFeaturedDoctorCard(context, _featuredDoctors[index]),
                        ),
                      );
                    },
                  ),
                ),
              const SizedBox(height: 16),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildActionItem(BuildContext context, String title, IconData iconData, Color bgColor, Color iconColor, VoidCallback onTap) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(20),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: bgColor,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: Colors.white, width: 2),
          boxShadow: [BoxShadow(color: iconColor.withOpacity(0.1), blurRadius: 12, offset: const Offset(0, 4))],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(color: Colors.white, shape: BoxShape.circle, boxShadow: [BoxShadow(color: iconColor.withOpacity(0.15), blurRadius: 8, offset: const Offset(0, 4))]),
              child: Icon(iconData, color: iconColor, size: 20),
            ),
            Text(title, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: const Color(0xFF111827).withOpacity(0.8), height: 1.1)),
          ],
        ),
      ),
    );
  }

  Widget _buildFeaturedDoctorCard(BuildContext context, dynamic doc) {
    final user = doc['user'] ?? {};
    final profile = user['profile'] ?? {};
    final name = 'Dr. ${profile['firstName'] ?? ''} ${profile['lastName'] ?? ''}'.trim();
    final specialty = doc['specialization'] ?? doc['specialty'] ?? 'General Practitioner';
    final rating = doc['rating']?.toString() ?? '4.8';
    final about = doc['about'] ?? doc['bio'] ?? 'Experienced physician committed to holistic healthcare.';
    final imagePath = doc['imagePath'] ?? 'assets/user-avatar.png';
    final doctorId = doc['_id']?.toString();
    List<String> tags = (doc['specialties'] as List?)?.map((e) => e.toString()).toList() ?? [specialty];
    if (tags.length > 3) tags = tags.sublist(0, 3); // max 3 tags

    return Container(
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: Colors.grey.shade200),
          boxShadow: const [BoxShadow(color: Color(0x0D000000), blurRadius: 20, offset: Offset(0, 4))],
        ),
        clipBehavior: Clip.antiAlias,
        child: Column(
          children: [
            // Dark Gradient Header
            Container(
              padding: const EdgeInsets.all(16),
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [Color(0xFF0F172A), Color(0xFF1E3A5F), Color(0xFF065F46)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
              ),
              child: Row(
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(18),
                    child: Container(
                      width: 64,
                      height: 64,
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(18),
                        border: Border.all(color: const Color(0x4DFFFFFF), width: 2.5),
                        boxShadow: const [BoxShadow(color: Color(0x4D000000), blurRadius: 16, offset: Offset(0, 4))],
                      ),
                      child: Image.asset(
                        imagePath,
                        width: 64,
                        height: 64,
                        fit: BoxFit.cover,
                        errorBuilder: (_, __, ___) => Container(
                          width: 64,
                          height: 64,
                          color: const Color(0xFF134E4A),
                          child: const Icon(Icons.person, color: Colors.white, size: 32),
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(name, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w800)),
                        const SizedBox(height: 4),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                          decoration: BoxDecoration(color: const Color(0x3310B981), borderRadius: BorderRadius.circular(8)),
                          child: Text(specialty, style: const TextStyle(color: Color(0xFF10B981), fontSize: 10, fontWeight: FontWeight.w700, letterSpacing: 0.5)),
                        ),
                        const SizedBox(height: 6),
                        Row(
                          children: [
                            const Icon(Icons.verified, color: Color(0xFF10B981), size: 12),
                            const SizedBox(width: 4),
                            Expanded(
                              child: Text(
                                'Mission100Hospital Verified',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(color: const Color(0xFF6EE7B7), fontSize: 10, fontWeight: FontWeight.w600),
                              ),
                            ),
                          ],
                        )
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    decoration: BoxDecoration(color: const Color(0x1EFFFFFF), borderRadius: BorderRadius.circular(12)),
                    child: Column(
                      children: [
                        Text('⭐ $rating', style: const TextStyle(color: Color(0xFFFBBF24), fontSize: 13, fontWeight: FontWeight.w800)),
                        const Text('Rating', style: TextStyle(color: Color(0xFF94A3B8), fontSize: 9, fontWeight: FontWeight.w600)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            // Body
            Expanded(
              child: Padding(
                padding: const EdgeInsets.all(12),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(about, style: const TextStyle(color: Color(0xFF4B5563), fontSize: 12, height: 1.4)),
                    const SizedBox(height: 8),
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: tags.map((tag) => Container(
                          margin: const EdgeInsets.only(right: 6),
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                          decoration: BoxDecoration(color: const Color(0xFFDCFCE7), borderRadius: BorderRadius.circular(8)),
                          child: Text(tag, style: const TextStyle(color: Color(0xFF065F46), fontSize: 11, fontWeight: FontWeight.w600)),
                        )).toList(),
                      ),
                    ),
                    const SizedBox(height: 14),
                  InkWell(
                    onTap: () {
                      context.push('/doctor_detail', extra: {
                        'doctorId': doctorId,
                        'doctor': doc,
                      });
                    },
                    borderRadius: BorderRadius.circular(14),
                    child: Container(
                      padding: const EdgeInsets.symmetric(vertical: 13),
                      decoration: BoxDecoration(
                        gradient: const LinearGradient(colors: [Color(0xFF10B981), Color(0xFF059669)]),
                        borderRadius: BorderRadius.circular(14),
                        boxShadow: const [BoxShadow(color: Color(0x4D10B981), blurRadius: 16, offset: Offset(0, 4))],
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: const [
                          Text('View Details & Book', style: TextStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.w700)),
                          SizedBox(width: 8),
                          Icon(Icons.arrow_forward, color: Colors.white, size: 16),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            ),
          ],
        ),
      );
  }
}
