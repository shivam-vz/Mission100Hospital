import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:dio/dio.dart';
import '../../../core/network/api_client.dart';
import '../providers/auth_provider.dart';

class SignupScreen extends ConsumerStatefulWidget {
  const SignupScreen({super.key});

  @override
  ConsumerState<SignupScreen> createState() => _SignupScreenState();
}

enum SignupStep { register, verifyEmail }

class _SignupScreenState extends ConsumerState<SignupScreen> {
  final _firstNameController = TextEditingController();
  final _lastNameController = TextEditingController();
  final _emailController = TextEditingController();
  final _phoneController = TextEditingController();
  final _passwordController = TextEditingController();
  final _otpController = TextEditingController();

  SignupStep _currentStep = SignupStep.register;
  bool _isLoading = false;
  bool _isVerifyLoading = false;
  bool _showPassword = false;
  String? _errorMessage;
  String? _verifyMessage;

  @override
  void initState() {
    super.initState();
    _otpController.addListener(() {
      if (_otpController.text.length == 6 && !_isVerifyLoading) {
        _handleVerifyEmail();
      }
    });
  }

  @override
  void dispose() {
    _firstNameController.dispose();
    _lastNameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _passwordController.dispose();
    _otpController.dispose();
    super.dispose();
  }

  Future<void> _handleSignup() async {
    setState(() => _errorMessage = null);
    if (_firstNameController.text.isEmpty ||
        _lastNameController.text.isEmpty ||
        _emailController.text.isEmpty ||
        _phoneController.text.isEmpty ||
        _passwordController.text.isEmpty) {
      setState(() => _errorMessage = 'Please fill in all fields');
      return;
    }

    setState(() => _isLoading = true);
    try {
      final response = await api.post('/auth/register', data: {
        'firstName': _firstNameController.text,
        'lastName': _lastNameController.text,
        'email': _emailController.text,
        'phone': _phoneController.text.replaceAll(' ', '').startsWith('+91')
            ? _phoneController.text.replaceAll(' ', '')
            : '+91${_phoneController.text.replaceAll(' ', '')}',
        'password': _passwordController.text,
        'role': 'PATIENT',
      });

      if (response.data['success'] == true) {
        final data = response.data['data'];
        final accessToken = data['accessToken'];
        final refreshToken = data['refreshToken'];
        
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString('accessToken', accessToken);
        await prefs.setString('refreshToken', refreshToken);

        ref.read(authProvider.notifier).setAuth(data['user'], accessToken);
        
        if (mounted) {
          setState(() {
            _currentStep = SignupStep.verifyEmail;
            _errorMessage = null;
          });
          _handleSendEmailOTP();
        }
      } else {
        setState(() => _errorMessage = response.data['error'] ?? 'Could not register');
      }
    } on DioException catch (e) {
      setState(() {
        _errorMessage = e.response?.data['error'] ?? 'Network error occurred. Please try again.';
      });
    } catch (e) {
      setState(() => _errorMessage = e.toString().replaceAll('Exception: ', ''));
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  Future<void> _handleSendEmailOTP() async {
    setState(() {
      _verifyMessage = null;
      _errorMessage = null;
      _isVerifyLoading = true;
    });
    try {
      final response = await api.post('/auth/send-email-otp', data: {
        'email': _emailController.text,
      });
      if (response.data['success'] == true) {
        setState(() => _verifyMessage = 'Verification code sent to your email.');
      } else {
        setState(() => _errorMessage = response.data['error'] ?? 'Could not send OTP');
      }
    } on DioException catch (e) {
      setState(() {
        _errorMessage = e.response?.data['error'] ?? 'Network error occurred. Please try again.';
      });
    } catch (e) {
      setState(() => _errorMessage = e.toString());
    } finally {
      if (mounted) setState(() => _isVerifyLoading = false);
    }
  }

  Future<void> _handleVerifyEmail() async {
    if (_otpController.text.length != 6) {
       setState(() => _errorMessage = 'Please enter a 6-digit code');
       return;
    }
    setState(() {
      _verifyMessage = null;
      _errorMessage = null;
      _isVerifyLoading = true;
    });
    try {
      final response = await api.post('/auth/verify-email', data: {
        'email': _emailController.text,
        'otp': _otpController.text,
      });
      if (response.data['success'] == true) {
        if (mounted) context.go('/dashboard');
      } else {
        setState(() => _errorMessage = response.data['error'] ?? 'Invalid OTP');
      }
    } on DioException catch (e) {
      setState(() {
        _errorMessage = e.response?.data['error'] ?? 'Network error occurred. Please try again.';
      });
    } catch (e) {
      setState(() => _errorMessage = e.toString());
    } finally {
      if (mounted) setState(() => _isVerifyLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF1E293B),
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20.0),
            child: Container(
              constraints: const BoxConstraints(maxWidth: 400),
              padding: const EdgeInsets.all(32.0),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(24),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.15),
                    offset: const Offset(0, 20),
                    blurRadius: 30,
                  ),
                ],
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Logo
                  Center(
                    child: Container(
                      width: 72,
                      height: 72,
                      margin: const EdgeInsets.only(bottom: 20),
                      decoration: BoxDecoration(
                        color: const Color(0xFFF0FDFA),
                        shape: BoxShape.circle,
                        boxShadow: [
                          BoxShadow(
                            color: const Color(0xFF0F766E).withOpacity(0.1),
                            offset: const Offset(0, 4),
                            blurRadius: 8,
                          ),
                        ],
                      ),
                      child: Center(
                        child: Image.asset(
                          'assets/logo.png',
                          width: 48,
                          height: 48,
                          errorBuilder: (context, error, stackTrace) => const Icon(Icons.health_and_safety, color: Colors.teal, size: 32),
                        ),
                      ),
                    ),
                  ),

                  // Header
                  const Text(
                    'Create Account',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 26, fontWeight: FontWeight.w900, color: Color(0xFF111827)),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Join Mission100Hospital today',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 14, color: Color(0xFF6B7280), fontWeight: FontWeight.w500),
                  ),
                  const SizedBox(height: 24),

                  if (_errorMessage != null)
                    Container(
                      margin: const EdgeInsets.only(bottom: 16),
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: const Color(0xFFFEE2E2),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        _errorMessage!,
                        style: const TextStyle(color: Color(0xFFDC2626), fontSize: 13, fontWeight: FontWeight.w600),
                        textAlign: TextAlign.center,
                      ),
                    ),

                  if (_verifyMessage != null)
                    Container(
                      margin: const EdgeInsets.only(bottom: 16),
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: const Color(0xFFD1FAE5),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        _verifyMessage!,
                        style: const TextStyle(color: Color(0xFF047857), fontSize: 13, fontWeight: FontWeight.w600),
                        textAlign: TextAlign.center,
                      ),
                    ),

                  if (_currentStep == SignupStep.verifyEmail) ...[
                    const Text('Verify your email', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: Color(0xFF111827))),
                    const SizedBox(height: 8),
                    Text('We need to verify ${_emailController.text}', style: const TextStyle(fontSize: 14, color: Color(0xFF6B7280))),
                    const SizedBox(height: 24),
                    
                    SizedBox(
                      height: 54,
                      child: ElevatedButton(
                        onPressed: _isVerifyLoading ? null : _handleSendEmailOTP,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFFF3F4F6),
                          foregroundColor: const Color(0xFF374151),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                          elevation: 0,
                        ),
                        child: _isVerifyLoading 
                            ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2))
                            : const Text('Send Verification Code', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                      ),
                    ),
                    const SizedBox(height: 16),
                    
                    const Text('Verification Code', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: Color(0xFF4B5563))),
                    const SizedBox(height: 6),
                    Container(
                      height: 52,
                      decoration: BoxDecoration(border: Border.all(color: const Color(0xFFE5E7EB), width: 1.5), borderRadius: BorderRadius.circular(12), color: const Color(0xFFF9FAFB)),
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      child: TextField(
                        controller: _otpController, 
                        keyboardType: TextInputType.number, 
                        maxLength: 6,
                        textAlign: TextAlign.center,
                        style: const TextStyle(fontSize: 20, letterSpacing: 8, fontWeight: FontWeight.bold),
                        decoration: const InputDecoration(border: InputBorder.none, counterText: '', hintText: '000000', hintStyle: TextStyle(color: Color(0xFF9CA3AF), letterSpacing: 8, fontSize: 20)),
                      ),
                    ),
                    const SizedBox(height: 24),

                    SizedBox(
                      height: 54,
                      child: ElevatedButton(
                        onPressed: _isVerifyLoading || _otpController.text.length != 6 ? null : _handleVerifyEmail,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF22C55E),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                          elevation: 4,
                          shadowColor: const Color(0xFF10B981).withOpacity(0.3),
                        ),
                        child: _isVerifyLoading 
                            ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                            : const Text('Verify Email', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w800)),
                      ),
                    ),

                  ] else ...[
                  // Name Row
                  Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('First Name', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: Color(0xFF4B5563))),
                            const SizedBox(height: 6),
                            Container(
                              height: 52,
                              decoration: BoxDecoration(border: Border.all(color: const Color(0xFFE5E7EB), width: 1.5), borderRadius: BorderRadius.circular(12), color: const Color(0xFFF9FAFB)),
                              padding: const EdgeInsets.symmetric(horizontal: 16),
                              child: TextField(controller: _firstNameController, decoration: const InputDecoration(border: InputBorder.none, hintText: 'John', hintStyle: TextStyle(color: Color(0xFF9CA3AF)))),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 16),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Last Name', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: Color(0xFF4B5563))),
                            const SizedBox(height: 6),
                            Container(
                              height: 52,
                              decoration: BoxDecoration(border: Border.all(color: const Color(0xFFE5E7EB), width: 1.5), borderRadius: BorderRadius.circular(12), color: const Color(0xFFF9FAFB)),
                              padding: const EdgeInsets.symmetric(horizontal: 16),
                              child: TextField(controller: _lastNameController, decoration: const InputDecoration(border: InputBorder.none, hintText: 'Doe', hintStyle: TextStyle(color: Color(0xFF9CA3AF)))),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),

                  // Email
                  const Text('Email Address', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: Color(0xFF4B5563))),
                  const SizedBox(height: 6),
                  Container(
                    height: 52,
                    decoration: BoxDecoration(border: Border.all(color: const Color(0xFFE5E7EB), width: 1.5), borderRadius: BorderRadius.circular(12), color: const Color(0xFFF9FAFB)),
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: TextField(controller: _emailController, keyboardType: TextInputType.emailAddress, decoration: const InputDecoration(border: InputBorder.none, hintText: 'you@example.com', hintStyle: TextStyle(color: Color(0xFF9CA3AF)))),
                  ),
                  const SizedBox(height: 16),

                  // Phone Number
                  const Text('Phone Number', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: Color(0xFF4B5563))),
                  const SizedBox(height: 6),
                  Container(
                    height: 52,
                    decoration: BoxDecoration(border: Border.all(color: const Color(0xFFE5E7EB), width: 1.5), borderRadius: BorderRadius.circular(12), color: const Color(0xFFF9FAFB)),
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: Row(
                      children: [
                        const Text('+91 ', style: TextStyle(color: Color(0xFF111827), fontSize: 16, fontWeight: FontWeight.w600)),
                        Expanded(
                          child: TextField(controller: _phoneController, keyboardType: TextInputType.phone, decoration: const InputDecoration(border: InputBorder.none, hintText: '98765 43210', hintStyle: TextStyle(color: Color(0xFF9CA3AF)))),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),

                  // Password
                  const Text('Password', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: Color(0xFF4B5563))),
                  const SizedBox(height: 6),
                  Container(
                    height: 52,
                    decoration: BoxDecoration(border: Border.all(color: const Color(0xFFE5E7EB), width: 1.5), borderRadius: BorderRadius.circular(12), color: const Color(0xFFF9FAFB)),
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: Row(
                      children: [
                        Expanded(
                          child: TextField(controller: _passwordController, obscureText: !_showPassword, decoration: const InputDecoration(border: InputBorder.none, hintText: 'Create a password', hintStyle: TextStyle(color: Color(0xFF9CA3AF)))),
                        ),
                        IconButton(icon: Text(_showPassword ? '👁️' : '👁️‍🗨️', style: const TextStyle(fontSize: 16)), onPressed: () => setState(() => _showPassword = !_showPassword)),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),

                  // Create Account Button
                  SizedBox(
                    height: 54,
                    child: ElevatedButton(
                      onPressed: _isLoading ? null : _handleSignup,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF22C55E),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                        elevation: 4,
                        shadowColor: const Color(0xFF10B981).withOpacity(0.3),
                      ),
                      child: Text(_isLoading ? 'Creating Account...' : 'Create Account', style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w800)),
                    ),
                  ),
                  const SizedBox(height: 24),

                  // Footer
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Text("Already have an account? ", style: TextStyle(color: Color(0xFF6B7280), fontSize: 14, fontWeight: FontWeight.w500)),
                      TextButton(
                        onPressed: () => context.go('/login'),
                        child: const Text('Sign In', style: TextStyle(color: Color(0xFF10B981), fontSize: 14, fontWeight: FontWeight.w800)),
                      ),
                    ],
                  ),
                  ],
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
