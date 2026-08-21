// Web-specific Razorpay checkout using dart:js
// This file is only imported on web platforms via conditional import.

import 'dart:js' as js;
import '../../../core/network/api_client.dart';

/// Opens Razorpay checkout on web using the JS SDK loaded in index.html.
/// [options] - Razorpay checkout options (key, amount, order_id, etc.)
/// [onSuccess] - Callback with (paymentId, orderId, signature)
/// [onFailure] - Callback with error reason
void openRazorpayWeb({
  required Map<String, dynamic> options,
  required Function(String paymentId, String orderId, String signature) onSuccess,
  required Function(String reason) onFailure,
}) {
  js.context.callMethod('openRazorpayCheckout', [
    js.JsObject.jsify(options),
    (paymentId, orderId, signature) {
      onSuccess(
        paymentId.toString(),
        orderId.toString(),
        signature.toString(),
      );
    },
    (reason) {
      onFailure(reason.toString());
    },
  ]);
}
