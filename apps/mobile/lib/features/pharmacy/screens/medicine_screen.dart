import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class MedicineScreen extends StatefulWidget {
  const MedicineScreen({super.key});

  @override
  State<MedicineScreen> createState() => _MedicineScreenState();
}

class _MedicineScreenState extends State<MedicineScreen> {
  String _selectedCategory = 'All';
  String _searchQuery = '';
  final Map<String, int> _cart = {};

  final List<Map<String, dynamic>> _medicines = [
    {
      'id': 'med-1',
      'name': 'Paracetamol 650mg',
      'brand': 'Dolo 650',
      'category': 'Pain Relief',
      'price': 32,
      'originalPrice': 40,
      'packSize': '15 Tablets',
      'icon': '💊',
      'prescriptionRequired': false,
    },
    {
      'id': 'med-2',
      'name': 'Amoxicillin 500mg',
      'brand': 'Mox 500',
      'category': 'Antibiotics',
      'price': 85,
      'originalPrice': 105,
      'packSize': '10 Capsules',
      'icon': '💊',
      'prescriptionRequired': true,
    },
    {
      'id': 'med-3',
      'name': 'Vitamin C 500mg',
      'brand': 'Celin 500',
      'category': 'Vitamins & Supplements',
      'price': 45,
      'originalPrice': 55,
      'packSize': '25 Chewable Tabs',
      'icon': '🍊',
      'prescriptionRequired': false,
    },
    {
      'id': 'med-4',
      'name': 'Pantoprazole 40mg',
      'brand': 'Pan 40',
      'category': 'Pain Relief',
      'price': 98,
      'originalPrice': 120,
      'packSize': '15 Tablets',
      'icon': '💊',
      'prescriptionRequired': false,
    },
    {
      'id': 'med-5',
      'name': 'Multivitamin & Minerals',
      'brand': 'Becadexamin',
      'category': 'Vitamins & Supplements',
      'price': 50,
      'originalPrice': 65,
      'packSize': '30 Capsules',
      'icon': '🌿',
      'prescriptionRequired': false,
    },
    {
      'id': 'med-6',
      'name': 'Bandage & Antiseptic Wipes',
      'brand': 'Hansaplast',
      'category': 'First Aid',
      'price': 120,
      'originalPrice': 150,
      'packSize': 'Kit of 20',
      'icon': '🩹',
      'prescriptionRequired': false,
    },
    {
      'id': 'med-7',
      'name': 'Glucometer Test Strips',
      'brand': 'Accu-Chek Active',
      'category': 'Diabetes Care',
      'price': 699,
      'originalPrice': 850,
      'packSize': '50 Strips',
      'icon': '🩸',
      'prescriptionRequired': false,
    },
  ];

  List<Map<String, dynamic>> get _filteredMedicines {
    return _medicines.where((med) {
      final matchesCategory = _selectedCategory == 'All' || med['category'] == _selectedCategory;
      final matchesSearch = med['name'].toString().toLowerCase().contains(_searchQuery.toLowerCase()) ||
          med['brand'].toString().toLowerCase().contains(_searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    }).toList();
  }

  int get _cartItemCount => _cart.values.fold(0, (sum, count) => sum + count);

  int get _cartTotal {
    int total = 0;
    _cart.forEach((id, count) {
      final med = _medicines.firstWhere((m) => m['id'] == id);
      total += (med['price'] as int) * count;
    });
    return total;
  }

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
        title: const Text('Online Pharmacy', style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold, fontSize: 18)),
        actions: [
          Stack(
            children: [
              IconButton(
                icon: const Icon(Icons.shopping_bag_outlined, color: Colors.teal),
                onPressed: _cartItemCount > 0 ? _showCartBottomSheet : null,
              ),
              if (_cartItemCount > 0)
                Positioned(
                  right: 6,
                  top: 6,
                  child: Container(
                    padding: const EdgeInsets.all(4),
                    decoration: const BoxDecoration(color: Colors.red, shape: BoxShape.circle),
                    child: Text(
                      '$_cartItemCount',
                      style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold),
                    ),
                  ),
                ),
            ],
          ),
        ],
      ),
      body: Column(
        children: [
          // Search Bar
          Container(
            color: Colors.white,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            child: TextField(
              onChanged: (val) => setState(() => _searchQuery = val),
              decoration: InputDecoration(
                hintText: 'Search medicines, wellness products...',
                prefixIcon: const Icon(Icons.search, color: Colors.grey),
                filled: true,
                fillColor: const Color(0xFFF1F5F9),
                contentPadding: const EdgeInsets.symmetric(vertical: 0),
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
              ),
            ),
          ),

          // Categories Bar
          Container(
            height: 50,
            color: Colors.white,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              children: ['All', 'Pain Relief', 'Antibiotics', 'Vitamins & Supplements', 'First Aid', 'Diabetes Care']
                  .map((cat) => Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: ChoiceChip(
                          label: Text(cat),
                          selected: _selectedCategory == cat,
                          selectedColor: Colors.teal,
                          labelStyle: TextStyle(color: _selectedCategory == cat ? Colors.white : Colors.black87, fontWeight: FontWeight.bold),
                          onSelected: (_) => setState(() => _selectedCategory = cat),
                        ),
                      ))
                  .toList(),
            ),
          ),

          const Divider(height: 1),

          // Medicine List
          Expanded(
            child: _filteredMedicines.isEmpty
                ? const Center(child: Text('No medicines found.'))
                : ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: _filteredMedicines.length,
                    itemBuilder: (context, index) {
                      final med = _filteredMedicines[index];
                      final count = _cart[med['id']] ?? 0;
                      return Container(
                        margin: const EdgeInsets.only(bottom: 12),
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(16),
                          boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.03), blurRadius: 8)],
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 50,
                              height: 50,
                              decoration: BoxDecoration(color: Colors.teal[50], borderRadius: BorderRadius.circular(12)),
                              child: Center(child: Text(med['icon'], style: const TextStyle(fontSize: 24))),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      Expanded(
                                        child: Text(med['name'], style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
                                      ),
                                      if (med['prescriptionRequired'] == true)
                                        Container(
                                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                          decoration: BoxDecoration(color: Colors.red[50], borderRadius: BorderRadius.circular(4)),
                                          child: const Text('Rx', style: TextStyle(color: Colors.red, fontSize: 10, fontWeight: FontWeight.bold)),
                                        ),
                                    ],
                                  ),
                                  Text('${med["brand"]} • ${med["packSize"]}', style: const TextStyle(color: Colors.grey, fontSize: 12)),
                                  const SizedBox(height: 6),
                                  Row(
                                    children: [
                                      Text('₹${med["price"]}', style: const TextStyle(fontWeight: FontWeight.w900, color: Colors.teal, fontSize: 16)),
                                      const SizedBox(width: 8),
                                      Text('₹${med["originalPrice"]}', style: const TextStyle(decoration: TextDecoration.lineThrough, color: Colors.grey, fontSize: 12)),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 8),
                            count == 0
                                ? ElevatedButton(
                                    onPressed: () => setState(() => _cart[med['id']] = 1),
                                    style: ElevatedButton.styleFrom(
                                      backgroundColor: Colors.teal,
                                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                                      padding: const EdgeInsets.symmetric(horizontal: 16),
                                    ),
                                    child: const Text('ADD', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
                                  )
                                : Container(
                                    decoration: BoxDecoration(color: Colors.teal[50], borderRadius: BorderRadius.circular(8)),
                                    child: Row(
                                      children: [
                                        IconButton(
                                          icon: const Icon(Icons.remove, size: 16, color: Colors.teal),
                                          onPressed: () => setState(() {
                                            if (count == 1) {
                                              _cart.remove(med['id']);
                                            } else {
                                              _cart[med['id']] = count - 1;
                                            }
                                          }),
                                        ),
                                        Text('$count', style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.teal)),
                                        IconButton(
                                          icon: const Icon(Icons.add, size: 16, color: Colors.teal),
                                          onPressed: () => setState(() => _cart[med['id']] = count + 1),
                                        ),
                                      ],
                                    ),
                                  ),
                          ],
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
      bottomNavigationBar: _cartItemCount > 0
          ? Container(
              padding: const EdgeInsets.all(16),
              decoration: const BoxDecoration(
                color: Colors.white,
                boxShadow: [BoxShadow(color: Colors.black12, blurRadius: 10)],
              ),
              child: SafeArea(
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('$_cartItemCount ITEMS', style: const TextStyle(color: Colors.grey, fontSize: 11, fontWeight: FontWeight.bold)),
                        Text('₹$_cartTotal', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w900, color: Colors.teal)),
                      ],
                    ),
                    ElevatedButton(
                      onPressed: _showCartBottomSheet,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.teal,
                        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                      child: const Text('View Cart & Checkout', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
                    ),
                  ],
                ),
              ),
            )
          : null,
    );
  }

  void _showCartBottomSheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (context) => Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Order Summary', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 16),
            ..._cart.entries.map((entry) {
              final med = _medicines.firstWhere((m) => m['id'] == entry.key);
              return Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('${med["name"]} x${entry.value}', style: const TextStyle(fontWeight: FontWeight.w500)),
                    Text('₹${(med["price"] as int) * entry.value}', style: const TextStyle(fontWeight: FontWeight.bold)),
                  ],
                ),
              );
            }),
            const Divider(height: 24),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Delivery Fee', style: TextStyle(color: Colors.grey)),
                const Text('FREE', style: TextStyle(color: Colors.green, fontWeight: FontWeight.bold)),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Total Payable', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                Text('₹$_cartTotal', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: Colors.teal)),
              ],
            ),
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () {
                  Navigator.pop(context);
                  setState(() => _cart.clear());
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('🎉 Order placed successfully! Medicines will be delivered in 30 mins.')),
                  );
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.teal,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                child: const Text('Confirm Order', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
