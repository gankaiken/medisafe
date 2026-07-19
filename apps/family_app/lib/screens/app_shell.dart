import 'package:flutter/material.dart';

import '../demo/demo_scenario.dart';
import '../models/app_models.dart';
import '../services/api_service.dart';
import 'alert_detail_page.dart';
import 'alerts_inbox_page.dart';
import 'home_dashboard_page.dart';
import 'login_page.dart';
import 'patient_linking_page.dart';
import 'registration_page.dart';
import 'settings_page.dart';
import 'vitals_history_page.dart';

class AppShell extends StatefulWidget {
  const AppShell({super.key});

  @override
  State<AppShell> createState() => _AppShellState();
}

class _AppShellState extends State<AppShell> {
  final ApiService _api = ApiService();
  final DemoScenarioController _demoScenario = DemoScenarioController.instance;

  Session? _session;
  List<PatientSummary> _patients = const [];
  PatientSummary? _linkedPatient;
  PatientDetail? _patientDetail;
  List<VitalReading> _readings = const [];
  List<AlertItem> _alerts = const [];
  NotificationSettings? _notificationSettings;
  bool _loading = false;
  String? _error;
  int _currentIndex = 0;
  bool _showRegistration = false;

  Future<void> _login(String email, String password) async {
    await _runAsync(() async {
      await _api.login(email, password);
      _session = await _api.me();
      _patients = await _api.getPatients();
      _notificationSettings = await _api.getNotificationSettings();
      _linkedPatient = _resolveInitialPatient();
      if (_linkedPatient != null) {
        await _loadPatientData(_linkedPatient!.id);
      }
    });
  }

  Future<void> _register(String name, String email, String password) async {
    await _runAsync(() async {
      await _api.register(name, email, password);
      _session = await _api.me();
      _patients = await _api.getPatients();
      _notificationSettings = await _api.getNotificationSettings();
      _linkedPatient = null;
    });
  }

  PatientSummary? _resolveInitialPatient() {
    if (_session == null || _patients.isEmpty) {
      return null;
    }

    for (final patientId in _session!.linkedPatientIds) {
      final match = _patients.where((item) => item.id == patientId);
      if (match.isNotEmpty) {
        return match.first;
      }
    }
    return _patients.first;
  }

  Future<void> _linkPatientById(String patientId, {String? relationship}) async {
    await _runAsync(() async {
      _session = await _api.linkPatient(patientId, relationship: relationship);
      _patients = await _api.getPatients();
      _linkedPatient = _resolveInitialPatient() ?? _patients.where((item) => item.id == patientId).first;
      await _loadPatientData(_linkedPatient!.id);
      _currentIndex = 0;
    });
  }

  Future<void> _loadPatientData(String patientId) async {
    final detail = await _api.getPatientDetail(patientId);
    final readings = await _api.getReadings(patientId);
    final alerts = await _api.getAlerts(patientId);
    _patientDetail = detail;
    _readings = readings;
    _alerts = alerts;
  }

  Future<void> _refreshCurrent() async {
    if (_linkedPatient == null) {
      return;
    }
    await _runAsync(() => _loadPatientData(_linkedPatient!.id));
  }

  Future<void> _runAsync(Future<void> Function() action) async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      await action();
    } catch (caught) {
      setState(() {
        _error = caught.toString();
      });
    } finally {
      if (mounted) {
        setState(() {
          _loading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_session == null) {
      return _showRegistration
          ? RegistrationPage(
              loading: _loading,
              error: _error,
              onRegister: _register,
              onSwitchToLogin: () => setState(() => _showRegistration = false),
            )
          : LoginPage(
              loading: _loading,
              error: _error,
              onLogin: _login,
              onSwitchToRegister: () => setState(() => _showRegistration = true),
            );
    }

    if (_linkedPatient == null) {
      return PatientLinkingPage(
        loading: _loading,
        error: _error,
        patients: _patients,
        session: _session!,
        onRefresh: () => _runAsync(() async {
          _session = await _api.me();
          _patients = await _api.getPatients();
        }),
        onLinkPatient: _linkPatientById,
      );
    }

    final demoState = _demoScenario.state;
    final demoPatientDetail = _demoScenario.applyPatientDetail(_patientDetail);
    final demoReadings = _demoScenario.applyReadings(_readings, _linkedPatient?.id ?? '');
    final demoAlerts = _demoScenario.applyAlerts(_alerts, _linkedPatient?.id);

    final pages = [
      HomeDashboardPage(
        loading: _loading,
        error: _error,
        patient: _linkedPatient,
        detail: demoPatientDetail,
        alerts: demoAlerts,
        demoEmergencyActive: demoState.active,
        demoTriggeredAt: demoState.triggeredAt,
        onRefresh: _refreshCurrent,
        onOpenAlerts: () => setState(() => _currentIndex = 2),
      ),
      VitalsHistoryPage(
        loading: _loading,
        error: _error,
        readings: demoReadings,
        onRefresh: _refreshCurrent,
      ),
      AlertsInboxPage(
        loading: _loading,
        error: _error,
        alerts: demoAlerts,
        demoEmergencyActive: demoState.active,
        demoTriggeredAt: demoState.triggeredAt,
        onRefresh: _refreshCurrent,
        onOpenAlert: (alert) async {
          await Navigator.of(context).push(
            MaterialPageRoute<void>(
              builder: (_) => AlertDetailPage(alert: alert, demoEmergencyActive: demoState.active),
            ),
          );
        },
      ),
      SettingsPage(
        session: _session!,
        linkedPatient: _linkedPatient,
        notificationSettings: _notificationSettings,
        loading: _loading,
        error: _error,
        onRefresh: _refreshCurrent,
        onSaveNotificationSettings: (settings) async {
          await _runAsync(() async {
            _notificationSettings = await _api.updateNotificationSettings(settings);
          });
        },
        onRelink: () => setState(() {
          _linkedPatient = null;
          _patientDetail = null;
          _readings = const [];
          _alerts = const [];
        }),
      ),
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Text('MediSafe Family'),
        actions: [
          IconButton(
            onPressed: _refreshCurrent,
            icon: const Icon(Icons.refresh),
          ),
          PopupMenuButton<String>(
            onSelected: (value) {
              if (value == 'simulate') {
                setState(() {
                  _demoScenario.simulateEmergency();
                  _currentIndex = 2;
                });
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Demo emergency reading triggered. Family alert is now active.')),
                );
              } else if (value == 'reset') {
                setState(_demoScenario.reset);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Demo reset. Family app restored to the safe baseline view.')),
                );
              }
            },
            itemBuilder: (context) => const [
              PopupMenuItem(
                value: 'simulate',
                child: Text('Simulate Emergency Reading'),
              ),
              PopupMenuItem(
                value: 'reset',
                child: Text('Reset Demo'),
              ),
            ],
          ),
        ],
      ),
      body: pages[_currentIndex],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        onDestinationSelected: (value) => setState(() => _currentIndex = value),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.monitor_heart_outlined), label: 'Vitals'),
          NavigationDestination(icon: Icon(Icons.warning_amber_outlined), label: 'Alerts'),
          NavigationDestination(icon: Icon(Icons.settings_outlined), label: 'Settings'),
        ],
      ),
    );
  }
}
