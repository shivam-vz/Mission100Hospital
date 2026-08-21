import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class BloodBankScreen extends StatefulWidget {
  const BloodBankScreen({super.key});

  @override
  State<BloodBankScreen> createState() => _BloodBankScreenState();
}

class _BloodBankScreenState extends State<BloodBankScreen> {
  String _selectedBloodGroup = 'All';
  final List<String> _bloodGroups = ['All', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  final List<Map<String, dynamic>> _bloodBanks = [
    {
      'id': 'bb-1',
      'name': 'Mission100 Central Blood Bank',
      'location': 'Sector 62, Noida (1.2 km away)',
      'contact': '+91 98765 43210',
      'verified': true,
      'inventory': {
        'A+': 12, 'A-': 4, 'B+': 18, 'B-': 2, 'O+': 25, 'O-': 5, 'AB+': 8, 'AB-': 1
      }
    },
    {
      'id': 'bb-2',
      'name': 'Red Cross City Blood Center',
      'location': 'Connaught Place, Delhi (4.5 km away)',
      'contact': '+91 98111 22334',
      'verified': true,
      'inventory': {
        'A+': 8, 'A-': 1, 'B+': 15, 'B-': 3, 'O+': 30, 'O-': 8, 'AB+': 4, 'AB-': 0
      }
    },
    {
      'id': 'bb-3',
      'name': 'Max Healthcare Blood Vault',
      'location': 'Saket, New Delhi (8.0 km away)',
      'contact': '+91 99000 11223',
      'verified': true,
      'inventory': {
        'A+': 20, 'A-': 6, 'B+': 10, 'B-': 5, 'O+': 14, 'O-': 2, 'AB+': 6, 'AB-': 2
      }
    },
  ];

  final List<Map<String, dynamic>> _donors = [
    {'name': 'Rahul Verma', 'group': 'O+', 'distance': '0.8 km', 'phone': '+91 98712 34567', 'lastDonated': '4 months ago'},
    {'name': 'Priya Sharma', 'group': 'A+', 'distance': '1.5 km', 'phone': '+91 98100 87654', 'lastDonated': '6 months ago'},
    {'name': 'Amit Kumar', 'group': 'B+', 'distance': '2.1 km', 'phone': '+91 99555 44332', 'lastDonated': '3 months ago'},
    {'name': 'Sneha Gupta', 'group': 'O-', 'distance': '3.0 km', 'phone': '+91 97111 66778', 'lastDonated': '5 months ago'},
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.black),
          onPressed: () => context.pop(),
        ),
        title: const Text('Blood Bank & Donors', style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold, fontSize: 18)),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Emergency Blood Request Banner
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                gradient: const LinearGradient(colors: [Color(0xFFDC2626), Color(0xFF991B1B)]),
                borderRadius: BorderRadius.circular(20),
                boxShadow: [BoxShadow(color: Colors.red.withOpacity(0.3), blurRadius: 10, offset: const Offset(0, 4))],
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('EMERGENCY REQUIREMENT?', style: TextStyle(color: Colors.white70, fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1)),
                        const SizedBox(height: 4),
                        const Text('Request Blood Urgently', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w900)),
                        const SizedBox(height: 8),
                        const Text('Connect directly with verified local donors & hospital vaults 24/7.', style: TextStyle(color: Colors.white70, fontSize: 12)),
                        const SizedBox(height: 12),
                        ElevatedButton(
                          onPressed: _showEmergencyRequestDialog,
                          style: ElevatedButton.styleFrom(
                            backgroundColor: Colors.white,
                            foregroundColor: Colors.red[700],
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                          ),
                          child: const Text('POST BLOOD REQUEST', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 12),
                  const Text('🩸', style: TextStyle(fontSize: 48)),
                ],
              ),
            ),

            const SizedBox(height: 24),

            // Blood Group Filter
            const Text('Filter by Blood Group', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            SizedBox(
              height: 40,
              child: ListView.builder(
                scrollDirection: Axis.horizontal,
                itemCount: _bloodGroups.length,
                itemBuilder: (context, index) {
                  final group = _bloodGroups[index];
                  final isSelected = _selectedBloodGroup == group;
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text(group, style: TextStyle(color: isSelected ? Colors.white : Colors.red[700], fontWeight: FontWeight.bold)),
                      selected: isSelected,
                      selectedColor: Colors.red[600],
                      backgroundColor: Colors.red[50],
                      onSelected: (_) => setState(() => _selectedBloodGroup = group),
                    ),
                  );
                },
              ),
            ),

            const SizedBox(height: 24),

            // Nearby Blood Banks
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Nearby Blood Banks', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                Text('${_bloodBanks.length} available', style: const TextStyle(color: Colors.grey, fontSize: 12)),
              ],
            ),
            const SizedBox(height: 12),

            ..._bloodBanks.map((bank) {
              final inventory = bank['inventory'] as Map<String, dynamic>;
              return Container(
                margin: const EdgeInsets.only(bottom: 16),
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 8)],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(bank['name'], style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                        ),
                        const Icon(Icons.verified, color: Colors.blue, size: 18),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        const Icon(Icons.location_on, size: 14, color: Colors.grey),
                        const SizedBox(width: 4),
                        Text(bank['location'], style: const TextStyle(color: Colors.grey, fontSize: 12)),
                      ],
                    ),
                    const SizedBox(height: 12),
                    const Text('Available Units:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.black87)),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: inventory.entries.map((e) {
                        final isHighlighted = _selectedBloodGroup == 'All' || _selectedBloodGroup == e.key;
                        if (!isHighlighted) return const SizedBox.shrink();
                        return Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                          decoration: BoxDecoration(
                            color: e.value > 0 ? Colors.red[50] : Colors.grey[100],
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: e.value > 0 ? Colors.red.shade200 : Colors.grey.shade300),
                          ),
                          child: Text(
                            '${e.key}: ${e.value} Units',
                            style: TextStyle(
                              color: e.value > 0 ? Colors.red[800] : Colors.grey[600],
                              fontWeight: FontWeight.bold,
                              fontSize: 12,
                            ),
                          ),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 12),
                    ElevatedButton.icon(
                      onPressed: () {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(content: Text('Calling ${bank["name"]} at ${bank["contact"]}...')),
                        );
                      },
                      icon: const Icon(Icons.phone, size: 16, color: Colors.white),
                      label: const Text('Call Blood Bank', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.red[600],
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                      ),
                    ),
                  ],
                ),
              );
            }),

            const SizedBox(height: 16),

            // Volunteer Donors Nearby
            const Text('Volunteer Donors Nearby', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),

            ..._donors.where((d) => _selectedBloodGroup == 'All' || d['group'] == _selectedBloodGroup).map((donor) {
              return Container(
                margin: const EdgeInsets.only(bottom: 12),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.03), blurRadius: 6)],
                ),
                child: Row(
                  children: [
                    CircleAvatar(
                      backgroundColor: Colors.red[100],
                      radius: 22,
                      child: Text(donor['group'], style: const TextStyle(color: Colors.red, fontWeight: FontWeight.w900)),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(donor['name'], style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
                          Text('${donor["distance"]} • Donated ${donor["lastDonated"]}', style: const TextStyle(color: Colors.grey, fontSize: 12)),
                        ],
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.phone, color: Colors.green),
                      onPressed: () {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(content: Text('Calling donor ${donor["name"]} (${donor["phone"]})...')),
                        );
                      },
                    ),
                  ],
                ),
              );
            }),
          ],
        ),
      ),
    );
  }

  void _showEmergencyRequestDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Text('Post Emergency Blood Request', style: TextStyle(fontWeight: FontWeight.bold)),
        content: const Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(decoration: InputDecoration(labelText: 'Patient Name', border: OutlineInputBorder())),
            SizedBox(height: 12),
            TextField(decoration: InputDecoration(labelText: 'Hospital Name', border: OutlineInputBorder())),
            SizedBox(height: 12),
            TextField(decoration: InputDecoration(labelText: 'Required Blood Group (e.g. O+)', border: OutlineInputBorder())),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('🚨 Emergency Blood Request broadcasted to 50+ nearby donors and hospital vaults!')),
              );
            },
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
            child: const Text('BROADCAST REQUEST', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );
  }
}
