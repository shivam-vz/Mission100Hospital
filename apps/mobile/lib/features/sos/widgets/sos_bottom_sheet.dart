import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import 'sos_confirm_dialog.dart';
import 'sos_sms_dialog.dart';

class SOSBottomSheet extends StatelessWidget {
  const SOSBottomSheet({super.key});

  void _showConfirmDialog(
    BuildContext context, {
    required String actionId,
    required String icon,
    required String title,
    required String message,
    String number = '',
    bool showSmsPrompt = true,
    required VoidCallback onConfirm,
  }) {
    showDialog(
      context: context,
      builder: (ctx) => SOSConfirmDialog(
        icon: icon,
        title: title,
        message: message,
        number: number,
        onConfirm: () {
          onConfirm();
          if (showSmsPrompt) {
            showDialog(
              context: context,
              builder: (ctx) => SOSSMSDialog(
                onDone: () {
                  Navigator.pop(ctx);
                },
              ),
            );
          }
        },
      ),
    );
  }

  void _executeAction(BuildContext context, String actionId) async {
    Navigator.pop(context); // Close bottom sheet
    switch (actionId) {
      case 'ambulance':
        _showConfirmDialog(
          context,
          actionId: actionId,
          icon: '🚑',
          title: 'Call Ambulance (108)',
          message: 'This will place an emergency call to 108. Are you sure you need an ambulance?',
          number: '108',
          showSmsPrompt: true,
          onConfirm: () async {
            final uri = Uri(scheme: 'tel', path: '108');
            if (await canLaunchUrl(uri)) await launchUrl(uri);
          },
        );
        break;
      case 'hospital':
        _showConfirmDialog(
          context,
          actionId: actionId,
          icon: '🏥',
          title: 'Find Nearest Hospital',
          message: 'Open Google Maps to find hospitals near your current location.',
          showSmsPrompt: true,
          onConfirm: () async {
            final uri = Uri.parse('https://www.google.com/maps/search/hospitals+near+me');
            if (await canLaunchUrl(uri)) {
              await launchUrl(uri, webOnlyWindowName: '_blank');
            }
          },
        );
        break;
      case 'firstaid':
        _showConfirmDialog(
          context,
          actionId: actionId,
          icon: '💊',
          title: 'First Aid Guide',
          message: 'Open quick first aid instructions for common medical emergencies.',
          showSmsPrompt: false,
          onConfirm: () async {
            final uri = Uri.parse('https://www.redcross.org/take-a-class/first-aid/first-aid-steps');
            if (await canLaunchUrl(uri)) {
              await launchUrl(uri, webOnlyWindowName: '_blank');
            }
          },
        );
        break;
      case 'emergency-appointment':
        _showConfirmDialog(
          context,
          actionId: actionId,
          icon: '🩺',
          title: 'Book Emergency Visit',
          message: 'Request an urgent doctor appointment. You will be redirected to book immediately.',
          showSmsPrompt: true,
          onConfirm: () {
            ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Redirecting to Appointments...')));
          },
        );
        break;
      case 'share-sms':
        showDialog(
          context: context,
          builder: (ctx) => SOSSMSDialog(
            onDone: () => Navigator.pop(ctx),
          ),
        );
        break;
      case 'emergency-contact':
        _showConfirmDialog(
          context,
          actionId: actionId,
          icon: '📞',
          title: 'Call Emergency Contact',
          message: 'Call your saved emergency contact. Make sure they are available to assist you.',
          showSmsPrompt: true,
          onConfirm: () {
            ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('No emergency contact configured yet.')));
          },
        );
        break;
    }
  }

  @override
  Widget build(BuildContext context) {
    final actions = [
      {'id': 'ambulance', 'icon': '🚑', 'label': 'Call Ambulance', 'desc': 'Dial 108 for emergency medical services', 'color': const Color(0xFFDC2626), 'bg': const Color(0xFFFEF2F2)},
      {'id': 'hospital', 'icon': '🏥', 'label': 'Find Nearest Hospital', 'desc': 'Locate hospitals near you on map', 'color': const Color(0xFF059669), 'bg': const Color(0xFFECFDF5)},
      {'id': 'firstaid', 'icon': '💊', 'label': 'First Aid Guide', 'desc': 'Quick reference for emergencies', 'color': const Color(0xFF0891B2), 'bg': const Color(0xFFECFEFF)},
      {'id': 'emergency-appointment', 'icon': '🩺', 'label': 'Book Emergency Visit', 'desc': 'Request an urgent doctor appointment', 'color': const Color(0xFFD97706), 'bg': const Color(0xFFFFFBEB)},
      {'id': 'share-sms', 'icon': '📱', 'label': 'Send SOS SMS to Family', 'desc': 'Share your location & emergency alert via SMS', 'color': const Color(0xFF7C3AED), 'bg': const Color(0xFFF5F3FF)},
      {'id': 'emergency-contact', 'icon': '📞', 'label': 'Call Emergency Contact', 'desc': 'Call your saved emergency contact', 'color': const Color(0xFFBE123C), 'bg': const Color(0xFFFFF1F2)},
    ];

    return Container(
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      constraints: BoxConstraints(
        maxHeight: MediaQuery.of(context).size.height * 0.8,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 20),
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                colors: [Color(0xFFDC2626), Color(0xFF991B1B)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                const Text('🆘', style: TextStyle(fontSize: 28)),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('Emergency SOS', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w900)),
                      const SizedBox(height: 2),
                      Text('Choose the help you need', style: TextStyle(color: Colors.white.withOpacity(0.85), fontSize: 11)),
                    ],
                  ),
                ),
                GestureDetector(
                  onTap: () => Navigator.pop(context),
                  child: Container(
                    width: 32,
                    height: 32,
                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.2),
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(Icons.close, color: Colors.white, size: 16),
                  ),
                ),
              ],
            ),
          ),
          Flexible(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  childAspectRatio: 0.85,
                  crossAxisSpacing: 10,
                  mainAxisSpacing: 10,
                ),
                itemCount: actions.length,
                itemBuilder: (context, index) {
                  final action = actions[index];
                  final id = action['id'] as String;
                  final icon = action['icon'] as String;
                  final label = action['label'] as String;
                  final desc = action['desc'] as String;
                  final color = action['color'] as Color;
                  final bg = action['bg'] as Color;

                  return InkWell(
                    onTap: () => _executeAction(context, id),
                    borderRadius: BorderRadius.circular(16),
                    child: Ink(
                      padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 10),
                      decoration: BoxDecoration(
                        color: bg,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: color.withOpacity(0.4), width: 1.5),
                        boxShadow: [
                          BoxShadow(
                            color: color.withOpacity(0.15),
                            blurRadius: 12,
                            offset: const Offset(0, 4),
                          ),
                        ],
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(icon, style: const TextStyle(fontSize: 32)),
                          const SizedBox(height: 8),
                          Text(
                            label,
                            textAlign: TextAlign.center,
                            style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12, color: Color(0xFF111827)),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            desc,
                            textAlign: TextAlign.center,
                            style: const TextStyle(fontSize: 9.5, color: Color(0xFF6B7280), height: 1.3),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 20),
            child: SizedBox(
              width: double.infinity,
              child: TextButton(
                onPressed: () => Navigator.pop(context),
                style: TextButton.styleFrom(
                  backgroundColor: const Color(0xFFF3F4F6),
                  padding: const EdgeInsets.all(12),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                ),
                child: const Text('Cancel', style: TextStyle(color: Color(0xFF6B7280), fontWeight: FontWeight.bold, fontSize: 13.5)),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
