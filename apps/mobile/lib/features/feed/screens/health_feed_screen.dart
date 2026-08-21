import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import 'package:go_router/go_router.dart';
import '../../../core/network/api_client.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:youtube_player_iframe/youtube_player_iframe.dart';

class HealthFeedScreen extends StatefulWidget {
  const HealthFeedScreen({super.key});

  @override
  State<HealthFeedScreen> createState() => _HealthFeedScreenState();
}

class _HealthFeedScreenState extends State<HealthFeedScreen> {
  String _activeTab = 'All';
  final List<String> _tabs = ['All', 'Yoga & Exercise', 'Diet', 'Videos', 'Articles', 'Awareness'];
  bool _isLoading = true;
  List<dynamic> _feedItems = [];

  final List<dynamic> _staticYogaVideos = [
    {
      'type': 'VIDEO',
      'category': 'Yoga & Exercise',
      'title': '15 Min Morning Yoga Routine',
      'description': 'Start your day with this invigorating 15-minute full body morning yoga flow for flexibility and energy.',
      'thumbnailUrl': 'https://img.youtube.com/vi/VaoV1PrYft4/0.jpg',
      'contentUrl': 'https://www.youtube.com/watch?v=VaoV1PrYft4',
      'authorId': {'profile': {'firstName': 'Dr. Laxmi', 'lastName': 'Singh (Yoga Expert)'}},
    },
    {
      'type': 'VIDEO',
      'category': 'Yoga & Exercise',
      'title': 'Yoga for Beginners - Deep Stretch & Mobility',
      'description': 'Gentle 20-minute yoga practice tailored for beginners to improve posture and relieve stress.',
      'thumbnailUrl': 'https://img.youtube.com/vi/v7AYKMP6rOE/0.jpg',
      'contentUrl': 'https://www.youtube.com/watch?v=v7AYKMP6rOE',
      'authorId': {'profile': {'firstName': 'Dr. Laxmi', 'lastName': 'Singh (Yoga Expert)'}},
    },
    {
      'type': 'VIDEO',
      'category': 'Yoga & Exercise',
      'title': 'Yoga Therapy for Lower Back Pain Relief',
      'description': 'Targeted spinal stretches and core stability exercises to eliminate lower back stiffness.',
      'thumbnailUrl': 'https://img.youtube.com/vi/XeXz8fIZDCE/0.jpg',
      'contentUrl': 'https://www.youtube.com/watch?v=XeXz8fIZDCE',
      'authorId': {'profile': {'firstName': 'Dr. Laxmi', 'lastName': 'Singh (Yoga Expert)'}},
    },
  ];
  String? _error;

  int _currentPage = 1;
  bool _hasMore = true;
  bool _isLoadMoreRunning = false;
  final ScrollController _scrollController = ScrollController();

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_loadMore);
    _fetchFeed();
  }

  @override
  void dispose() {
    _scrollController.removeListener(_loadMore);
    _scrollController.dispose();
    super.dispose();
  }

  Future<void> _fetchFeed({bool generate = false, bool isLoadMore = false}) async {
    if (isLoadMore) {
      setState(() => _isLoadMoreRunning = true);
    } else {
      setState(() {
        _isLoading = true;
        _error = null;
        if (generate) {
          _currentPage = 1;
          _feedItems.clear();
        }
      });
    }

    // Determine query parameters based on active tab and page
    String? categoryParam;
    String? typeParam;
    if (_activeTab == 'Yoga & Exercise') categoryParam = 'Yoga';
    if (_activeTab == 'Diet') categoryParam = 'Diet';
    if (_activeTab == 'Awareness') categoryParam = 'Awareness';
    if (_activeTab == 'Videos') typeParam = 'VIDEO';
    if (_activeTab == 'Articles') typeParam = 'ARTICLE';

    try {
      final response = await api.get(
        '/content',
        queryParameters: {
          'page': _currentPage,
          'limit': 10,
          if (categoryParam != null) 'category': categoryParam,
          if (typeParam != null) 'type': typeParam,
          if (generate) 'generate': 'true',
        },
      );

      if (response.data['success'] == true) {
        final newItems = response.data['data'] as List<dynamic>;
        if (newItems.isEmpty) {
          _hasMore = false;
        }
        final pagination = response.data['pagination'] ?? {};
        final totalPages = pagination['pages'] ?? 1;

        setState(() {
          if (isLoadMore) {
            _feedItems.addAll(newItems);
          } else {
            _feedItems = (_activeTab == 'All' || _activeTab == 'Yoga & Exercise') 
                ? [..._staticYogaVideos, ...newItems] 
                : newItems;
          }
          _hasMore = _currentPage < totalPages;
          _isLoading = false;
          _isLoadMoreRunning = false;
        });
      } else {
        setState(() {
          _error = response.data['error'] ?? 'Failed to load feed';
          _isLoading = false;
          _isLoadMoreRunning = false;
        });
      }
    } catch (e) {
      setState(() {
        if (!isLoadMore) {
          _feedItems = List.from(_staticYogaVideos);
          _error = null;
        }
        _isLoading = false;
        _isLoadMoreRunning = false;
      });
    }
  }

  void _loadMore() async {
    if (_scrollController.position.pixels >= _scrollController.position.maxScrollExtent - 200) {
      if (_hasMore && !_isLoading && !_isLoadMoreRunning) {
        _currentPage++;
        await _fetchFeed(isLoadMore: true);
      }
    }
  }

  void _playVideoInline(BuildContext context, String videoUrl) {
    final uri = Uri.parse(videoUrl);
    String? videoId;
    
    // Extract video ID from YouTube URLs
    if (uri.host.contains('youtube.com')) {
      videoId = uri.queryParameters['v'];
    } else if (uri.host.contains('youtu.be')) {
      videoId = uri.pathSegments.isNotEmpty ? uri.pathSegments.first : null;
    }

    if (videoId == null || videoId.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Invalid YouTube video link')));
      return;
    }

    final controller = YoutubePlayerController.fromVideoId(
      videoId: videoId,
      autoPlay: true,
      params: const YoutubePlayerParams(
        showControls: true,
        showFullscreenButton: true,
      ),
    );

    showDialog(
      context: context,
      builder: (context) {
        return Dialog(
          backgroundColor: Colors.black,
          insetPadding: const EdgeInsets.all(16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Align(
                alignment: Alignment.topRight,
                child: IconButton(
                  icon: const Icon(Icons.close, color: Colors.white),
                  onPressed: () => Navigator.pop(context),
                ),
              ),
              YoutubePlayer(
                controller: controller,
                aspectRatio: 16 / 9,
              ),
            ],
          ),
        );
      },
    ).then((_) {
      controller.close();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF3F4F6),
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        title: Padding(
          padding: const EdgeInsets.only(top: 12.0),
          child: Row(
            children: [
              Image.asset(
                'assets/logo.png',
                width: 32,
                height: 32,
                fit: BoxFit.contain,
                errorBuilder: (_, __, ___) => const Icon(Icons.local_hospital, color: Color(0xFF10B981), size: 24),
              ),
              const SizedBox(width: 8),
              const Text('Mission100 Hospital', style: TextStyle(color: Color(0xFF1E293B), fontWeight: FontWeight.w800, fontSize: 16, letterSpacing: -0.5)),
            ],
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.auto_awesome, color: Colors.blue),
            tooltip: 'Regenerate Feed with AI',
            onPressed: () => _fetchFeed(generate: true),
          ),
          const SizedBox(width: 8),
        ],
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(100),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Padding(
                padding: EdgeInsets.symmetric(horizontal: 20),
                child: Text('WELLNESS INSIGHTS', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: Colors.black)),
              ),
              const SizedBox(height: 16),
              SizedBox(
                height: 40,
                child: ListView.builder(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  itemCount: _tabs.length,
                  itemBuilder: (context, index) {
                    final tab = _tabs[index];
                    final isActive = _activeTab == tab;
                    return Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: ChoiceChip(
                        label: Text(tab, style: TextStyle(color: isActive ? Colors.white : Colors.grey[700], fontWeight: isActive ? FontWeight.bold : FontWeight.w600)),
                        selected: isActive,
                        onSelected: (_) {
                          setState(() {
                            _activeTab = tab;
                            _currentPage = 1;
                            _feedItems.clear();
                          });
                          _fetchFeed();
                        },
                        backgroundColor: Colors.white,
                        selectedColor: Colors.blue[600],
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20), side: BorderSide(color: isActive ? Colors.blue[600]! : Colors.grey[300]!)),
                        showCheckmark: false,
                      ),
                    );
                  },
                ),
              ),
              const SizedBox(height: 16),
              // Services Banner Bar
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: Row(
                  children: [
                    Expanded(
                      child: InkWell(
                        onTap: () {
                          context.push('/medicine');
                        },
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 8),
                          decoration: BoxDecoration(color: Colors.orange[50], borderRadius: BorderRadius.circular(12), border: Border.all(color: Colors.orange.shade200)),
                          child: const Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(Icons.local_pharmacy, color: Colors.orange, size: 18),
                              SizedBox(width: 6),
                              Text('Buy Medicine', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: Colors.orange)),
                            ],
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: InkWell(
                        onTap: () {
                          context.push('/blood_bank');
                        },
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 8),
                          decoration: BoxDecoration(color: Colors.red[50], borderRadius: BorderRadius.circular(12), border: Border.all(color: Colors.red.shade200)),
                          child: const Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(Icons.bloodtype, color: Colors.red, size: 18),
                              SizedBox(width: 6),
                              Text('Blood Bank', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: Colors.red)),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
            ],
          ),
        ),
      ),
      body: RefreshIndicator(
        onRefresh: () => _fetchFeed(generate: true),
        child: _isLoading
            ? const Center(child: CircularProgressIndicator())
            : _error != null
                ? Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text('Error: $_error', style: const TextStyle(color: Colors.red)),
                        const SizedBox(height: 16),
                        ElevatedButton(onPressed: () => _fetchFeed(), child: const Text('Retry')),
                      ],
                    ),
                  )
                : _feedItems.isEmpty
                    ? const Center(child: Text('No content found for this category.'))
                    : ListView.builder(
                        controller: _scrollController,
                        padding: const EdgeInsets.all(16),
                        itemCount: _feedItems.length + (_isLoadMoreRunning ? 1 : 0),
                        itemBuilder: (context, index) {
                          if (index == _feedItems.length) {
                            return const Center(
                              child: Padding(
                                padding: EdgeInsets.all(16.0),
                                child: CircularProgressIndicator(),
                              ),
                            );
                          }
                          final item = _feedItems[index];
                          return _buildFeedCard(item);
                        },
                      ),
      ),
    );
  }

  Widget _buildFeedCard(dynamic item) {
    final type = item['type'] ?? 'ARTICLE';
    final category = item['category'] ?? 'General';
    final title = item['title'] ?? '';
    final description = item['description'] ?? '';

    String authorName = 'Mission100Hospital';
    if (item['authorId'] != null && item['authorId']['profile'] != null) {
      final profile = item['authorId']['profile'];
      final first = profile['firstName'] ?? '';
      final last = profile['lastName'] ?? '';
      if (first.isNotEmpty || last.isNotEmpty) {
        authorName = '$first $last'.trim();
      }
    }

    if (type == 'VIDEO') {
      return Container(
        margin: const EdgeInsets.only(bottom: 16),
        decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.grey[300]!)),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            InkWell(
              onTap: () => _playVideoInline(context, item['contentUrl'] ?? ''),
              child: Container(
                height: 200, width: double.infinity,
                decoration: const BoxDecoration(color: Colors.grey, borderRadius: BorderRadius.vertical(top: Radius.circular(16))),
                child: Stack(
                  children: [
                    Center(
                      child: item['thumbnailUrl'] != null 
                          ? Image.network(item['thumbnailUrl'], fit: BoxFit.cover, width: double.infinity, height: double.infinity, errorBuilder: (_, __, ___) => const Icon(Icons.play_circle_fill, size: 64, color: Colors.white))
                          : const Icon(Icons.play_circle_fill, size: 64, color: Colors.white),
                    ),
                    Positioned(top: 12, right: 12, child: Container(padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4), decoration: BoxDecoration(color: Colors.black54, borderRadius: BorderRadius.circular(6)), child: Text(category, style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)))),
                    Positioned(
                      bottom: 12, 
                      right: 12, 
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6), 
                        decoration: BoxDecoration(color: Colors.blue[600], borderRadius: BorderRadius.circular(20)), 
                        child: const Text('▶ Play', style: TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold))
                      ),
                    ),
                  ],
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w900)),
                  const SizedBox(height: 8),
                  Text(description, style: const TextStyle(color: Colors.grey, fontSize: 13)),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      CircleAvatar(radius: 12, backgroundColor: Colors.grey[300], child: const Icon(Icons.person, size: 16)),
                      const SizedBox(width: 8),
                      Text(authorName, style: const TextStyle(color: Colors.grey, fontWeight: FontWeight.bold, fontSize: 13)),
                    ],
                  ),
                  const SizedBox(height: 12),
                  const Divider(),
                  const SizedBox(height: 12),
                  Align(
                    alignment: Alignment.centerRight,
                    child: TextButton(
                      onPressed: () => _showArticleModal(context, item),
                      child: const Text('Read Summary', style: TextStyle(color: Colors.blue, fontWeight: FontWeight.bold)),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      );
    } else if (type == 'TIP' || type == 'AWARENESS') {
      return Container(
        margin: const EdgeInsets.only(bottom: 16),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(color: Colors.purple[50], borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.purple[100]!)),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('💡', style: TextStyle(fontSize: 32)),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(title, style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 16)),
                      const SizedBox(height: 4),
                      Text(description, style: TextStyle(color: Colors.grey[800], fontSize: 13)),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Container(padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4), decoration: BoxDecoration(color: Colors.purple[100], borderRadius: BorderRadius.circular(6)), child: Text(category, style: TextStyle(color: Colors.purple[700], fontSize: 11, fontWeight: FontWeight.bold))),
          ],
        ),
      );
    } else {
      // General Article/Diet Plan
      return Container(
        margin: const EdgeInsets.only(bottom: 16),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.grey[300]!)),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                CircleAvatar(radius: 20, backgroundColor: Colors.blue[50], child: const Icon(Icons.article, color: Colors.blue)),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(title, style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 15)),
                      const SizedBox(height: 2),
                      Text(authorName, style: const TextStyle(color: Colors.grey, fontSize: 12)),
                    ],
                  ),
                ),
                Container(padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4), decoration: BoxDecoration(color: Colors.blue[50], borderRadius: BorderRadius.circular(6)), child: Text(category, style: TextStyle(color: Colors.blue[600], fontSize: 11, fontWeight: FontWeight.bold))),
              ],
            ),
            const SizedBox(height: 12),
            Text(description, style: TextStyle(color: Colors.grey[700], fontSize: 13)),
            const SizedBox(height: 12),
            const Divider(),
            const SizedBox(height: 12),
            Align(
              alignment: Alignment.centerRight,
              child: TextButton(
                onPressed: () => _showArticleModal(context, item),
                child: const Text('Read Full Article', style: TextStyle(color: Colors.blue, fontWeight: FontWeight.bold)),
              ),
            ),
          ],
        ),
      );
    }
  }

  void _showArticleModal(BuildContext context, dynamic item) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) {
        String authorName = 'Mission100Hospital';
        if (item['authorId'] != null && item['authorId']['profile'] != null) {
          final profile = item['authorId']['profile'];
          final first = profile['firstName'] ?? '';
          final last = profile['lastName'] ?? '';
          if (first.isNotEmpty || last.isNotEmpty) {
            authorName = '$first $last'.trim();
          }
        }
        return Container(
          decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
          ),
          padding: const EdgeInsets.all(24),
          constraints: BoxConstraints(
            maxHeight: MediaQuery.of(context).size.height * 0.8,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(color: Colors.blue[50], borderRadius: BorderRadius.circular(6)),
                    child: Text(item['category'] ?? 'Health', style: TextStyle(color: Colors.blue[600], fontSize: 11, fontWeight: FontWeight.bold)),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close),
                    onPressed: () => Navigator.pop(context),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                item['title'] ?? '',
                style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w900, color: Color(0xFF111827)),
              ),
              const SizedBox(height: 8),
              Text(
                'By $authorName',
                style: const TextStyle(color: Colors.grey, fontSize: 12, fontWeight: FontWeight.w600),
              ),
              const SizedBox(height: 16),
              const Divider(),
              const SizedBox(height: 16),
              Expanded(
                child: SingleChildScrollView(
                  child: Text(
                    item['body'] ?? item['description'] ?? '',
                    style: const TextStyle(fontSize: 15, height: 1.6, color: Color(0xFF374151)),
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
