import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../../core/network/api_client.dart';

class MedicalRecordsScreen extends StatefulWidget {
  const MedicalRecordsScreen({super.key});

  @override
  State<MedicalRecordsScreen> createState() => _MedicalRecordsScreenState();
}

class _MedicalRecordsScreenState extends State<MedicalRecordsScreen> {
  String _activeTab = 'Reports';
  final List<String> _tabs = ['Reports', 'Prescriptions', 'Documents'];
  bool _isLoading = true;

  Map<String, List<Map<String, String>>> _recordsData = {
    'Reports': [],
    'Prescriptions': [],
    'Documents': [],
  };

  @override
  void initState() {
    super.initState();
    _fetchRecords();
  }

  Future<void> _fetchRecords() async {
    try {
      final response = await api.get('/users/medical-history');
      if (response.data['success'] == true) {
        final List<dynamic> records = response.data['data'];
        
        final Map<String, List<Map<String, String>>> parsedData = {
          'Reports': [],
          'Prescriptions': [],
          'Documents': []
        };
        
        for (var r in records) {
          final type = r['type'] as String? ?? 'OTHER';
          final title = r['title'] as String? ?? 'Document';
          final doctor = r['doctor'] ?? '-';
          final dateStr = r['date'] as String? ?? '';
          final date = dateStr.length >= 10 ? dateStr.substring(0, 10) : dateStr;
          
          String category = 'Documents';
          String icon = '📄';
          if (type == 'LAB_REPORT' || type == 'IMAGING') {
            category = 'Reports';
            icon = type == 'LAB_REPORT' ? '🧪' : '🔬';
          } else if (type == 'PRESCRIPTION') {
            category = 'Prescriptions';
            icon = '💊';
          } else if (type == 'VACCINATION') {
            icon = '💉';
          } else if (type == 'DISCHARGE_SUMMARY' || type == 'PROCEDURE') {
            icon = '🏥';
          }
          
          parsedData[category]!.add({
            'id': r['_id'],
            'title': title,
            'date': date,
            'doctor': doctor,
            'size': (r['attachments'] != null && (r['attachments'] as List).isNotEmpty) ? 'PDF' : '-',
            'icon': icon,
          });
        }
        
        setState(() {
          _recordsData = parsedData;
          _isLoading = false;
        });
      }
    } catch (e) {
      setState(() => _isLoading = false);
      debugPrint('Error fetching records: $e');
    }
  }

  Future<void> _openFile(String id) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final token = prefs.getString('accessToken');
      if (token == null) return;
      
      final url = Uri.parse('https://ivory-mongoose-548300.hostingersite.com/api/users/medical-history/$id/file?token=$token');
      if (await canLaunchUrl(url)) {
        await launchUrl(url, mode: LaunchMode.externalApplication);
      } else {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Could not open file.')));
        }
      }
    } catch (e) {
      debugPrint('Error opening file: $e');
    }
  }

  @override
  Widget build(BuildContext context) {
    final currentRecords = _recordsData[_activeTab] ?? [];

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        leading: IconButton(icon: const Icon(Icons.arrow_back, color: Colors.black), onPressed: () => context.pop()),
        title: const Text('Health Records', style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold, fontSize: 22)),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(60),
          child: Container(
            color: Colors.white,
            padding: const EdgeInsets.only(bottom: 16),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: _tabs.map((tab) {
                final isActive = _activeTab == tab;
                return Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 4),
                  child: ChoiceChip(
                    label: Text(tab, style: TextStyle(color: isActive ? Colors.blue[700] : Colors.grey[600], fontWeight: FontWeight.bold)),
                    selected: isActive,
                    onSelected: (_) => setState(() => _activeTab = tab),
                    backgroundColor: Colors.transparent,
                    selectedColor: Colors.blue[50],
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20), side: BorderSide(color: isActive ? Colors.blue[200]! : Colors.transparent)),
                    showCheckmark: false,
                  ),
                );
              }).toList(),
            ),
          ),
        ),
      ),
      body: _isLoading 
          ? const Center(child: CircularProgressIndicator())
          : currentRecords.isEmpty
              ? const Center(child: Text('No records found.', style: TextStyle(color: Colors.grey)))
              : ListView.builder(
              padding: const EdgeInsets.all(20),
              itemCount: currentRecords.length,
              itemBuilder: (context, index) {
                final item = currentRecords[index];
                return Container(
                  margin: const EdgeInsets.only(bottom: 16),
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.05), blurRadius: 4, offset: const Offset(0, 2))],
                  ),
                  child: Column(
                    children: [
                      Row(
                        children: [
                          Container(
                            width: 50, height: 50,
                            decoration: BoxDecoration(color: Colors.grey[50], borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.grey[200]!)),
                            child: Center(child: Text(item['icon']!, style: const TextStyle(fontSize: 24))),
                          ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(item['title']!, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                                const SizedBox(height: 2),
                                Text(item['doctor']! != '-' ? 'By ${item["doctor"]}' : 'General Document', style: const TextStyle(color: Colors.teal, fontSize: 13, fontWeight: FontWeight.w600)),
                                const SizedBox(height: 4),
                                Text('${item["date"]} • ${item["size"]}', style: const TextStyle(color: Colors.grey, fontSize: 12)),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      const Divider(height: 1),
                      const SizedBox(height: 16),
                      Wrap(
                        alignment: WrapAlignment.spaceAround,
                        children: [
                          TextButton.icon(
                            onPressed: () {
                              if (_activeTab == 'Prescriptions') {
                                context.push('/prescription');
                              } else if (item['id'] != null) {
                                _openFile(item['id']!);
                              }
                            },
                            icon: const Text('👁️'),
                            label: const Text('View', style: TextStyle(color: Colors.grey, fontWeight: FontWeight.bold)),
                          ),
                          TextButton.icon(
                            onPressed: () {
                              if (item['id'] != null) {
                                _openFile(item['id']!);
                              }
                            }, 
                            icon: const Text('⬇️'), 
                            label: const Text('Download', style: TextStyle(color: Colors.grey, fontWeight: FontWeight.bold))
                          ),
                          TextButton.icon(onPressed: () {}, icon: const Text('🗑️'), label: const Text('Delete', style: TextStyle(color: Colors.grey, fontWeight: FontWeight.bold))),
                        ],
                      ),
                    ],
                  ),
                );
              },
            ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {},
        backgroundColor: Colors.teal,
        child: const Icon(Icons.add, color: Colors.white),
      ),
    );
  }
}
