import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter/foundation.dart' show kIsWeb;
// ignore: avoid_web_libraries_in_flutter
import 'dart:html' as html;
// ignore: avoid_web_libraries_in_flutter
import 'dart:ui_web' as ui_web;
import '../../../core/network/api_client.dart';

class VideoCallScreen extends StatefulWidget {
  final String appointmentId;
  final String doctorId;
  final String patientId;
  final String doctorName;
  final String meetingNumber;
  final String meetingPassword;
  final String signature;
  final String sdkKey;

  const VideoCallScreen({
    super.key,
    required this.appointmentId,
    required this.doctorId,
    required this.patientId,
    required this.doctorName,
    this.meetingNumber = '',
    this.meetingPassword = '',
    this.signature = '',
    this.sdkKey = '',
  });

  @override
  State<VideoCallScreen> createState() => _VideoCallScreenState();
}

class _VideoCallScreenState extends State<VideoCallScreen> {
  bool _isLoading = true;
  bool _hasError = false;
  String _iframeId = '';
  String _zoomUrl = '';
  String? _signature;
  String? _sdkKey;
  bool _showControls = true;

  @override
  void initState() {
    super.initState();
    _iframeId = 'zoom-frame-${widget.appointmentId}-${DateTime.now().millisecondsSinceEpoch}';
    _initZoom();
  }

  Future<void> _initZoom() async {
    if (!kIsWeb) {
      setState(() => _isLoading = false);
      return;
    }

    try {
      // Use pre-generated signature if available, otherwise fetch from backend
      String sigValue = widget.signature;
      String keyValue = widget.sdkKey;

      if (widget.meetingNumber.isNotEmpty && sigValue.isEmpty) {
        // Fallback: fetch signature from backend
        final sigRes = await api.post('/zoom/signature', data: {
          'meetingNumber': widget.meetingNumber,
          'role': 0,
        });
        if (sigRes.data['success'] == true) {
          sigValue = sigRes.data['data']['signature'] ?? '';
          keyValue = sigRes.data['data']['sdkKey'] ?? '';
        }
      }

      // Build iframe URL with all params
      final baseUrl = html.window.location.origin;
      final params = Uri(queryParameters: {
        'mn': widget.meetingNumber,
        'pwd': widget.meetingPassword,
        'sig': sigValue,
        'key': keyValue,
        'name': 'Patient',
        'email': '',
        'role': '0',
      });
      _zoomUrl = '$baseUrl/zoom_meeting.html${params.toString()}';

      _registerIframe();

      // Listen for messages from Zoom iframe
      html.window.onMessage.listen((event) {
        final data = event.data;
        if (data is Map) {
          final type = data['type'];
          if (type == 'zoom-ended' || type == 'zoom-error') {
            if (mounted) context.pop();
          }
        }
      });

      setState(() => _isLoading = false);
    } catch (e) {
      debugPrint('Zoom init error: $e');
      setState(() {
        _isLoading = false;
        _zoomUrl = '${html.window.location.origin}/zoom_meeting.html';
        _registerIframe();
      });
    }
  }

  void _registerIframe() {
    ui_web.platformViewRegistry.registerViewFactory(
      _iframeId,
      (int viewId) {
        final iframe = html.IFrameElement()
          ..src = _zoomUrl
          ..style.border = 'none'
          ..style.width = '100%'
          ..style.height = '100%'
          ..allow = 'camera; microphone; fullscreen; display-capture; autoplay'
          ..allowFullscreen = true;
        return iframe;
      },
    );
  }

  void _confirmLeave() {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Text('Leave Consultation', style: TextStyle(fontWeight: FontWeight.bold)),
        content: const Text('Are you sure you want to leave this video consultation?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Stay', style: TextStyle(color: Colors.teal)),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(ctx);
              context.pop();
            },
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red, foregroundColor: Colors.white, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8))),
            child: const Text('Leave'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0F172A),
      body: SafeArea(
        child: Stack(
          children: [
            // ── Zoom Iframe (Web) or placeholder (non-web) ──
            if (kIsWeb && !_isLoading)
              Positioned.fill(
                child: GestureDetector(
                  onTap: () => setState(() => _showControls = !_showControls),
                  child: HtmlElementView(viewType: _iframeId),
                ),
              )
            else if (!kIsWeb)
              Positioned.fill(
                child: Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(Icons.videocam, color: Colors.white54, size: 80),
                      const SizedBox(height: 16),
                      const Text('Video consultation only available on web.',
                          style: TextStyle(color: Colors.white70), textAlign: TextAlign.center),
                      const SizedBox(height: 24),
                      ElevatedButton(
                        onPressed: () => context.pop(),
                        style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
                        child: const Text('Go Back'),
                      ),
                    ],
                  ),
                ),
              ),

            // ── Loading overlay ──
            if (_isLoading)
              Positioned.fill(
                child: Container(
                  color: const Color(0xFF0F172A),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const CircularProgressIndicator(color: Color(0xFF0D9488), strokeWidth: 3),
                      const SizedBox(height: 24),
                      Text(
                        'Connecting to consultation\nwith ${widget.doctorName}...',
                        textAlign: TextAlign.center,
                        style: const TextStyle(color: Colors.white70, fontSize: 15),
                      ),
                    ],
                  ),
                ),
              ),

            // ── Top bar (doctor info + leave button) ──
            if (!_isLoading)
              AnimatedPositioned(
                duration: const Duration(milliseconds: 300),
                top: _showControls ? 0 : -80,
                left: 0, right: 0,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      colors: [Colors.black.withOpacity(0.8), Colors.transparent],
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                    ),
                  ),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(color: const Color(0xFF0D9488), borderRadius: BorderRadius.circular(10)),
                        child: const Icon(Icons.videocam, color: Colors.white, size: 18),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(widget.doctorName,
                                style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 15)),
                            const Text('Video Consultation · Mission100',
                                style: TextStyle(color: Colors.white60, fontSize: 12)),
                          ],
                        ),
                      ),
                      GestureDetector(
                        onTap: _confirmLeave,
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                          decoration: BoxDecoration(
                            color: Colors.red.withOpacity(0.85),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: const Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(Icons.call_end, color: Colors.white, size: 16),
                              SizedBox(width: 6),
                              Text('Leave', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13)),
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
      ),
    );
  }
}
