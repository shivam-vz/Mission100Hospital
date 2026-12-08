import 'package:dio/dio.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter/foundation.dart';
import 'dart:io';

class ApiClient {
  static final ApiClient _instance = ApiClient._internal();
  late final Dio dio;

  factory ApiClient() {
    return _instance;
  }

  ApiClient._internal() {
    dio = Dio(_getBaseOptions());
    _setupInterceptors();
  }

  BaseOptions _getBaseOptions() {
    const String liveApiUrl = 'https://ivory-mongoose-548300.hostingersite.com/api';

    // Use live HTTPS URL for release/profile builds, local HTTP only for debug
    String baseUrl;
    if (kReleaseMode) {
      baseUrl = liveApiUrl;
    } else {
      baseUrl = kIsWeb ? 'http://localhost:4000/api' : 'http://10.0.2.2:4000/api';
    }

    return BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 15),
      receiveTimeout: const Duration(seconds: 15),
      headers: {
        'Content-Type': 'application/json',
      },
    );
  }

  void _setupInterceptors() {
    dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final prefs = await SharedPreferences.getInstance();
        final token = prefs.getString('accessToken');
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        return handler.next(options);
      },
      onError: (DioException e, handler) async {
        if (e.response?.statusCode == 401) {
          // Don't try to refresh if the failing request IS the refresh endpoint
          final isRefreshRequest = e.requestOptions.path.contains('/auth/refresh-token');
          if (isRefreshRequest) {
            await clearTokens();
            return handler.next(e);
          }

          // Attempt token refresh
          final prefs = await SharedPreferences.getInstance();
          final refreshToken = prefs.getString('refreshToken');
          
          if (refreshToken != null && refreshToken.isNotEmpty) {
            try {
              final refreshDio = Dio(_getBaseOptions());
              final response = await refreshDio.post('/auth/refresh-token', data: {
                'refreshToken': refreshToken,
              });

              if (response.data['success'] == true) {
                final newAccessToken = response.data['data']['accessToken'];
                final newRefreshToken = response.data['data']['refreshToken'];
                await prefs.setString('accessToken', newAccessToken);
                if (newRefreshToken != null) {
                  await prefs.setString('refreshToken', newRefreshToken);
                }
                
                // Retry the original request
                final opts = e.requestOptions;
                opts.headers['Authorization'] = 'Bearer $newAccessToken';
                
                final retryResponse = await dio.fetch(opts);
                return handler.resolve(retryResponse);
              }
            } catch (refreshError) {
              // Refresh failed, clear tokens
              await clearTokens();
              return handler.next(e);
            }
          }
        }
        return handler.next(e);
      },
    ));
  }

  Future<void> clearTokens() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('accessToken');
    await prefs.remove('refreshToken');
  }
}

// Global instance for easy access
final api = ApiClient().dio;
