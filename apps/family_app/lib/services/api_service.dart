import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;

import '../models/app_models.dart';

class ApiService {
  ApiService({http.Client? client}) : _client = client ?? http.Client();

  final http.Client _client;
  String? _accessToken;

  // Demo configuration:
  // Set this to your laptop's Wi-Fi IPv4 address when testing on a real phone.
  // Example: 'http://192.168.1.100:4000'
  // Leave empty to use sensible defaults for web, Windows desktop, and Android emulator.
  static const String demoLanIp = 'http://192.168.68.111:4000';

  late final String _baseUrl = _resolveBaseUrl();

  Future<Session> login(String email, String password) async {
    try {
      final json = await _requestJson(
        '/auth/login',
        body: {
          'email': email,
          'password': password,
        },
      );
      _accessToken = json['accessToken'] as String?;
      return Session.fromJson(json['user'] as Map<String, dynamic>);
    } catch (e) {
      if (e.toString().contains('Failed to fetch') ||
          e.toString().contains('ClientException') ||
          e.toString().contains('Connection refused')) {
        throw Exception(
          'Could not connect to the MediSafe backend.\n\n'
          'If you are testing on a real phone, set demoLanIp in api_service.dart to your laptop IPv4 address.',
        );
      }
      rethrow;
    }
  }

  Future<Session> register(String name, String email, String password) async {
    final json = await _requestJson(
      '/auth/register',
      body: {
        'name': name,
        'email': email,
        'password': password,
        'role': 'FAMILY',
        'linkedPatientIds': <String>[],
      },
    );
    _accessToken = json['accessToken'] as String?;
    return Session.fromJson(json['user'] as Map<String, dynamic>);
  }

  Future<Session> me() async {
    final json = await _requestMap('/auth/me');
    return Session.fromJson(json);
  }

  Future<List<PatientSummary>> getPatients() async {
    final json = await _requestList('/patients');
    return json
        .map((item) => PatientSummary.fromJson(item as Map<String, dynamic>))
        .toList();
  }

  Future<PatientDetail> getPatientDetail(String patientId) async {
    final json = await _requestMap('/patients/$patientId');
    return PatientDetail.fromJson(json);
  }

  Future<List<VitalReading>> getReadings(String patientId) async {
    final json = await _requestList('/patients/$patientId/readings');
    return json
        .map((item) => VitalReading.fromJson(item as Map<String, dynamic>))
        .toList();
  }

  Future<List<AlertItem>> getAlerts(String patientId) async {
    final json = await _requestList('/patients/$patientId/alerts');
    return json
        .map((item) => AlertItem.fromJson(item as Map<String, dynamic>))
        .toList();
  }

  Future<Session> linkPatient(String patientId, {String? relationship}) async {
    final json = await _requestJson(
      '/family/patient-links',
      body: {
        'patientId': patientId,
        if (relationship != null && relationship.isNotEmpty)
          'relationship': relationship,
      },
    );
    return Session.fromJson(json);
  }

  Future<NotificationSettings> getNotificationSettings() async {
    final json = await _requestMap('/settings/notifications');
    return NotificationSettings.fromJson(json);
  }

  Future<NotificationSettings> updateNotificationSettings(
      NotificationSettings settings) async {
    final json = await _requestJson(
      '/settings/notifications',
      method: 'PUT',
      body: settings.toJson(),
    );
    return NotificationSettings.fromJson(json);
  }

  Future<Map<String, dynamic>> _requestJson(
    String path, {
    String method = 'POST',
    Map<String, dynamic>? body,
  }) async {
    final request = http.Request(method, Uri.parse('$_baseUrl$path'));
    request.headers.addAll(_headers());
    if (body != null) {
      request.body = jsonEncode(body);
    }
    final streamedResponse = await _client.send(request);
    final response = await http.Response.fromStream(streamedResponse);
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw Exception(response.body);
    }
    return jsonDecode(response.body) as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> _requestMap(String path) async {
    final response =
        await _client.get(Uri.parse('$_baseUrl$path'), headers: _headers());
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw Exception(response.body);
    }
    return jsonDecode(response.body) as Map<String, dynamic>;
  }

  Future<List<dynamic>> _requestList(String path) async {
    final response =
        await _client.get(Uri.parse('$_baseUrl$path'), headers: _headers());
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw Exception(response.body);
    }
    return jsonDecode(response.body) as List<dynamic>;
  }

  Map<String, String> _headers() {
    return {
      'Content-Type': 'application/json',
      if (_accessToken != null) 'Authorization': 'Bearer $_accessToken',
    };
  }

  String _resolveBaseUrl() {
    if (kIsWeb) {
      return 'http://127.0.0.1:4000';
    }

    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        return demoLanIp.isNotEmpty ? demoLanIp : 'http://10.0.2.2:4000';
      case TargetPlatform.windows:
        return 'http://127.0.0.1:4000';
      default:
        return 'http://127.0.0.1:4000';
    }
  }
}
