import 'package:flutter_riverpod/flutter_riverpod.dart';

class AuthState {
  final Map<String, dynamic>? user;
  final String? accessToken;
  final bool isAuthenticated;

  AuthState({
    this.user,
    this.accessToken,
    this.isAuthenticated = false,
  });

  AuthState copyWith({
    Map<String, dynamic>? user,
    String? accessToken,
    bool? isAuthenticated,
  }) {
    return AuthState(
      user: user ?? this.user,
      accessToken: accessToken ?? this.accessToken,
      isAuthenticated: isAuthenticated ?? this.isAuthenticated,
    );
  }
}

class AuthNotifier extends Notifier<AuthState> {
  @override
  AuthState build() {
    return AuthState();
  }

  void setAuth(Map<String, dynamic> user, String accessToken) {
    state = state.copyWith(
      user: user,
      accessToken: accessToken,
      isAuthenticated: true,
    );
  }

  void updateUser(Map<String, dynamic> user) {
    state = state.copyWith(user: user);
  }

  void logout() {
    state = AuthState();
  }
}

final authProvider = NotifierProvider<AuthNotifier, AuthState>(() {
  return AuthNotifier();
});
