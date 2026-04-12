class Session {
  const Session({
    required this.id,
    required this.name,
    required this.email,
    required this.role,
    required this.linkedPatientIds,
  });

  final String id;
  final String name;
  final String email;
  final String role;
  final List<String> linkedPatientIds;

  factory Session.fromJson(Map<String, dynamic> json) {
    return Session(
      id: json['id'] as String,
      name: json['name'] as String,
      email: json['email'] as String,
      role: json['role'] as String,
      linkedPatientIds: (json['linkedPatientIds'] as List<dynamic>? ?? const [])
          .map((item) => item as String)
          .toList(),
    );
  }
}

class PatientSummary {
  const PatientSummary({
    required this.id,
    required this.fullName,
    required this.city,
    required this.deviceId,
    required this.age,
    required this.gender,
  });

  final String id;
  final String fullName;
  final String city;
  final String deviceId;
  final int age;
  final String gender;

  factory PatientSummary.fromJson(Map<String, dynamic> json) {
    return PatientSummary(
      id: json['id'] as String,
      fullName: json['fullName'] as String,
      city: json['city'] as String,
      deviceId: json['deviceId'] as String,
      age: json['age'] as int? ?? 0,
      gender: json['gender'] as String? ?? '',
    );
  }
}

class LatestReadingSnapshot {
  const LatestReadingSnapshot({
    required this.timestamp,
    required this.bpSystolic,
    required this.bpDiastolic,
    required this.spo2,
    required this.heartRate,
    required this.temperature,
    required this.fallDetected,
    required this.signalQuality,
    required this.firmwareVersion,
  });

  final String timestamp;
  final int bpSystolic;
  final int bpDiastolic;
  final int spo2;
  final int heartRate;
  final num temperature;
  final bool fallDetected;
  final String signalQuality;
  final String firmwareVersion;

  factory LatestReadingSnapshot.fromJson(Map<String, dynamic> json) {
    return LatestReadingSnapshot(
      timestamp: json['timestamp'] as String,
      bpSystolic: json['bpSystolic'] as int,
      bpDiastolic: json['bpDiastolic'] as int,
      spo2: json['spo2'] as int,
      heartRate: json['heartRate'] as int,
      temperature: json['temperature'] as num,
      fallDetected: json['fallDetected'] as bool? ?? false,
      signalQuality: json['signalQuality'] as String? ?? 'UNKNOWN',
      firmwareVersion: json['firmwareVersion'] as String? ?? 'N/A',
    );
  }
}

class DeviceSummary {
  const DeviceSummary({
    required this.id,
    required this.status,
    required this.signalQuality,
    required this.firmwareVersion,
    this.lastSeenAt,
  });

  final String id;
  final String status;
  final String signalQuality;
  final String firmwareVersion;
  final String? lastSeenAt;

  factory DeviceSummary.fromJson(Map<String, dynamic> json) {
    return DeviceSummary(
      id: json['id'] as String,
      status: json['status'] as String? ?? 'UNKNOWN',
      signalQuality: json['signalQuality'] as String? ?? 'UNKNOWN',
      firmwareVersion: json['firmwareVersion'] as String? ?? 'N/A',
      lastSeenAt: json['lastSeenAt'] as String?,
    );
  }
}

class PatientDetail {
  const PatientDetail({
    required this.id,
    required this.fullName,
    required this.city,
    required this.age,
    required this.gender,
    required this.latestReading,
    required this.device,
  });

  final String id;
  final String fullName;
  final String city;
  final int age;
  final String gender;
  final LatestReadingSnapshot? latestReading;
  final DeviceSummary? device;

  factory PatientDetail.fromJson(Map<String, dynamic> json) {
    return PatientDetail(
      id: json['id'] as String,
      fullName: json['fullName'] as String,
      city: json['city'] as String,
      age: json['age'] as int? ?? 0,
      gender: json['gender'] as String? ?? '',
      latestReading: json['latestReading'] is Map<String, dynamic>
          ? LatestReadingSnapshot.fromJson(json['latestReading'] as Map<String, dynamic>)
          : null,
      device: json['device'] is Map<String, dynamic>
          ? DeviceSummary.fromJson(json['device'] as Map<String, dynamic>)
          : null,
    );
  }
}

class VitalReading {
  const VitalReading({
    required this.timestamp,
    required this.systolic,
    required this.diastolic,
    required this.spo2,
    required this.heartRate,
    required this.temperature,
    required this.fallDetected,
  });

  final String timestamp;
  final int systolic;
  final int diastolic;
  final int spo2;
  final int heartRate;
  final num temperature;
  final bool fallDetected;

  factory VitalReading.fromJson(Map<String, dynamic> json) {
    final vitals = json['vitals'] as Map<String, dynamic>;
    return VitalReading(
      timestamp: json['timestamp'] as String,
      systolic: vitals['bp_systolic'] as int,
      diastolic: vitals['bp_diastolic'] as int,
      spo2: vitals['spo2'] as int,
      heartRate: vitals['heart_rate'] as int,
      temperature: vitals['temperature'] as num,
      fallDetected: vitals['fall_detected'] as bool? ?? false,
    );
  }
}

class AlertItem {
  const AlertItem({
    required this.id,
    required this.patientId,
    required this.ruleCode,
    required this.message,
    required this.severity,
    required this.status,
    required this.createdAt,
    this.resolvedAt,
    this.resolutionNote,
  });

  final String id;
  final String patientId;
  final String ruleCode;
  final String message;
  final String severity;
  final String status;
  final String createdAt;
  final String? resolvedAt;
  final String? resolutionNote;

  factory AlertItem.fromJson(Map<String, dynamic> json) {
    return AlertItem(
      id: json['id'] as String,
      patientId: json['patientId'] as String,
      ruleCode: json['ruleCode'] as String? ?? 'UNKNOWN',
      message: json['message'] as String,
      severity: json['severity'] as String,
      status: json['status'] as String,
      createdAt: json['createdAt'] as String,
      resolvedAt: json['resolvedAt'] as String?,
      resolutionNote: json['resolutionNote'] as String?,
    );
  }
}

class NotificationSettings {
  const NotificationSettings({
    required this.pushEnabled,
    required this.smsEnabled,
    required this.emailEnabled,
  });

  final bool pushEnabled;
  final bool smsEnabled;
  final bool emailEnabled;

  factory NotificationSettings.fromJson(Map<String, dynamic> json) {
    return NotificationSettings(
      pushEnabled: json['pushEnabled'] as bool? ?? true,
      smsEnabled: json['smsEnabled'] as bool? ?? false,
      emailEnabled: json['emailEnabled'] as bool? ?? true,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'pushEnabled': pushEnabled,
      'smsEnabled': smsEnabled,
      'emailEnabled': emailEnabled,
    };
  }
}
