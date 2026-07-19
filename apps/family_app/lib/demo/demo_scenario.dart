import '../models/app_models.dart';

class DemoScenarioState {
  const DemoScenarioState({
    required this.active,
    required this.triggeredAt,
  });

  final bool active;
  final DateTime? triggeredAt;
}

class DemoScenarioController {
  DemoScenarioController._();

  static final DemoScenarioController instance = DemoScenarioController._();

  DemoScenarioState _state = const DemoScenarioState(active: false, triggeredAt: null);

  DemoScenarioState get state => _state;

  void simulateEmergency() {
    _state = DemoScenarioState(active: true, triggeredAt: DateTime.now());
  }

  void reset() {
    _state = const DemoScenarioState(active: false, triggeredAt: null);
  }

  PatientDetail? applyPatientDetail(PatientDetail? detail) {
    if (!_state.active || detail == null || detail.id != 'PT-00100') {
      return detail;
    }

    return PatientDetail(
      id: detail.id,
      fullName: detail.fullName.contains('(Demo Case)')
          ? detail.fullName
          : '${detail.fullName} (Demo Case)',
      city: detail.city,
      age: detail.age,
      gender: detail.gender,
      latestReading: LatestReadingSnapshot(
        timestamp: (_state.triggeredAt ?? DateTime.now()).toIso8601String(),
        bpSystolic: 168,
        bpDiastolic: 104,
        spo2: 89,
        heartRate: 124,
        temperature: 38.2,
        fallDetected: false,
        signalQuality: 'GOOD',
        firmwareVersion: detail.device?.firmwareVersion ?? detail.latestReading?.firmwareVersion ?? 'N/A',
      ),
      device: detail.device,
    );
  }

  List<VitalReading> applyReadings(List<VitalReading> readings, String patientId) {
    if (!_state.active || patientId != 'PT-00100') {
      return readings;
    }

    final demoReading = VitalReading(
      timestamp: (_state.triggeredAt ?? DateTime.now()).toIso8601String(),
      systolic: 168,
      diastolic: 104,
      spo2: 89,
      heartRate: 124,
      temperature: 38.2,
      fallDetected: false,
    );

    return [demoReading, ...readings];
  }

  List<AlertItem> applyAlerts(List<AlertItem> alerts, String? patientId) {
    if (!_state.active || patientId != 'PT-00100') {
      return alerts;
    }

    final demoAlert = AlertItem(
      id: 'demo-emergency-alert',
      patientId: 'PT-00100',
      ruleCode: 'BP_CRITICAL_HIGH',
      message: 'Blood pressure exceeded normal range (168/104)',
      severity: 'RED',
      status: 'OPEN',
      createdAt: (_state.triggeredAt ?? DateTime.now()).toIso8601String(),
      resolutionNote: null,
      resolvedAt: null,
    );

    return [demoAlert, ...alerts.where((alert) => alert.id != demoAlert.id)];
  }
}
