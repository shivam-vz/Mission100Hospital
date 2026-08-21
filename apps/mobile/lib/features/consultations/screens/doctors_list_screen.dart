import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/network/api_client.dart';

class DoctorsListScreen extends ConsumerStatefulWidget {
  const DoctorsListScreen({super.key});

  @override
  ConsumerState<DoctorsListScreen> createState() => _DoctorsListScreenState();
}

class _DoctorsListScreenState extends ConsumerState<DoctorsListScreen> {
  List<dynamic> _doctors = [];
  bool _isLoading = true;
  String _searchQuery = '';
  String _activeFilter = 'All';
  Timer? _debounceTimer;

  final List<String> _filters = ['All', 'General Physician', 'Nutritionist', 'Homeopath', 'Yoga Expert', 'Fitness Coach'];

  // Map doctor first names to their local asset images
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
    // Already has a valid local asset path (static docs)
    final existing = doc['imagePath'] as String?;
    if (existing != null && existing.startsWith('assets/')) return existing;
    // Try matching by first name from user profile
    final profile = (doc['user'] as Map?)?['profile'] as Map?;
    final firstName = (profile?['firstName'] as String? ?? '').toLowerCase();
    return _doctorAssets[firstName];
  }

  @override
  void initState() {
    super.initState();
    _fetchDoctors();
  }

  @override
  void dispose() {
    _debounceTimer?.cancel();
    super.dispose();
  }

  void _onSearchChanged(String query) {
    setState(() => _searchQuery = query);
    if (_debounceTimer?.isActive ?? false) _debounceTimer!.cancel();
    _debounceTimer = Timer(const Duration(milliseconds: 500), () {
      _fetchDoctors();
    });
  }

  void _onFilterChanged(String filter) {
    setState(() => _activeFilter = filter);
    _fetchDoctors();
  }

  Future<void> _fetchDoctors() async {
    setState(() => _isLoading = true);
    try {
      final res = await api.get('/doctors/search');
      List<dynamic> loadedDocs = [];
      if (res.data['success'] == true) {
        final dynamicList = res.data['data'] as List;
        loadedDocs = dynamicList.map((doc) {
          final mappedDoc = Map<String, dynamic>.from(doc);
          mappedDoc['user'] = doc['userId'];
          // Resolve the correct local asset using the name lookup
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
          'consultationFee': 999,
          'onlineConsultationFee': 499,
          'rating': '4.9',
          'qualification': 'MBBS, MD',
          'bio': 'Dr. Souvik Mahapatra is an experienced general physician with 8+ years of practice. Specializes in preventive care, lifestyle medicine and chronic disease management.',
          'imagePath': 'assets/souvik.jpeg'
        },
        {
          '_id': 'static-2',
          'user': {'profile': {'firstName': 'Ayushi', 'lastName': 'Gangwar'}},
          'specialization': 'Nutritionist & Dietitian',
          'experience': 6,
          'consultationFee': 999,
          'onlineConsultationFee': 499,
          'rating': '4.8',
          'qualification': 'M.Sc (Food and Nutrition)',
          'bio': 'Dr. Ayushi Gangwar is a certified nutritionist and dietitian. She creates personalized diet plans for weight management, PCOS, diabetes, and sports nutrition.',
          'imagePath': 'assets/ayushi.jpeg'
        },
        {
          '_id': 'static-3',
          'user': {'profile': {'firstName': 'Shikha', 'lastName': 'Sharma'}},
          'specialization': 'Clinical Nutritionist',
          'experience': 5,
          'consultationFee': 999,
          'onlineConsultationFee': 499,
          'rating': '4.7',
          'qualification': 'MSc Nutrition Science',
          'bio': 'Shikha Sharma is a clinical nutritionist focusing on therapeutic diets, gut health, and metabolic disorders. She helps patients achieve lasting lifestyle changes.',
          'imagePath': 'assets/shikha-sharma.jpeg'
        },
        {
          '_id': 'static-4',
          'user': {'profile': {'firstName': 'Ujjwal', 'lastName': 'Kumar'}},
          'specialization': 'Homeopathic Doctor',
          'experience': 10,
          'consultationFee': 999,
          'onlineConsultationFee': 499,
          'rating': '4.8',
          'qualification': 'BHMS',
          'bio': 'Dr. Ujjwal Kumar is a seasoned homeopathic physician with over 10 years of experience treating chronic illnesses, skin conditions, and autoimmune disorders naturally.',
          'imagePath': 'assets/ujjawal2.jpeg'
        },
        {
          '_id': 'static-5',
          'user': {'profile': {'firstName': 'Laxmi', 'lastName': 'Singh'}},
          'specialization': 'Yoga & Wellness Expert',
          'experience': 7,
          'consultationFee': 999,
          'onlineConsultationFee': 499,
          'rating': '4.9',
          'qualification': 'PG Diploma in Yoga Education',
          'bio': 'Laxmi Singh is a certified yoga educator and wellness coach. She offers personalized yoga therapy sessions for stress relief, flexibility, back pain and mental health.',
          'imagePath': 'assets/laxmi-singh2.jpeg'
        },
        {
          '_id': 'static-6',
          'user': {'profile': {'firstName': 'Priyanka', 'lastName': 'Bhagat'}},
          'specialization': 'Certified Nutritionist',
          'experience': 4,
          'consultationFee': 999,
          'onlineConsultationFee': 499,
          'rating': '4.8',
          'qualification': 'Certified Nutritionist & Health Coach',
          'bio': 'Priyanka Bhagat is a certified nutritionist and health coach. She specializes in weight management, hormonal balance, and plant-based nutrition plans.',
          'imagePath': 'assets/priyanka-bhagat.jpeg'
        },
        {
          '_id': 'static-7',
          'user': {'profile': {'firstName': 'Aswin', 'lastName': 'Kumar'}},
          'specialization': 'Fitness Coach',
          'experience': 5,
          'consultationFee': 999,
          'onlineConsultationFee': 499,
          'rating': '4.7',
          'qualification': 'Certified Personal Trainer',
          'bio': 'Aswin Kumar is a certified fitness coach with expertise in strength training, weight loss, and functional fitness. He creates custom workout plans for all fitness levels.',
          'imagePath': 'assets/aswiin.jpeg'
        }
      ];

      var filtered = loadedDocs;
      if (_searchQuery.isNotEmpty) {
        filtered = filtered.where((doc) {
          final profile = (doc['user'] as Map<String, dynamic>?)?['profile'] as Map<String, dynamic>?;
          final name = '${profile?['firstName'] ?? ''} ${profile?['lastName'] ?? ''}'.toLowerCase();
          return name.contains(_searchQuery.toLowerCase());
        }).toList();
      }

      if (_activeFilter != 'All') {
        filtered = filtered.where((doc) {
          final specialty = (doc['specialization'] ?? doc['specialty'] ?? '').toString().toLowerCase();
          if (_activeFilter == 'General Physician') {
            return specialty.contains('general physician') || specialty.contains('mbbs');
          }
          if (_activeFilter == 'Nutritionist') {
            return specialty.contains('nutritionist') || specialty.contains('dietitian');
          }
          if (_activeFilter == 'Homeopath') {
            return specialty.contains('homeopath');
          }
          if (_activeFilter == 'Yoga Expert') {
            return specialty.contains('yoga') || specialty.contains('wellness');
          }
          if (_activeFilter == 'Fitness Coach') {
            return specialty.contains('fitness') || specialty.contains('trainer') || specialty.contains('coach');
          }
          return false;
        }).toList();
      }

      if (mounted) setState(() => _doctors = filtered);
    } catch (e) {
      debugPrint('Failed to fetch doctors: $e');
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        leading: IconButton(icon: const Icon(Icons.arrow_back, color: Colors.black), onPressed: () => context.pop()),
        title: const Text('Find a Doctor', style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold, fontSize: 18)),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(130),
          child: Column(
            children: [
              // Search
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                child: TextField(
                  onChanged: _onSearchChanged,
                  decoration: InputDecoration(
                    hintText: 'Search doctors, specialties...',
                    prefixIcon: const Icon(Icons.search),
                    filled: true,
                    fillColor: Colors.grey[100],
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
                  ),
                ),
              ),
              // Filters
              SizedBox(
                height: 50,
                child: ListView.builder(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  itemCount: _filters.length,
                  itemBuilder: (context, index) {
                    final filter = _filters[index];
                    final isActive = _activeFilter == filter;
                    return Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 4),
                      child: FilterChip(
                        label: Text(filter, style: TextStyle(color: isActive ? Colors.white : Colors.grey[700], fontWeight: FontWeight.bold)),
                        selected: isActive,
                        onSelected: (_) => _onFilterChanged(filter),
                        backgroundColor: Colors.white,
                        selectedColor: Colors.teal,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20), side: BorderSide(color: isActive ? Colors.teal : Colors.grey[300]!)),
                        showCheckmark: false,
                      ),
                    );
                  },
                ),
              ),
              const SizedBox(height: 8),
            ],
          ),
        ),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: Colors.teal))
          : _doctors.isEmpty
              ? const Center(child: Text('No doctors found.', style: TextStyle(color: Colors.grey)))
              : ListView.builder(
                  padding: const EdgeInsets.all(20),
                  itemCount: _doctors.length,
                  itemBuilder: (context, index) {
                    final doc = _doctors[index];
                    return _buildDoctorCard(doc);
                  },
                ),
    );
  }

  Widget _buildDoctorCard(dynamic doc) {
    final user = doc['user'] ?? {};
    final profile = user['profile'] ?? {};
    final name = 'Dr. ${profile['firstName'] ?? ''} ${profile['lastName'] ?? ''}'.trim();
    final specialty = doc['specialization'] ?? doc['specialty'] ?? 'General Practitioner';
    final exp = doc['experience'] ?? 5;
    final fee = doc['consultationFee'] ?? 999;
    final onlineFee = doc['onlineConsultationFee'] ?? 499;
    final rating = doc['rating'] ?? '4.8';
    final imagePath = doc['imagePath'] as String?;
    final doctorId = doc['_id'];

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.05), blurRadius: 10, offset: const Offset(0, 4))],
      ),
      child: Column(
        children: [
          Row(
            children: [
              if (imagePath != null)
                ClipRRect(
                  borderRadius: BorderRadius.circular(35),
                  child: Image.asset(
                    imagePath,
                    width: 70,
                    height: 70,
                    fit: BoxFit.cover,
                    errorBuilder: (_, __, ___) => CircleAvatar(
                      radius: 35,
                      backgroundColor: Colors.teal[50],
                      child: const Icon(Icons.person, color: Colors.teal, size: 35),
                    ),
                  ),
                )
              else
                CircleAvatar(radius: 35, backgroundColor: Colors.teal[50], child: const Icon(Icons.person, color: Colors.teal, size: 35)),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(name, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 4),
                    Text('$specialty • $exp yrs exp', style: const TextStyle(color: Colors.grey, fontSize: 14)),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                          decoration: BoxDecoration(color: Colors.orange[50], borderRadius: BorderRadius.circular(12)),
                          child: Text('★ $rating', style: const TextStyle(color: Colors.orange, fontWeight: FontWeight.bold, fontSize: 12)),
                        ),
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                          decoration: BoxDecoration(color: Colors.green[50], borderRadius: BorderRadius.circular(12)),
                          child: Text('₹$onlineFee - ₹$fee', style: const TextStyle(color: Colors.green, fontWeight: FontWeight.bold, fontSize: 12)),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          const Divider(height: 1),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: () {
                    context.push('/doctor_detail', extra: {
                      'doctorId': doctorId,
                      'doctor': doc,
                    });
                  },
                  style: OutlinedButton.styleFrom(
                    side: BorderSide(color: Colors.teal[300]!),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  child: const Text('View Profile', style: TextStyle(color: Colors.teal)),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: ElevatedButton(
                  onPressed: () {
                    context.push('/booking', extra: {
                      'doctorId': doctorId,
                      'name': name,
                      'specialty': specialty,
                      'doctor': doc,
                    });
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.teal,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  child: const Text('Book Appt', style: TextStyle(color: Colors.white)),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
