/// App-wide configuration for conditional feature availability.
///
/// Use `--dart-define=PLAYSTORE_MODE=true` when building the .aab for
/// Google Play Store (personal account) to hide restricted features
/// like the AI Symptom Checker and Wellness health-monitoring dashboard.
///
/// Normal dev builds default to `false` (all features enabled).
class AppConfig {
  /// When true, features restricted for personal Play Store accounts are hidden.
  ///
  /// Build with:
  ///   flutter build appbundle --dart-define=PLAYSTORE_MODE=true
  static const bool isPlayStoreMode =
      bool.fromEnvironment('PLAYSTORE_MODE', defaultValue: false);
}
