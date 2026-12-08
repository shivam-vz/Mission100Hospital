import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import '../../../core/network/api_client.dart';
import '../../auth/providers/auth_provider.dart';

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});

  @override
  ConsumerState<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends ConsumerState<ProfileScreen> {
  bool _isEditing = false;
  bool _isSaving = false;
  bool _isLoading = true;
  bool _isUploadingAvatar = false;
  Uint8List? _localAvatarBytes; // instantly show picked image

  final _firstNameController = TextEditingController();
  final _lastNameController = TextEditingController();
  final _phoneController = TextEditingController();
  DateTime? _selectedDob;
  String? _selectedBloodGroup;
  String? _selectedGender;
  final _heightController = TextEditingController();
  final _weightController = TextEditingController();
  final _addressController = TextEditingController();
  final _cityController = TextEditingController();
  final _stateController = TextEditingController();
  final _pincodeController = TextEditingController();
  final _emergencyContactController = TextEditingController();
  final _emergencyPhoneController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    try {
      final res = await api.get('/users/profile');
      if (res.data['success'] == true) {
        final userData = res.data['data'];
        final profile = userData['profile'] ?? {};
        
        setState(() {
          _firstNameController.text = profile['firstName'] ?? '';
          _lastNameController.text = profile['lastName'] ?? '';
          _phoneController.text = userData['phone'] ?? '';
          
          if (profile['dateOfBirth'] != null) {
            _selectedDob = DateTime.tryParse(profile['dateOfBirth'].toString());
          }

          final bg = profile['bloodGroup'];
          if (['A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE'].contains(bg)) {
            _selectedBloodGroup = bg;
          }
          final g = profile['gender'];
          if (['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'].contains(g)) {
            _selectedGender = g;
          }
          _heightController.text = profile['height']?.toString() ?? '';
          _weightController.text = profile['weight']?.toString() ?? '';
          _addressController.text = profile['address'] ?? '';
          _cityController.text = profile['city'] ?? '';
          _stateController.text = profile['state'] ?? '';
          _pincodeController.text = profile['pincode'] ?? '';
          _emergencyContactController.text = profile['emergencyContact'] ?? '';
          _emergencyPhoneController.text = profile['emergencyPhone'] ?? '';
          _isLoading = false;
        });

        // Update auth state with latest user data
        final token = ref.read(authProvider).accessToken;
        if (token != null) {
          ref.read(authProvider.notifier).setAuth(userData, token);
        }
      }
    } catch (e) {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _handleLogout() async {
    try {
      await api.post('/auth/logout');
    } catch (_) {}
    
    await ApiClient().clearTokens();
    ref.read(authProvider.notifier).logout();
    
    if (mounted) {
      context.go('/');
    }
  }

  Future<void> _handleSave() async {
    setState(() => _isSaving = true);
    try {
      final payload = {
        'firstName': _firstNameController.text,
        'lastName': _lastNameController.text,
        if (_phoneController.text.isNotEmpty) 'phone': _phoneController.text,
        if (_selectedDob != null) 'dateOfBirth': _selectedDob!.toIso8601String(),
        if (_selectedGender != null) 'gender': _selectedGender,
        if (_selectedBloodGroup != null) 'bloodGroup': _selectedBloodGroup,
        if (_heightController.text.isNotEmpty) 'height': num.tryParse(_heightController.text),
        if (_weightController.text.isNotEmpty) 'weight': num.tryParse(_weightController.text),
        if (_addressController.text.isNotEmpty) 'address': _addressController.text,
        if (_cityController.text.isNotEmpty) 'city': _cityController.text,
        if (_stateController.text.isNotEmpty) 'state': _stateController.text,
        if (_pincodeController.text.isNotEmpty) 'pincode': _pincodeController.text,
        if (_emergencyContactController.text.isNotEmpty) 'emergencyContact': _emergencyContactController.text,
        if (_emergencyPhoneController.text.isNotEmpty) 'emergencyPhone': _emergencyPhoneController.text,
      };

      await api.put('/users/profile', data: payload);
      
      final meRes = await api.get('/auth/me');
      if (meRes.data['success'] == true) {
        final token = ref.read(authProvider).accessToken;
        if (token != null) {
          ref.read(authProvider.notifier).setAuth(meRes.data['data'], token);
        }
      }

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Profile updated successfully!')));
        setState(() => _isEditing = false);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Failed to update profile')));
      }
    } finally {
      if (mounted) setState(() => _isSaving = false);
    }
  }

  Future<void> _pickAndUploadAvatar() async {
    final picker = ImagePicker();
    final pickedFile = await picker.pickImage(
      source: ImageSource.gallery,
      maxWidth: 512,
      maxHeight: 512,
      imageQuality: 70,
    );

    if (pickedFile == null) return;

    final bytes = await pickedFile.readAsBytes();
    // Show locally immediately
    setState(() {
      _localAvatarBytes = bytes;
      _isUploadingAvatar = true;
    });

    try {
      final base64String = base64Encode(bytes);
      // Construct Data URL. Assuming jpeg since it's the default format, or checking mimeType.
      final mimeType = pickedFile.mimeType ?? 'image/jpeg';
      final dataUrl = 'data:$mimeType;base64,$base64String';

      final res = await api.put('/users/avatar', data: {'avatarUrl': dataUrl});

      if (res.data['success'] == true) {
        final profileData = res.data['data'];
        final user = ref.read(authProvider).user ?? {};
        // The backend updateAvatar returns the user profile object or the updated user doc.
        // We will just do a fresh fetch to ensure consistency.
        final meRes = await api.get('/auth/me');
        if (meRes.data['success'] == true) {
           ref.read(authProvider.notifier).updateUser(meRes.data['data']);
        }
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Profile photo updated!')));
        }
      }
    } catch (e) {
      debugPrint('Error uploading avatar: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Failed to update photo')));
      }
    } finally {
      if (mounted) setState(() => _isUploadingAvatar = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = ref.watch(authProvider).user;
    final profile = user?['profile'] ?? {};
    final firstName = profile['firstName'] ?? '';
    final lastName = profile['lastName'] ?? '';
    final displayName = firstName.isNotEmpty ? '$firstName $lastName'.trim().toUpperCase() : 'GUEST USER';
    final avatarUrl = user?['profile']?['avatarUrl'] as String?;

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      body: CustomScrollView(
        slivers: [
          SliverAppBar(
            expandedHeight: 280,
            pinned: true,
            backgroundColor: Colors.transparent,
            elevation: 0,
            flexibleSpace: FlexibleSpaceBar(
              background: Stack(
                fit: StackFit.expand,
                children: [
                  Container(
                    decoration: const BoxDecoration(
                      gradient: LinearGradient(
                        colors: [Color(0xFF4F46E5), Color(0xFF06B6D4)],
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                      ),
                    ),
                  ),
                  Positioned(
                    top: 100,
                    left: 0,
                    right: 0,
                    child: Column(
                      children: [
                        GestureDetector(
                          onTap: _isUploadingAvatar ? null : _pickAndUploadAvatar,
                          child: Stack(
                            alignment: Alignment.bottomRight,
                            children: [
                              Container(
                                width: 100,
                                height: 100,
                                padding: const EdgeInsets.all(4),
                                decoration: BoxDecoration(
                                  color: Colors.white.withOpacity(0.2),
                                  shape: BoxShape.circle,
                                  boxShadow: const [BoxShadow(color: Color(0x33000000), blurRadius: 20, offset: Offset(0, 10))],
                                ),
                                child: Container(
                                  decoration: BoxDecoration(
                                    color: Colors.white,
                                    shape: BoxShape.circle,
                                    image: _localAvatarBytes != null
                                        ? DecorationImage(image: MemoryImage(_localAvatarBytes!), fit: BoxFit.cover)
                                        : avatarUrl != null && avatarUrl.isNotEmpty
                                            ? DecorationImage(
                                                image: avatarUrl.startsWith('data:image')
                                                    ? MemoryImage(base64Decode(avatarUrl.split(',').last)) as ImageProvider
                                                    : NetworkImage(avatarUrl),
                                                fit: BoxFit.cover,
                                              )
                                            : null,
                                  ),
                                  child: _isUploadingAvatar
                                      ? const Padding(
                                          padding: EdgeInsets.all(32.0),
                                          child: CircularProgressIndicator(color: Color(0xFF4F46E5), strokeWidth: 3),
                                        )
                                      : (_localAvatarBytes == null && (avatarUrl == null || avatarUrl.isEmpty))
                                          ? const Icon(Icons.person, color: Color(0xFF4F46E5), size: 50)
                                          : null,
                                ),
                              ),
                              if (!_isUploadingAvatar)
                                Container(
                                  padding: const EdgeInsets.all(6),
                                  decoration: BoxDecoration(
                                    color: const Color(0xFF10B981),
                                    shape: BoxShape.circle,
                                    border: Border.all(color: Colors.white, width: 2),
                                  ),
                                  child: const Icon(Icons.camera_alt, color: Colors.white, size: 16),
                                ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 12),
                        _isLoading
                            ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                            : Column(
                                children: [
                                  Text(
                                    displayName,
                                    style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: Colors.white, letterSpacing: 0.5),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    user?['email'] ?? '',
                                    style: TextStyle(fontSize: 14, color: Colors.white.withOpacity(0.9)),
                                  ),
                                ],
                              ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            leading: IconButton(
              icon: const Icon(Icons.arrow_back, color: Colors.white),
              onPressed: () => context.pop(),
            ),
            actions: [
              IconButton(
                icon: Icon(_isEditing ? Icons.close : Icons.edit, color: Colors.white),
                onPressed: () {
                  if (_isEditing) {
                    setState(() => _isEditing = false);
                  } else {
                    setState(() => _isEditing = true);
                  }
                },
              ),
            ],
          ),
          SliverToBoxAdapter(
            child: AnimatedSwitcher(
              duration: const Duration(milliseconds: 300),
              child: _isEditing ? _buildEditForm() : _buildProfileDashboard(context),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildProfileDashboard(BuildContext context) {
    final user = ref.watch(authProvider).user ?? {};
    final profile = user['profile'] ?? {};
    
    // Format DOB
    String dobString = 'Not set';
    if (profile['dateOfBirth'] != null) {
      final d = DateTime.tryParse(profile['dateOfBirth'].toString());
      if (d != null) {
        dobString = '${d.day}/${d.month}/${d.year}';
      }
    }

    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Personal Information', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Color(0xFF1E293B))),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(20),
              boxShadow: const [BoxShadow(color: Color(0x05000000), blurRadius: 10, offset: Offset(0, 4))],
              border: Border.all(color: const Color(0xFFF1F5F9)),
            ),
            child: Column(
              children: [
                _buildInfoRow(Icons.phone_outlined, 'Phone Number', user['phone'] ?? 'Not set'),
                const Padding(padding: EdgeInsets.symmetric(vertical: 12), child: Divider(height: 1, color: Color(0xFFF1F5F9))),
                _buildInfoRow(Icons.cake_outlined, 'Date of Birth', dobString),
                const Padding(padding: EdgeInsets.symmetric(vertical: 12), child: Divider(height: 1, color: Color(0xFFF1F5F9))),
                _buildInfoRow(Icons.transgender_outlined, 'Gender', profile['gender']?.toString().replaceAll('_', ' ') ?? 'Not set'),
                const Padding(padding: EdgeInsets.symmetric(vertical: 12), child: Divider(height: 1, color: Color(0xFFF1F5F9))),
                _buildInfoRow(Icons.water_drop_outlined, 'Blood Group', profile['bloodGroup']?.toString().replaceAll('_', ' ') ?? 'Not set'),
                const Padding(padding: EdgeInsets.symmetric(vertical: 12), child: Divider(height: 1, color: Color(0xFFF1F5F9))),
                _buildInfoRow(Icons.home_outlined, 'Address', profile['address'] ?? 'Not set'),
                if (profile['city'] != null || profile['state'] != null) ...[
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      const SizedBox(width: 32),
                      Expanded(
                        child: Text(
                          '${profile['city'] ?? ''}, ${profile['state'] ?? ''} ${profile['pincode'] ?? ''}'.trim().replaceAll(RegExp(r'^,\s*'), ''),
                          style: const TextStyle(fontSize: 14, color: Color(0xFF1E293B), fontWeight: FontWeight.w500),
                        ),
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 32),

          const Text('Premium Services', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Color(0xFF1E293B))),
          const SizedBox(height: 16),
          _buildCard('📋', 'Medical History', 'View your past reports', onTap: () => context.push('/records')),
          const SizedBox(height: 12),
          _buildCard('💊', 'Prescriptions', 'Active and past medications', onTap: () => context.push('/prescription')),
          const SizedBox(height: 12),
          _buildCard('❤️', 'Wellness Insights', 'Personalized health tracking', onTap: () => context.go('/health_feed')),
          const SizedBox(height: 12),
          _buildCard('🩺', 'Health Checkups', 'View your booked checkups', onTap: () => context.push('/checkups')),
          const SizedBox(height: 32),

          const Text('Account & More', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Color(0xFF1E293B))),
          const SizedBox(height: 16),
          Container(
            decoration: BoxDecoration(
              color: Colors.white, 
              borderRadius: BorderRadius.circular(20),
              boxShadow: const [BoxShadow(color: Color(0x0A000000), blurRadius: 10, offset: Offset(0, 4))],
            ),
            clipBehavior: Clip.antiAlias,
            child: Material(
              color: Colors.transparent,
              child: Column(
                children: [
                  _buildListTile(Icons.headset_mic_rounded, 'Help & Support', const Color(0xFF4F46E5), () => context.push('/support')),
                  const Divider(height: 1, indent: 64, color: Color(0xFFF1F5F9)),
                  _buildListTile(Icons.description_rounded, 'Terms & Conditions', const Color(0xFF0EA5E9), () => context.push('/terms')),
                  const Divider(height: 1, indent: 64, color: Color(0xFFF1F5F9)),
                  _buildListTile(Icons.logout_rounded, 'Logout', const Color(0xFFEF4444), _handleLogout, isDestructive: true),
                ],
              ),
            ),
          ),
          const SizedBox(height: 40),
        ],
      ),
    );
  }

  Widget _buildEditForm() {
    return Padding(
      padding: const EdgeInsets.all(20),
      child: Container(
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(24),
          boxShadow: const [BoxShadow(color: Color(0x0F000000), blurRadius: 20, offset: Offset(0, 10))],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Edit Personal Info', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18, color: Color(0xFF1E293B))),
            const SizedBox(height: 24),
            _buildTextField(_firstNameController, 'First Name', Icons.person_outline),
            const SizedBox(height: 16),
            _buildTextField(_lastNameController, 'Last Name', Icons.person_outline),
            const SizedBox(height: 16),
            _buildTextField(_phoneController, 'Phone Number', Icons.phone_outlined, isPhone: true),
            const SizedBox(height: 16),
            InkWell(
              onTap: () async {
                final date = await showDatePicker(
                  context: context,
                  initialDate: _selectedDob ?? DateTime.now().subtract(const Duration(days: 365 * 20)),
                  firstDate: DateTime(1900),
                  lastDate: DateTime.now(),
                  builder: (context, child) => Theme(
                    data: Theme.of(context).copyWith(
                      colorScheme: const ColorScheme.light(primary: Color(0xFF4F46E5)),
                    ),
                    child: child!,
                  ),
                );
                if (date != null) {
                  setState(() => _selectedDob = date);
                }
              },
              borderRadius: BorderRadius.circular(12),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
                decoration: BoxDecoration(
                  color: const Color(0xFFF8FAFC),
                  border: Border.all(color: Colors.grey.shade300),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.cake_outlined, color: Color(0xFF9CA3AF)),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        _selectedDob != null ? '${_selectedDob!.day}/${_selectedDob!.month}/${_selectedDob!.year}' : 'Date of Birth',
                        style: TextStyle(
                          fontSize: 16,
                          color: _selectedDob != null ? const Color(0xFF1E293B) : const Color(0xFF9CA3AF),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            DropdownButtonFormField<String>(
              value: _selectedGender,
              decoration: InputDecoration(
                labelText: 'Gender',
                prefixIcon: const Icon(Icons.transgender_outlined, color: Color(0xFF9CA3AF)),
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide(color: Colors.grey.shade300)),
                enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide(color: Colors.grey.shade300)),
                filled: true,
                fillColor: const Color(0xFFF8FAFC),
              ),
              items: const [
                DropdownMenuItem(value: 'MALE', child: Text('Male')),
                DropdownMenuItem(value: 'FEMALE', child: Text('Female')),
                DropdownMenuItem(value: 'OTHER', child: Text('Other')),
                DropdownMenuItem(value: 'PREFER_NOT_TO_SAY', child: Text('Prefer not to say')),
              ],
              onChanged: (val) => setState(() => _selectedGender = val),
            ),
            const SizedBox(height: 16),
            DropdownButtonFormField<String>(
              value: _selectedBloodGroup,
              decoration: InputDecoration(
                labelText: 'Blood Group',
                prefixIcon: const Icon(Icons.water_drop_outlined, color: Color(0xFFEF4444)),
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide(color: Colors.grey.shade300)),
                enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide(color: Colors.grey.shade300)),
                filled: true,
                fillColor: const Color(0xFFF8FAFC),
              ),
              items: const [
                DropdownMenuItem(value: 'A_POSITIVE', child: Text('A+')),
                DropdownMenuItem(value: 'A_NEGATIVE', child: Text('A-')),
                DropdownMenuItem(value: 'B_POSITIVE', child: Text('B+')),
                DropdownMenuItem(value: 'B_NEGATIVE', child: Text('B-')),
                DropdownMenuItem(value: 'AB_POSITIVE', child: Text('AB+')),
                DropdownMenuItem(value: 'AB_NEGATIVE', child: Text('AB-')),
                DropdownMenuItem(value: 'O_POSITIVE', child: Text('O+')),
                DropdownMenuItem(value: 'O_NEGATIVE', child: Text('O-')),
              ],
              onChanged: (val) => setState(() => _selectedBloodGroup = val),
            ),
            const SizedBox(height: 16),
            _buildTextField(_heightController, 'Height (cm)', Icons.height),
            const SizedBox(height: 16),
            _buildTextField(_weightController, 'Weight (kg)', Icons.monitor_weight_outlined),
            const SizedBox(height: 16),
            _buildTextField(_addressController, 'Address', Icons.home_outlined),
            const SizedBox(height: 16),
            _buildTextField(_cityController, 'City', Icons.location_city_outlined),
            const SizedBox(height: 16),
            _buildTextField(_stateController, 'State', Icons.map_outlined),
            const SizedBox(height: 16),
            _buildTextField(_pincodeController, 'Pincode', Icons.pin_drop_outlined),
            const SizedBox(height: 16),
            _buildTextField(_emergencyContactController, 'Emergency Contact Name', Icons.contact_emergency_outlined),
            const SizedBox(height: 16),
            _buildTextField(_emergencyPhoneController, 'Emergency Phone', Icons.phone_android_outlined),
            const SizedBox(height: 32),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: _isSaving ? null : _handleSave,
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF4F46E5),
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                  elevation: 4,
                  shadowColor: const Color(0x664F46E5),
                ),
                child: _isSaving
                    ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                    : const Text('Save Changes', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTextField(TextEditingController controller, String label, IconData icon, {bool isPhone = false}) {
    return TextField(
      controller: controller,
      keyboardType: isPhone ? TextInputType.phone : TextInputType.text,
      decoration: InputDecoration(
        labelText: label,
        prefixIcon: Icon(icon, color: const Color(0xFF9CA3AF)),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide(color: Colors.grey.shade300)),
        enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide(color: Colors.grey.shade300)),
        focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFF4F46E5), width: 2)),
        filled: true,
        fillColor: const Color(0xFFF8FAFC),
      ),
    );
  }

  Widget _buildInfoRow(IconData icon, String label, String value) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 20, color: const Color(0xFF94A3B8)),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label, style: const TextStyle(fontSize: 12, color: Color(0xFF94A3B8), fontWeight: FontWeight.w500)),
              const SizedBox(height: 2),
              Text(value, style: const TextStyle(fontSize: 14, color: Color(0xFF1E293B), fontWeight: FontWeight.w600)),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildCard(String emoji, String title, String subtitle, {required VoidCallback onTap}) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(20),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: const Color(0xFFF1F5F9)),
          boxShadow: const [BoxShadow(color: Color(0x05000000), blurRadius: 10, offset: Offset(0, 2))],
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(color: const Color(0xFFF8FAFC), borderRadius: BorderRadius.circular(16)),
              child: Text(emoji, style: const TextStyle(fontSize: 20)),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFF1E293B))),
                  const SizedBox(height: 2),
                  Text(subtitle, style: const TextStyle(fontSize: 13, color: Color(0xFF94A3B8))),
                ],
              ),
            ),
            const Icon(Icons.chevron_right_rounded, color: Color(0xFFCBD5E1)),
          ],
        ),
      ),
    );
  }

  Widget _buildListTile(IconData icon, String title, Color iconColor, VoidCallback onTap, {bool isDestructive = false}) {
    return Material(
      color: Colors.transparent,
      child: ListTile(
        onTap: onTap,
        contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 4),
        leading: Container(
          padding: const EdgeInsets.all(10),
          decoration: BoxDecoration(color: iconColor.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(12)),
          child: Icon(icon, color: iconColor, size: 20),
        ),
        title: Text(title, style: TextStyle(fontWeight: FontWeight.w600, color: isDestructive ? const Color(0xFFEF4444) : const Color(0xFF334155))),
        trailing: const Icon(Icons.chevron_right_rounded, color: Color(0xFFCBD5E1)),
      ),
    );
  }
}
