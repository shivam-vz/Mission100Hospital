// Stub for razorpay_web.dart on native platforms (Android/iOS)
// This file is imported instead of razorpay_web.dart on non-web platforms.

void openRazorpayWeb({
  required Map<String, dynamic> options,
  required Function(String paymentId, String orderId, String signature) onSuccess,
  required Function(String reason) onFailure,
}) {
  // No-op on native platforms — native Razorpay SDK is used instead.
  throw UnsupportedError('openRazorpayWeb is not supported on native platforms');
}
