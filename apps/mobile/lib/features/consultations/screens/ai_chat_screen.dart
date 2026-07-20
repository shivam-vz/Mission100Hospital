import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/network/api_client.dart';
import '../../../core/app_config.dart';
import 'package:image_picker/image_picker.dart';
import 'dart:convert';

class AIChatScreen extends StatefulWidget {
  const AIChatScreen({super.key});

  @override
  State<AIChatScreen> createState() => _AIChatScreenState();
}

class _AIChatScreenState extends State<AIChatScreen> {
  String _appState = 'welcome';
  String _chatType = 'SYMPTOM_CHECKER';
  final List<Map<String, dynamic>> _messages = [];
  final TextEditingController _inputController = TextEditingController();
  bool _isLoading = false;

  XFile? _selectedImage;
  String? _imageBase64;
  final ImagePicker _picker = ImagePicker();

  void _handleStart() {
    setState(() => _appState = 'options');
  }

  void _handleOptionSelect(String type) {
    setState(() {
      _chatType = type;
      _appState = 'chat';
      _messages.clear();
    });
    
    final initialMessages = {
      'SYMPTOM_CHECKER': 'I want to check my symptoms',
      'PRE_CONSULTATION': 'I want to start a pre-consultation health check-up',
      'WELLNESS_COACH': 'Give me personalized wellness tips',
      'HEALTH_FAQ': 'I have a general health question',
    };
    
    _sendMessage(initialMessages[type]!);
  }

  Future<void> _pickImage(ImageSource source) async {
    try {
      final XFile? image = await _picker.pickImage(
        source: source,
        maxWidth: 800,
        maxHeight: 800,
        imageQuality: 85,
      );
      if (image != null) {
        final bytes = await image.readAsBytes();
        final base64String = base64Encode(bytes);
        final extension = image.path.split('.').last.toLowerCase();
        final mimeType = extension == 'png' ? 'image/png' : 'image/jpeg';
        
        setState(() {
          _selectedImage = image;
          _imageBase64 = 'data:$mimeType;base64,$base64String';
        });
      }
    } catch (e) {
      debugPrint('Failed to pick image: $e');
    }
  }

  void _showImageSourceActionSheet(BuildContext context) {
    showModalBottomSheet(
      context: context,
      builder: (context) => SafeArea(
        child: Wrap(
          children: [
            ListTile(
              leading: const Icon(Icons.photo_library),
              title: const Text('Photo Gallery'),
              onTap: () {
                Navigator.of(context).pop();
                _pickImage(ImageSource.gallery);
              },
            ),
            ListTile(
              leading: const Icon(Icons.photo_camera),
              title: const Text('Camera'),
              onTap: () {
                Navigator.of(context).pop();
                _pickImage(ImageSource.camera);
              },
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _sendMessage([String? text]) async {
    final msg = text ?? _inputController.text.trim();
    if (msg.isEmpty && _imageBase64 == null) return;
    if (_isLoading) return;

    final userImg = _imageBase64;
    _inputController.clear();
    setState(() {
      _messages.add({'role': 'user', 'text': msg, 'image': userImg});
      _selectedImage = null;
      _imageBase64 = null;
      _isLoading = true;
    });

    try {
      final res = await api.post('/ai/chat', data: {
        'message': msg,
        'type': _chatType,
        if (userImg != null) 'image': userImg,
      });
      
      final data = res.data['data'] ?? res.data;
      final aiText = data['message']?['content'] ?? data['message'] ?? 'I understand. Could you tell me more?';
      final recommendedDoctor = data['message']?['recommendedDoctor'];
      
      if (mounted) {
        setState(() {
          _messages.add({
            'role': 'ai', 
            'text': aiText,
            if (recommendedDoctor != null) 'recommendedDoctor': recommendedDoctor,
          });
        });
      }
    } catch (e) {
      debugPrint('AI Chat Error: $e');
      if (mounted) {
        setState(() {
          _messages.add({'role': 'ai', 'text': 'Sorry, I encountered an error. Please try again.'});
        });
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  void _reset() {
    setState(() {
      _appState = 'welcome';
      _messages.clear();
      _inputController.clear();
      _selectedImage = null;
      _imageBase64 = null;
    });
  }

  @override
  Widget build(BuildContext context) {
    // ── Play Store Mode: show a safe placeholder ──
    if (AppConfig.isPlayStoreMode) {
      return Scaffold(
        backgroundColor: const Color(0xFFF9FAFB),
        appBar: AppBar(
          backgroundColor: const Color(0xFFF9FAFB),
          elevation: 0,
          title: const Text('Health Tips', style: TextStyle(color: Colors.black, fontSize: 18, fontWeight: FontWeight.w900)),
        ),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(32),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Container(
                  width: 100,
                  height: 100,
                  decoration: BoxDecoration(
                    color: Colors.blue[50],
                    shape: BoxShape.circle,
                  ),
                  child: const Center(child: Text('🏥', style: TextStyle(fontSize: 48))),
                ),
                const SizedBox(height: 24),
                const Text(
                  'Health Tips Coming Soon!',
                  style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: Color(0xFF111827)),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 12),
                const Text(
                  'We\'re working on bringing you curated health tips and wellness advice. For now, browse our wellness articles or consult directly with our specialists.',
                  style: TextStyle(fontSize: 14, color: Color(0xFF6B7280), height: 1.5),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 32),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () => context.go('/health_feed'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.blue[600],
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    child: const Text('Browse Wellness Articles', style: TextStyle(fontWeight: FontWeight.bold)),
                  ),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton(
                    onPressed: () => context.push('/doctors'),
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    child: const Text('Find a Doctor', style: TextStyle(fontWeight: FontWeight.bold)),
                  ),
                ),
              ],
            ),
          ),
        ),
      );
    }

    return Scaffold(
      backgroundColor: const Color(0xFFF9FAFB),
      appBar: AppBar(
        backgroundColor: const Color(0xFFF9FAFB),
        elevation: 0,
        title: Row(
          children: [
            Container(
              width: 40, height: 40,
              decoration: BoxDecoration(color: Colors.green[100], shape: BoxShape.circle, border: Border.all(color: Colors.green[300]!)),
              child: const Center(child: Text('🤖', style: TextStyle(fontSize: 20))),
            ),
            const SizedBox(width: 12),
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('AI HEALTH ASSISTANT', style: TextStyle(color: Colors.black, fontSize: 14, fontWeight: FontWeight.w900)),
                Text('Powered by Mission100 AI', style: TextStyle(color: Colors.grey, fontSize: 10, fontWeight: FontWeight.bold)),
              ],
            ),
          ],
        ),
      ),
      body: Column(
        children: [
          Expanded(
            child: ListView(
              padding: const EdgeInsets.all(20),
              children: [
                if (_appState == 'welcome') ...[
                  _buildAiMessage({'role': 'ai', 'text': "Hello! I'm your AI Health Assistant. I'm here to help you understand your symptoms, guide you through a pre-consultation assessment, suggest the right doctors, and offer wellness advice.\n\nTap START to begin your health journey."}),
                  const SizedBox(height: 24),
                  Container(
                    padding: const EdgeInsets.all(24),
                    decoration: BoxDecoration(color: Colors.blue[600], borderRadius: BorderRadius.circular(20), boxShadow: [BoxShadow(color: Colors.blue.withOpacity(0.3), blurRadius: 10, offset: const Offset(0, 4))]),
                    child: Column(
                      children: [
                        const Text('⚡', style: TextStyle(fontSize: 32)),
                        const SizedBox(height: 12),
                        const Text('Ready to check your health?', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
                        const Text('AI-powered assessment in minutes', style: TextStyle(color: Colors.white70)),
                        const SizedBox(height: 20),
                        SizedBox(
                          width: double.infinity,
                          child: ElevatedButton(
                            onPressed: _handleStart,
                            style: ElevatedButton.styleFrom(backgroundColor: Colors.white, foregroundColor: Colors.blue[600], padding: const EdgeInsets.symmetric(vertical: 16), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
                            child: const Text('START', style: TextStyle(fontWeight: FontWeight.bold)),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],

                if (_appState == 'options') ...[
                  _buildAiMessage({'role': 'ai', 'text': "Great! Choose how you'd like me to help you today:"}),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(child: _buildOptionCard('🩺', 'Check Symptoms', 'SYMPTOM_CHECKER', Colors.blue)),
                      const SizedBox(width: 12),
                      Expanded(child: _buildOptionCard('📋', 'Pre-Consultation', 'PRE_CONSULTATION', Colors.green)),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(child: _buildOptionCard('👨‍⚕️', 'Find a Doctor', 'HEALTH_FAQ', Colors.purple)),
                      const SizedBox(width: 12),
                      Expanded(child: _buildOptionCard('💪', 'Wellness Tips', 'WELLNESS_COACH', Colors.orange)),
                    ],
                  ),
                  const SizedBox(height: 24),
                  Center(child: TextButton(onPressed: _reset, child: const Text('← Back', style: TextStyle(color: Colors.grey)))),
                ],

                if (_appState == 'chat') ...[
                  Center(
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                      decoration: BoxDecoration(color: Colors.blue[50], borderRadius: BorderRadius.circular(20), border: Border.all(color: Colors.blue[100]!)),
                      child: Text(_chatType, style: TextStyle(color: Colors.blue[700], fontSize: 11, fontWeight: FontWeight.bold)),
                    ),
                  ),
                  const SizedBox(height: 16),
                  ..._messages.map((m) => m['role'] == 'ai' ? _buildAiMessage(m) : _buildUserMessage(m['text'], m['image'])),
                  if (_isLoading)
                    const Padding(padding: EdgeInsets.symmetric(vertical: 8), child: Row(children: [Text('🤖 Thinking...', style: TextStyle(color: Colors.grey))])),
                ],
              ],
            ),
          ),
          
          if (_appState == 'chat') ...[
            if (_selectedImage != null)
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                color: Colors.white,
                child: Row(
                  children: [
                    Stack(
                      clipBehavior: Clip.none,
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(8),
                          child: _imageBase64 != null
                              ? Image.memory(
                                  base64Decode(_imageBase64!.split(',').last),
                                  width: 60,
                                  height: 60,
                                  fit: BoxFit.cover,
                                )
                              : const SizedBox(width: 60, height: 60),
                        ),
                        Positioned(
                          right: -6,
                          top: -6,
                          child: InkWell(
                            onTap: () {
                              setState(() {
                                _selectedImage = null;
                                _imageBase64 = null;
                              });
                            },
                            child: Container(
                              padding: const EdgeInsets.all(2),
                              decoration: const BoxDecoration(color: Colors.black54, shape: BoxShape.circle),
                              child: const Icon(Icons.close, size: 14, color: Colors.white),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(width: 12),
                    const Text('Image attached', style: TextStyle(color: Colors.grey, fontSize: 12)),
                  ],
                ),
              ),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: const BoxDecoration(color: Colors.white, border: Border(top: BorderSide(color: Color(0xFFE5E7EB)))),
              child: SafeArea(
                child: Row(
                  children: [
                    IconButton(
                      icon: const Icon(Icons.camera_alt, color: Colors.blue),
                      onPressed: () => _showImageSourceActionSheet(context),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: TextField(
                        controller: _inputController,
                        decoration: InputDecoration(
                          hintText: 'Type your message...',
                          filled: true, fillColor: Colors.grey[100],
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(24), borderSide: BorderSide.none),
                          contentPadding: const EdgeInsets.symmetric(horizontal: 20),
                        ),
                        onSubmitted: (_) => _sendMessage(),
                      ),
                    ),
                    const SizedBox(width: 12),
                    InkWell(
                      onTap: () => _sendMessage(),
                      child: Container(
                        width: 48, height: 48,
                        decoration: BoxDecoration(color: Colors.blue[600], shape: BoxShape.circle),
                        child: const Icon(Icons.arrow_upward, color: Colors.white),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildAiMessage(Map<String, dynamic> message) {
    final text = message['text'] as String;
    final recommendedDoctor = message['recommendedDoctor'] as Map<String, dynamic>?;

    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 32, height: 32,
            decoration: BoxDecoration(color: Colors.green[100], shape: BoxShape.circle, border: Border.all(color: Colors.green[300]!)),
            child: const Center(child: Text('🤖', style: TextStyle(fontSize: 16))),
          ),
          const SizedBox(width: 12),
          Flexible(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(color: Colors.blue[50], borderRadius: const BorderRadius.only(topRight: Radius.circular(20), bottomLeft: Radius.circular(20), bottomRight: Radius.circular(20)), border: Border.all(color: Colors.blue[100]!)),
                  child: Text(text, style: const TextStyle(height: 1.5)),
                ),
                if (recommendedDoctor != null) ...[
                  const SizedBox(height: 12),
                  Container(
                    width: 250,
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: Colors.blue[200]!),
                      boxShadow: [BoxShadow(color: Colors.blue.withOpacity(0.1), blurRadius: 10, offset: const Offset(0, 4))],
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Recommended Doctor', style: TextStyle(color: Colors.blue, fontSize: 12, fontWeight: FontWeight.bold)),
                        const SizedBox(height: 12),
                        Row(
                          children: [
                            CircleAvatar(
                              radius: 20,
                              backgroundColor: Colors.blue[100],
                              child: const Icon(Icons.person, color: Colors.blue),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    recommendedDoctor['userId']?['profile']?['firstName'] != null
                                        ? 'Dr. ${recommendedDoctor['userId']['profile']['firstName']} ${recommendedDoctor['userId']['profile']['lastName']}'
                                        : 'Dr. Unknown',
                                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                                    maxLines: 1, overflow: TextOverflow.ellipsis,
                                  ),
                                  Text(
                                    recommendedDoctor['specialization'] ?? 'Specialist',
                                    style: const TextStyle(color: Colors.grey, fontSize: 12),
                                    maxLines: 1, overflow: TextOverflow.ellipsis,
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 16),
                        SizedBox(
                          width: double.infinity,
                          child: ElevatedButton(
                            onPressed: () => context.push('/book/${recommendedDoctor['_id']}'),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.blue[600],
                              foregroundColor: Colors.white,
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                            ),
                            child: const Text('Book Now', style: TextStyle(fontWeight: FontWeight.bold)),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildUserMessage(String text, [String? imageUrl]) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.end,
        children: [
          Flexible(
            child: Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(color: Colors.grey[200], borderRadius: const BorderRadius.only(topLeft: Radius.circular(20), bottomLeft: Radius.circular(20), bottomRight: Radius.circular(20))),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                mainAxisSize: MainAxisSize.min,
                children: [
                  if (imageUrl != null) ...[
                    ClipRRect(
                      borderRadius: BorderRadius.circular(12),
                      child: Image.memory(
                        base64Decode(imageUrl.split(',').last),
                        height: 200,
                        fit: BoxFit.contain,
                      ),
                    ),
                    const SizedBox(height: 8),
                  ],
                  if (text.isNotEmpty)
                    Text(text, style: const TextStyle(height: 1.5)),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildOptionCard(String icon, String title, String type, MaterialColor color) {
    return InkWell(
      onTap: () => _handleOptionSelect(type),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(color: color[50], borderRadius: BorderRadius.circular(16), border: Border.all(color: color[200]!)),
        child: Column(
          children: [
            Text(icon, style: const TextStyle(fontSize: 28)),
            const SizedBox(height: 8),
            Text(title, style: const TextStyle(color: Colors.black, fontWeight: FontWeight.bold, fontSize: 13), textAlign: TextAlign.center),
          ],
        ),
      ),
    );
  }
}
