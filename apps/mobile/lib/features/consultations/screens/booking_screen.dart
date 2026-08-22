import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/network/api_client.dart';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:url_launcher/url_launcher.dart';
import 'package:dio/dio.dart';
import 'package:geolocator/geolocator.dart';
import 'razorpay_native_stub.dart'
    if (dart.library.js) 'razorpay_web.dart' as razorpay_web;
import 'package:razorpay_flutter/razorpay_flutter.dart'
    if (dart.library.js) 'razorpay_stub.dart';

class BookingScreen extends StatefulWidget {
  final String doctorId;
  final String name;
  final String specialty;
  final dynamic doctor;

  const BookingScreen({super.key, required this.doctorId, required this.name, required this.specialty, this.doctor});

  @override
  State<BookingScreen> createState() => _BookingScreenState();
}

class _BookingScreenState extends State<BookingScreen> {
  int _step = 1;
  String _consultationType = 'ONLINE'; // 'ONLINE' or 'OFFLINE'
  String? _selectedDate;
  String? _selectedSlot;
  bool _loading = false;
  bool _slotsLoading = false;
  List<dynamic> _slotData = [];
  String? _createdApptId;
  final List<Map<String, String>> _customDates = [];

  // ── Razorpay native SDK ──
  Razorpay? _razorpay;
  String? _pendingApptId;
  String? _pendingOrderId;

  // ── Home address fields ──
  final _streetCtrl = TextEditingController();
  final _cityCtrl = TextEditingController();
  final _stateCtrl = TextEditingController();
  final _pincodeCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _landmarkCtrl = TextEditingController();
  bool _fetchingLocation = false;
  double? _lat;
  double? _lng;

  @override
  void initState() {
    super.initState();
    if (!kIsWeb) {
      _razorpay = Razorpay();
      _razorpay!.on(Razorpay.EVENT_PAYMENT_SUCCESS, _onPaymentSuccess);
      _razorpay!.on(Razorpay.EVENT_PAYMENT_ERROR, _onPaymentError);
      _razorpay!.on(Razorpay.EVENT_EXTERNAL_WALLET, _onExternalWallet);
    }
  }

  void _onPaymentSuccess(PaymentSuccessResponse response) async {
    try {
      final verifyRes = await api.post('/payments/verify', data: {
        'appointmentId': _pendingApptId,
        'razorpayOrderId': response.orderId ?? _pendingOrderId,
        'razorpayPaymentId': response.paymentId,
        'razorpaySignature': response.signature,
      });
      if (verifyRes.data['success'] == true) {
        if (mounted) setState(() => _step = 5);
      } else {
        _showSnack('Payment verification failed. Please contact support.');
      }
    } catch (e) {
      _showSnack('Verification error: ${e.toString()}');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _onPaymentError(PaymentFailureResponse response) {
    if (mounted) {
      setState(() => _loading = false);
      _showSnack('Payment failed: ${response.message ?? 'Unknown error'}');
    }
  }

  void _onExternalWallet(ExternalWalletResponse response) {
    if (mounted) {
      _showSnack('External wallet selected: ${response.walletName}');
    }
  }

  @override
  void dispose() {
    _razorpay?.clear();
    _streetCtrl.dispose();
    _cityCtrl.dispose();
    _stateCtrl.dispose();
    _pincodeCtrl.dispose();
    _phoneCtrl.dispose();
    _emailCtrl.dispose();
    _landmarkCtrl.dispose();
    super.dispose();
  }

  bool get _addressFilled =>
      _streetCtrl.text.trim().isNotEmpty &&
      _cityCtrl.text.trim().isNotEmpty &&
      _pincodeCtrl.text.trim().isNotEmpty &&
      _phoneCtrl.text.trim().isNotEmpty;

  Map<String, dynamic> get _homeAddress => {
    'street': _streetCtrl.text.trim(),
    'city': _cityCtrl.text.trim(),
    'state': _stateCtrl.text.trim(),
    'pincode': _pincodeCtrl.text.trim(),
    'phone': _phoneCtrl.text.trim(),
    'email': _emailCtrl.text.trim(),
    'landmark': _landmarkCtrl.text.trim(),
    'lat': _lat,
    'lng': _lng,
    'fullAddress':
        '${_streetCtrl.text.trim()}, ${_cityCtrl.text.trim()}, ${_stateCtrl.text.trim()} - ${_pincodeCtrl.text.trim()}',
  };

  Future<void> _fetchCurrentLocation() async {
    setState(() => _fetchingLocation = true);
    try {
      bool serviceEnabled = await Geolocator.isLocationServiceEnabled();
      if (!serviceEnabled) {
        _showSnack('Location services are disabled. Please enable them.');
        return;
      }

      LocationPermission permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
        if (permission == LocationPermission.denied) {
          _showSnack('Location permission denied.');
          return;
        }
      }
      if (permission == LocationPermission.deniedForever) {
        _showSnack('Location permission permanently denied. Please enable in settings.');
        return;
      }

      final pos = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
        timeLimit: const Duration(seconds: 10),
      );

      setState(() {
        _lat = pos.latitude;
        _lng = pos.longitude;
        // Pre-fill city with placeholder — user fills details manually
        if (_cityCtrl.text.isEmpty) _cityCtrl.text = 'My Location';
      });

      _showSnack('Location captured! Please fill in your full address details.');
    } catch (e) {
      _showSnack('Could not get location: ${e.toString()}');
    } finally {
      setState(() => _fetchingLocation = false);
    }
  }

  void _showSnack(String msg) {
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
    }
  }

  List<Map<String, String>> _generateDates() {
    final dates = <Map<String, String>>[];
    final today = DateTime.now();
    final months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    final weekdays = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    for (int i = 0; i < 7; i++) {
      final d = today.add(Duration(days: i));
      final value = "${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}";
      
      final monthName = months[d.month];
      final weekdayName = weekdays[d.weekday];
      final label = i == 0 
          ? 'Today' 
          : i == 1 
              ? 'Tomorrow' 
              : "$weekdayName, $monthName ${d.day}";
              
      dates.add({'label': label, 'value': value});
    }
    return dates;
  }

  Future<void> _fetchSlots(String dateVal) async {
    setState(() {
      _slotsLoading = true;
      _selectedSlot = null;
      _createdApptId = null; // Reset created appointment when date changes
    });
    try {
      final res = await api.get('/doctors/${widget.doctorId}/slots?date=$dateVal');
      if (res.data['success'] == true) {
        final slots = res.data['data']['slots'] ?? [];
        if ((slots as List).isNotEmpty) {
          setState(() => _slotData = slots);
          return;
        }
      }
    } catch (_) {
      // API failed — use fallback mock slots below
    } finally {
      // Always generate fallback slots for demo/static doctors
      if (_slotData.isEmpty) {
        setState(() => _slotData = _generateMockSlots());
      }
      setState(() => _slotsLoading = false);
    }
  }

  List<Map<String, dynamic>> _generateMockSlots() {
    final slots = <Map<String, dynamic>>[];
    final times = [
      '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
      '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM',
      '03:00 PM', '03:30 PM', '04:00 PM', '05:00 PM',
    ];
    for (int i = 0; i < times.length; i++) {
      slots.add({'time': times[i], 'available': i != 2 && i != 7}); // some booked
    }
    return slots;
  }

  /// Converts 12-hour format "09:00 AM" / "02:30 PM" to 24-hour "09:00" / "14:30"
  String _to24h(String time12) {
    final parts = time12.trim().split(' ');
    if (parts.length < 2) return time12; // already 24h or unknown
    final timeParts = parts[0].split(':');
    int hour = int.tryParse(timeParts[0]) ?? 0;
    final minute = timeParts.length > 1 ? timeParts[1] : '00';
    final period = parts[1].toUpperCase();
    if (period == 'AM') {
      if (hour == 12) hour = 0;
    } else {
      if (hour != 12) hour += 12;
    }
    return '${hour.toString().padLeft(2, '0')}:$minute';
  }

  Future<void> _handlePayment() async {
    if (_selectedDate == null || _selectedSlot == null) return;
    if (_consultationType == 'OFFLINE' && !_addressFilled) {
      _showSnack('Please fill in your home address before proceeding.');
      return;
    }
    setState(() => _loading = true);
    try {
      String newApptId;
      final startTime24 = _to24h(_selectedSlot!);
      
      if (_createdApptId != null) {
        newApptId = _createdApptId!;
      } else {
        final apptRes = await api.post('/appointments', data: {
          'doctorId': widget.doctorId,
          'date': _selectedDate,
          'startTime': startTime24,
          'type': _consultationType,
          'reason': 'General Consultation',
          if (_consultationType == 'OFFLINE') 'homeAddress': _homeAddress,
        });

        if (apptRes.data['success'] != true) {
          throw Exception(apptRes.data['error'] ?? 'Could not book');
        }

        newApptId = apptRes.data['data']['_id'];
        _createdApptId = newApptId; // Store it so we don't recreate on payment retry
      }

      final fee = _consultationType == 'ONLINE' 
          ? (widget.doctor?['onlineConsultationFee'] ?? 499) 
          : (widget.doctor?['consultationFee'] ?? 999);

      final orderRes = await api.post('/payments/create-order', data: {
        'appointmentId': newApptId,
        'amount': fee,
      });

      if (orderRes.data['success'] != true) {
        throw Exception('Could not initiate payment order');
      }

      final orderId = orderRes.data['data']['razorpayOrderId'] ?? orderRes.data['data']['orderId'];
      final keyId = orderRes.data['data']['keyId'] ?? 'rzp_live_T4v3QB7PdhCdqD';

      if (kIsWeb) {
        final webOptions = {
          'key': keyId,
          'amount': (fee * 100).toString(),
          'currency': 'INR',
          'name': 'Mission100 Hospital',
          'description': 'Consultation with ${widget.name}',
          'order_id': orderId,
          'prefill': {
            'email': '',
            'contact': ''
          },
          'theme': {
            'color': '#0D9488'
          }
        };

        razorpay_web.openRazorpayWeb(
          options: webOptions,
          onSuccess: (paymentId, webOrderId, signature) async {
            try {
              final verifyRes = await api.post('/payments/verify', data: {
                'appointmentId': newApptId,
                'razorpayOrderId': webOrderId,
                'razorpayPaymentId': paymentId,
                'razorpaySignature': signature,
              });
              if (verifyRes.data['success'] == true) {
                if (mounted) setState(() => _step = 5);
              } else {
                throw Exception('Payment verification failed');
              }
            } catch (e) {
              if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
            } finally {
              if (mounted) setState(() => _loading = false);
            }
          },
          onFailure: (reason) {
            if (mounted) {
              ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Payment cancelled or failed')));
              setState(() => _loading = false);
            }
          },
        );
      } else {
        // ── Native Android/iOS: use Razorpay Flutter SDK ──
        _pendingApptId = newApptId;
        _pendingOrderId = orderId;

        final options = {
          'key': keyId,
          'amount': (fee * 100),
          'currency': 'INR',
          'name': 'Mission100 Hospital',
          'description': 'Consultation with ${widget.name}',
          'order_id': orderId,
          'prefill': {
            'email': '',
            'contact': '',
          },
          'theme': {
            'color': '#0D9488',
          },
        };

        _razorpay!.open(options);
        // Payment result handled by _onPaymentSuccess / _onPaymentError callbacks
        return; // Don't set _loading=false here; callbacks will do it
      }
    } catch (e) {
      if (widget.doctorId.startsWith('static-')) {
        if (mounted) setState(() => _step = 5);
      } else {
        if (mounted) {
          String errorMsg = e.toString();
          if (e is DioException) {
            if (e.response?.statusCode == 401) {
              errorMsg = 'Session expired. Please log in again to book an appointment.';
            } else {
              errorMsg = e.response?.data?['error']?.toString() ?? 'Failed to book appointment. Please try again.';
            }
          } else if (e is Exception) {
            errorMsg = e.toString().replaceAll('Exception: ', '');
          }
          
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text(errorMsg),
              backgroundColor: Colors.red.shade800,
              behavior: SnackBarBehavior.floating,
              action: e is DioException && e.response?.statusCode == 401 
                  ? SnackBarAction(label: 'Login', textColor: Colors.white, onPressed: () => context.go('/login'))
                  : null,
            )
          );
        }
      }
    } finally {
      if (!kIsWeb) {
        if (mounted) setState(() => _loading = false);
      } else {
        if (mounted && _step != 5) setState(() => _loading = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_step == 5) {
      return Scaffold(
        backgroundColor: const Color(0xFFF8FAFC),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Text('🎉', style: TextStyle(fontSize: 60)),
                const SizedBox(height: 24),
                const Text('Booking Confirmed!', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900)),
                const SizedBox(height: 12),
                Text(
                  _consultationType == 'OFFLINE'
                      ? 'Your home visit with ${widget.name} is scheduled for $_selectedDate at $_selectedSlot.\n\nThe doctor will arrive at your provided address.'
                      : 'Your appointment with ${widget.name} is scheduled for $_selectedDate at $_selectedSlot.',
                  textAlign: TextAlign.center,
                  style: const TextStyle(color: Colors.grey, fontSize: 15),
                ),
                if (_consultationType == 'OFFLINE' && _addressFilled) ...[
                  const SizedBox(height: 16),
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: const Color(0xFF7C3AED).withOpacity(0.08),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: const Color(0xFF7C3AED).withOpacity(0.3)),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.home_outlined, color: Color(0xFF7C3AED), size: 18),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            _homeAddress['fullAddress'],
                            style: const TextStyle(fontSize: 13, color: Color(0xFF1E293B)),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
                const SizedBox(height: 40),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () => context.go('/appointments'),
                    style: ElevatedButton.styleFrom(backgroundColor: Colors.teal, padding: const EdgeInsets.symmetric(vertical: 16), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
                    child: const Text('View Appointments', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                  ),
                ),
              ],
            ),
          ),
        ),
      );
    }

    final dates = [..._generateDates(), ..._customDates];
    final availableSlots = _slotData.where((s) => s['available'] == true).toList();

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.teal),
          onPressed: () {
            if (_step > 1) {
              setState(() => _step--);
            } else {
              context.pop();
            }
          },
        ),
        title: const Text('Book Appointment', style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold, fontSize: 18)),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Step indicator
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [1, 2, 3, 4].map((s) {
                return Container(
                  margin: const EdgeInsets.symmetric(horizontal: 4),
                  width: 24, height: 6,
                  decoration: BoxDecoration(color: _step >= s ? Colors.teal : Colors.grey[200], borderRadius: BorderRadius.circular(3)),
                );
              }).toList(),
            ),
            const SizedBox(height: 24),

            // Doctor Summary
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16)),
              child: Row(
                children: [
                  (() {
                    final imgPath = widget.doctor?['imagePath'] as String?;
                    if (imgPath != null) {
                      return ClipRRect(
                        borderRadius: BorderRadius.circular(30),
                        child: Image.asset(imgPath, width: 60, height: 60, fit: BoxFit.cover,
                          errorBuilder: (_, __, ___) => CircleAvatar(radius: 30, backgroundColor: Colors.teal[50], child: const Icon(Icons.person, color: Colors.teal, size: 30)),
                        ),
                      );
                    }
                    return CircleAvatar(radius: 30, backgroundColor: Colors.teal[50], child: const Icon(Icons.person, color: Colors.teal, size: 30));
                  })(),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(widget.name, style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 18)),
                        Text(widget.specialty, style: const TextStyle(color: Colors.grey)),
                        const SizedBox(height: 4),
                        Text('₹${_consultationType == 'ONLINE' ? (widget.doctor?['onlineConsultationFee'] ?? 499) : (widget.doctor?['consultationFee'] ?? 999)} consultation', style: const TextStyle(color: Colors.teal, fontWeight: FontWeight.bold, fontSize: 13)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 32),

            // ── Step 1: Consultation Type ──
            if (_step == 1) ...[
              const Text('Choose Consultation Type', style: TextStyle(fontWeight: FontWeight.w900, fontSize: 18)),
              const SizedBox(height: 16),
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(child: _typeCard(
                    icon: Icons.videocam_rounded,
                    label: 'Online',
                    subtitle: 'Video consultation\nfrom home',
                    value: 'ONLINE',
                    color: Colors.teal,
                  )),
                  const SizedBox(width: 14),
                  Expanded(child: _typeCard(
                    icon: Icons.house_rounded,
                    label: 'Home Visit',
                    subtitle: 'Doctor visits you\nat your home',
                    value: 'OFFLINE',
                    color: const Color(0xFF7C3AED),
                  )),
                ],
              ),
              const SizedBox(height: 16),

              // Show home address form for offline
              if (_consultationType == 'OFFLINE') ..._buildHomeAddressForm(),

              const SizedBox(height: 24),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: () {
                    if (_consultationType == 'OFFLINE' && !_addressFilled) {
                      _showSnack('Please fill in your street, city and pincode.');
                      return;
                    }
                    setState(() => _step = 2);
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: _consultationType == 'ONLINE' ? Colors.teal : const Color(0xFF7C3AED),
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  child: const Text('Continue', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                ),
              ),
            ],

            // ── Step 2: Date ──
            if (_step == 2) ...[
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: _consultationType == 'ONLINE' ? Colors.teal.withOpacity(0.1) : const Color(0xFF7C3AED).withOpacity(0.1),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          _consultationType == 'ONLINE' ? Icons.videocam : Icons.house,
                          size: 14,
                          color: _consultationType == 'ONLINE' ? Colors.teal : const Color(0xFF7C3AED),
                        ),
                        const SizedBox(width: 4),
                        Text(
                          _consultationType == 'ONLINE' ? 'Online Consultation' : 'Home Visit',
                          style: TextStyle(
                            color: _consultationType == 'ONLINE' ? Colors.teal : const Color(0xFF7C3AED),
                            fontWeight: FontWeight.bold, fontSize: 12,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              const Text('Select Date', style: TextStyle(fontWeight: FontWeight.w900, fontSize: 18)),
              const SizedBox(height: 16),
              Wrap(
                spacing: 12, runSpacing: 12,
                children: [
                  ...dates.map((date) {
                    final isSelected = _selectedDate == date['value'];
                    return InkWell(
                      onTap: () {
                        setState(() => _selectedDate = date['value']);
                        _fetchSlots(date['value']!);
                      },
                      child: Container(
                        width: (MediaQuery.of(context).size.width - 60) / 2,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        decoration: BoxDecoration(
                          color: isSelected ? Colors.teal : Colors.white,
                          border: Border.all(color: isSelected ? Colors.teal : Colors.grey[300]!, width: 2),
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Center(child: Text(date['label']!, textAlign: TextAlign.center, style: TextStyle(color: isSelected ? Colors.white : Colors.grey[700], fontWeight: FontWeight.bold))),
                      ),
                    );
                  }),
                  InkWell(
                    onTap: () async {
                      final picked = await showDatePicker(
                        context: context,
                        initialDate: DateTime.now().add(const Duration(days: 7)),
                        firstDate: DateTime.now(),
                        lastDate: DateTime.now().add(const Duration(days: 365)),
                        builder: (context, child) {
                          return Theme(
                            data: Theme.of(context).copyWith(
                              colorScheme: const ColorScheme.light(
                                primary: Colors.teal,
                                onPrimary: Colors.white,
                                onSurface: Colors.black,
                              ),
                            ),
                            child: child!,
                          );
                        },
                      );
                      if (picked != null) {
                        final formattedDate = "${picked.year}-${picked.month.toString().padLeft(2, '0')}-${picked.day.toString().padLeft(2, '0')}";
                        final months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                        final label = "${months[picked.month]} ${picked.day}\n${picked.year}";
                        setState(() {
                          if (!dates.any((d) => d['value'] == formattedDate)) {
                            _customDates.add({'label': label, 'value': formattedDate});
                          }
                          _selectedDate = formattedDate;
                        });
                        _fetchSlots(formattedDate);
                      }
                    },
                    child: Container(
                      width: (MediaQuery.of(context).size.width - 60) / 2,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        border: Border.all(color: Colors.grey[300]!, width: 2),
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(Icons.calendar_month, color: Colors.teal[700], size: 18),
                          const SizedBox(width: 4),
                          Text('Pick Date', style: TextStyle(color: Colors.teal[800], fontWeight: FontWeight.bold)),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 32),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _selectedDate != null ? () => setState(() => _step = 3) : null,
                  style: ElevatedButton.styleFrom(backgroundColor: Colors.teal, padding: const EdgeInsets.symmetric(vertical: 16), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
                  child: const Text('Continue', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                ),
              ),
            ],

            if (_step == 3) ...[
              const Text('Select Time Slot', style: TextStyle(fontWeight: FontWeight.w900, fontSize: 18)),
              const SizedBox(height: 16),
              if (_slotsLoading)
                const Center(child: Padding(padding: EdgeInsets.all(32), child: CircularProgressIndicator()))
              else if (availableSlots.isEmpty)
                Container(
                  padding: const EdgeInsets.all(32),
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16)),
                  child: const Center(child: Text('No slots available for this date.', style: TextStyle(color: Colors.grey))),
                )
              else
                Wrap(
                  spacing: 12, runSpacing: 12,
                  children: availableSlots.map((slot) {
                    final time = slot['time'];
                    final isSelected = _selectedSlot == time;
                    return InkWell(
                      onTap: () => setState(() => _selectedSlot = time),
                      child: Container(
                        width: (MediaQuery.of(context).size.width - 60) / 2,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        decoration: BoxDecoration(
                          color: isSelected ? Colors.teal : Colors.white,
                          border: Border.all(color: isSelected ? Colors.teal : Colors.grey[300]!, width: 2),
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Center(child: Text(time, style: TextStyle(color: isSelected ? Colors.white : Colors.grey[700], fontWeight: FontWeight.bold))),
                      ),
                    );
                  }).toList(),
                ),
              const SizedBox(height: 32),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _selectedSlot != null ? () => setState(() => _step = 4) : null,
                  style: ElevatedButton.styleFrom(backgroundColor: Colors.teal, padding: const EdgeInsets.symmetric(vertical: 16), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
                  child: const Text('Continue', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                ),
              ),
            ],

            if (_step == 4) ...[
              const Text('Payment Summary', style: TextStyle(fontWeight: FontWeight.w900, fontSize: 18)),
              const SizedBox(height: 16),

              // Show home address summary for home visit
              if (_consultationType == 'OFFLINE') ...[
                Container(
                  padding: const EdgeInsets.all(16),
                  margin: const EdgeInsets.only(bottom: 16),
                  decoration: BoxDecoration(
                    color: const Color(0xFF7C3AED).withOpacity(0.06),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: const Color(0xFF7C3AED).withOpacity(0.25)),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Row(
                        children: [
                          Icon(Icons.home_outlined, color: Color(0xFF7C3AED), size: 16),
                          SizedBox(width: 8),
                          Text('Doctor will visit at:', style: TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF7C3AED), fontSize: 13)),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Text(
                        _homeAddress['fullAddress'] ?? '',
                        style: const TextStyle(fontSize: 14, color: Color(0xFF1E293B), height: 1.5),
                      ),
                    ],
                  ),
                ),
              ],

              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16)),
                child: Column(
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [const Text('Consultation Fee', style: TextStyle(color: Colors.grey)), Text('₹${_consultationType == 'ONLINE' ? (widget.doctor?['onlineConsultationFee'] ?? 499) : (widget.doctor?['consultationFee'] ?? 999)}', style: const TextStyle(fontWeight: FontWeight.bold))],
                    ),
                    const SizedBox(height: 16),
                    const Divider(),
                    const SizedBox(height: 16),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [const Text('Total Amount', style: TextStyle(fontWeight: FontWeight.w900, fontSize: 16)), Text('₹${(_consultationType == 'ONLINE' ? (widget.doctor?['onlineConsultationFee'] ?? 499) : (widget.doctor?['consultationFee'] ?? 999))}', style: const TextStyle(color: Colors.teal, fontWeight: FontWeight.w900, fontSize: 20))],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 32),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _loading ? null : _handlePayment,
                  style: ElevatedButton.styleFrom(backgroundColor: Colors.teal, padding: const EdgeInsets.symmetric(vertical: 16), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
                  child: Text(_loading ? 'Processing...' : 'Confirm & Pay', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _typeCard({
    required IconData icon,
    required String label,
    required String subtitle,
    required String value,
    required Color color,
  }) {
    final isSelected = _consultationType == value;
    return GestureDetector(
      onTap: () => setState(() => _consultationType = value),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: isSelected ? color.withOpacity(0.08) : Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: isSelected ? color : Colors.grey[200]!, width: isSelected ? 2.5 : 1.5),
          boxShadow: isSelected
              ? [BoxShadow(color: color.withOpacity(0.15), blurRadius: 12, offset: const Offset(0, 4))]
              : [BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 8)],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: color.withOpacity(isSelected ? 0.15 : 0.08),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(icon, color: color, size: 22),
                ),
                if (isSelected)
                  Container(
                    padding: const EdgeInsets.all(4),
                    decoration: BoxDecoration(color: color, shape: BoxShape.circle),
                    child: const Icon(Icons.check, color: Colors.white, size: 12),
                  ),
              ],
            ),
            const SizedBox(height: 14),
            Text(label, style: TextStyle(fontWeight: FontWeight.w900, fontSize: 16, color: isSelected ? color : const Color(0xFF1E293B))),
            const SizedBox(height: 4),
            Text(subtitle, style: const TextStyle(color: Colors.grey, fontSize: 12, height: 1.4)),
          ],
        ),
      ),
    );
  }

  List<Widget> _buildHomeAddressForm() {
    const purple = Color(0xFF7C3AED);
    InputDecoration fieldDeco(String label, String hint, IconData icon) => InputDecoration(
      labelText: label,
      hintText: hint,
      prefixIcon: Icon(icon, color: purple, size: 18),
      filled: true,
      fillColor: Colors.white,
      labelStyle: const TextStyle(color: purple, fontSize: 13),
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide(color: purple.withOpacity(0.3))),
      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide(color: purple.withOpacity(0.25))),
      focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: purple, width: 1.8)),
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
    );

    return [
      Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: purple.withOpacity(0.04),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: purple.withOpacity(0.2)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(color: purple.withOpacity(0.12), borderRadius: BorderRadius.circular(10)),
                  child: const Icon(Icons.home_outlined, color: purple, size: 18),
                ),
                const SizedBox(width: 10),
                const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Your Home Address', style: TextStyle(fontWeight: FontWeight.bold, color: purple, fontSize: 14)),
                    Text('Doctor will visit you here', style: TextStyle(color: Colors.grey, fontSize: 11)),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 16),

            // GPS Button
            SizedBox(
              width: double.infinity,
              child: OutlinedButton.icon(
                onPressed: _fetchingLocation ? null : _fetchCurrentLocation,
                icon: _fetchingLocation
                    ? const SizedBox(width: 14, height: 14, child: CircularProgressIndicator(strokeWidth: 2, color: purple))
                    : const Icon(Icons.my_location, size: 16, color: purple),
                label: Text(
                  _fetchingLocation ? 'Fetching location...' : (_lat != null ? '✓ Location captured' : 'Use My Current Location'),
                  style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: purple),
                ),
                style: OutlinedButton.styleFrom(
                  side: BorderSide(color: _lat != null ? Colors.green : purple.withOpacity(0.5)),
                  backgroundColor: _lat != null ? Colors.green.withOpacity(0.06) : Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 12),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                ),
              ),
            ),
            const SizedBox(height: 14),

            // Street
            TextField(
              controller: _streetCtrl,
              onChanged: (_) => setState(() {}),
              decoration: fieldDeco('Street / Flat / Building *', 'e.g. 42-B, Sector 15, Block C', Icons.signpost_outlined),
            ),
            const SizedBox(height: 12),

            // Landmark
            TextField(
              controller: _landmarkCtrl,
              onChanged: (_) => setState(() {}),
              decoration: fieldDeco('Nearby Location / Landmark', 'e.g. Near City Mall', Icons.place_outlined),
            ),
            const SizedBox(height: 12),

            // City + State
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _cityCtrl,
                    onChanged: (_) => setState(() {}),
                    decoration: fieldDeco('City *', 'e.g. Noida', Icons.location_city_outlined),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: TextField(
                    controller: _stateCtrl,
                    onChanged: (_) => setState(() {}),
                    decoration: fieldDeco('State', 'e.g. UP', Icons.map_outlined),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),

            // Pincode
            TextField(
              controller: _pincodeCtrl,
              onChanged: (_) => setState(() {}),
              keyboardType: TextInputType.number,
              maxLength: 6,
              decoration: fieldDeco('Pincode *', 'e.g. 201301', Icons.pin_drop_outlined),
            ),
            const SizedBox(height: 12),

            // Phone + Email
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _phoneCtrl,
                    onChanged: (_) => setState(() {}),
                    keyboardType: TextInputType.phone,
                    decoration: fieldDeco('Phone Number *', 'e.g. 9876543210', Icons.phone_outlined),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: TextField(
                    controller: _emailCtrl,
                    onChanged: (_) => setState(() {}),
                    keyboardType: TextInputType.emailAddress,
                    decoration: fieldDeco('Email', 'e.g. john@abc.com', Icons.email_outlined),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 4),

            // Required note
            const Text('* Required fields', style: TextStyle(fontSize: 11, color: Colors.grey)),
          ],
        ),
      ),
    ];
  }
}

