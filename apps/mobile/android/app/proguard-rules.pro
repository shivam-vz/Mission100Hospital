# ══════════════════════════════════════════════════
# Mission100 — ProGuard Rules
# ══════════════════════════════════════════════════

# ─── Razorpay SDK ───
# Keep all Razorpay classes from being stripped/obfuscated in release builds
-keepclassmembers class razorpay_flutter.** { *; }
-keep class com.razorpay.** { *; }
-keepclassmembers class com.razorpay.** { *; }
-dontwarn com.razorpay.**

# Keep Proguard annotations
-keep class proguard.annotation.Keep { *; }
-keep class proguard.annotation.KeepClassMembers { *; }

# ─── Flutter ───
-keep class io.flutter.** { *; }
-keep class io.flutter.plugins.** { *; }

# ─── Google Play Services (used by Razorpay & Firebase) ───
-keep class com.google.android.gms.** { *; }
-dontwarn com.google.android.gms.**
