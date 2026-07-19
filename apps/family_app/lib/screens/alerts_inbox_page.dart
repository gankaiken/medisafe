import 'package:flutter/material.dart';

import '../models/app_models.dart';

class AlertsInboxPage extends StatelessWidget {
  const AlertsInboxPage({
    super.key,
    required this.loading,
    required this.error,
    required this.alerts,
    required this.demoEmergencyActive,
    required this.demoTriggeredAt,
    required this.onRefresh,
    required this.onOpenAlert,
  });

  final bool loading;
  final String? error;
  final List<AlertItem> alerts;
  final bool demoEmergencyActive;
  final DateTime? demoTriggeredAt;
  final Future<void> Function() onRefresh;
  final Future<void> Function(AlertItem alert) onOpenAlert;

  @override
  Widget build(BuildContext context) {
    final displayAlerts = _buildDemoAlerts(alerts, demoEmergencyActive, demoTriggeredAt);

    return RefreshIndicator(
      onRefresh: onRefresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(
            'Alerts Inbox',
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 6),
          const Text(
            'MediSafe explains what was detected, what happens next, and when to act.',
            style: TextStyle(color: Colors.black54),
          ),
          const SizedBox(height: 16),
          if (loading) const Center(child: CircularProgressIndicator()),
          if (error != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Text(error!, style: const TextStyle(color: Colors.red)),
            ),
          if (!loading && demoEmergencyActive)
            Container(
              margin: const EdgeInsets.only(bottom: 14),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFFFFE7E7),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: const Color(0xFFE59A9A)),
              ),
              child: Text(
                'New emergency alert received at ${_formatTime((demoTriggeredAt ?? DateTime.now()).toIso8601String())}.',
                style: const TextStyle(
                  color: Color(0xFF8C1D18),
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          ...displayAlerts.map(
            (alert) {
              final isCritical = alert.severity == 'RED';
              final palette = isCritical
                  ? const _AlertPalette(
                      background: Color(0xFFFFE7E7),
                      border: Color(0xFFE59A9A),
                      foreground: Color(0xFF8C1D18),
                      label: 'Immediate attention required',
                      chip: Color(0xFFF8CACA),
                    )
                  : const _AlertPalette(
                      background: Color(0xFFFFF4D9),
                      border: Color(0xFFE8C45E),
                      foreground: Color(0xFF9A6700),
                      label: 'Early signs detected',
                      chip: Color(0xFFFFE7B0),
                    );

              return Container(
                margin: const EdgeInsets.only(bottom: 14),
                decoration: BoxDecoration(
                  color: palette.background,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: palette.border, width: 1.5),
                ),
                child: InkWell(
                  borderRadius: BorderRadius.circular(18),
                  onTap: () => onOpenAlert(alert),
                  child: Padding(
                    padding: const EdgeInsets.all(18),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                              decoration: BoxDecoration(
                                color: palette.chip,
                                borderRadius: BorderRadius.circular(999),
                              ),
                              child: Text(
                                palette.label,
                                style: TextStyle(
                                  color: palette.foreground,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                            const Spacer(),
                            const Icon(Icons.chevron_right),
                          ],
                        ),
                        const SizedBox(height: 14),
                        Text(
                          _detectionText(alert),
                          style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 17),
                        ),
                        const SizedBox(height: 12),
                        _NarrativeLine(
                          label: 'Seriousness',
                          value: isCritical
                              ? 'Immediate attention may be required'
                              : 'Early signs have been detected',
                        ),
                        const SizedBox(height: 8),
                        _NarrativeLine(
                          label: 'Why this matters',
                          value: isCritical
                              ? 'Sustained high heart rate can indicate cardiac stress'
                              : 'Low oxygen levels may affect breathing stability',
                        ),
                        const SizedBox(height: 8),
                        _NarrativeLine(
                          label: 'Compared to normal',
                          value: isCritical ? '+25 above baseline' : '-3 below baseline',
                        ),
                        const SizedBox(height: 8),
                        const _NarrativeLine(label: 'Automation', value: 'Alert sent automatically'),
                        const SizedBox(height: 8),
                        const _NarrativeLine(label: 'Escalation', value: 'Clinic notified for critical cases'),
                        const SizedBox(height: 8),
                        _NarrativeLine(
                          label: 'Action',
                          value: isCritical ? 'Recommended: Call parent now' : 'Recommended: Call parent soon',
                          emphasize: true,
                        ),
                        const SizedBox(height: 12),
                        _TimelineRow(timeLabel: _formatTime(alert.createdAt), label: 'Reading taken'),
                        _TimelineRow(timeLabel: _formatTime(alert.createdAt), label: 'Status evaluated'),
                        _TimelineRow(timeLabel: _formatTime(alert.createdAt), label: 'Alert triggered'),
                        _TimelineRow(timeLabel: _formatTime(alert.createdAt), label: 'Family notified'),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),
        ],
      ),
    );
  }
}

class _NarrativeLine extends StatelessWidget {
  const _NarrativeLine({
    required this.label,
    required this.value,
    this.emphasize = false,
  });

  final String label;
  final String value;
  final bool emphasize;

  @override
  Widget build(BuildContext context) {
    return Text.rich(
      TextSpan(
        children: [
          TextSpan(
            text: '$label: ',
            style: const TextStyle(
              fontWeight: FontWeight.w700,
              color: Colors.black87,
            ),
          ),
          TextSpan(
            text: value,
            style: TextStyle(
              fontWeight: emphasize ? FontWeight.w800 : FontWeight.w500,
              color: Colors.black87,
            ),
          ),
        ],
      ),
    );
  }
}

class _TimelineRow extends StatelessWidget {
  const _TimelineRow({
    required this.timeLabel,
    required this.label,
  });

  final String timeLabel;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 6),
      child: Row(
        children: [
          SizedBox(
            width: 54,
            child: Text(
              timeLabel,
              style: const TextStyle(
                fontWeight: FontWeight.w700,
                color: Colors.black54,
              ),
            ),
          ),
          const Text('-> ', style: TextStyle(color: Colors.black45)),
          Expanded(
            child: Text(
              label,
              style: const TextStyle(color: Colors.black87),
            ),
          ),
        ],
      ),
    );
  }
}

class _AlertPalette {
  const _AlertPalette({
    required this.background,
    required this.border,
    required this.foreground,
    required this.label,
    required this.chip,
  });

  final Color background;
  final Color border;
  final Color foreground;
  final String label;
  final Color chip;
}

List<AlertItem> _buildDemoAlerts(List<AlertItem> source, bool demoEmergencyActive, DateTime? demoTriggeredAt) {
  if (demoEmergencyActive) {
    final emergencyAlert = AlertItem(
      id: 'demo-emergency-alert',
      patientId: 'PT-00100',
      ruleCode: 'BP_CRITICAL_HIGH',
      message: 'Blood pressure exceeded normal range (168/104)',
      severity: 'RED',
      status: 'OPEN',
      createdAt: (demoTriggeredAt ?? DateTime.now()).toIso8601String(),
      resolutionNote: null,
      resolvedAt: null,
    );

    return [emergencyAlert, ...source.where((item) => item.id != emergencyAlert.id)];
  }

  final critical = source.where((item) => item.severity == 'RED').toList();
  final warning = source.where((item) => item.severity == 'AMBER').toList();

  final criticalAlert = critical.isNotEmpty
      ? critical.first
      : const AlertItem(
          id: 'demo-critical',
          patientId: 'PT-00100',
          ruleCode: 'HEART_RATE_HIGH',
          message: 'Heart rate too high',
          severity: 'RED',
          status: 'OPEN',
          createdAt: '2026-04-13T07:04:00Z',
          resolutionNote: null,
          resolvedAt: null,
        );

  final warningAlert = warning.isNotEmpty
      ? warning.first
      : const AlertItem(
          id: 'demo-warning',
          patientId: 'PT-00100',
          ruleCode: 'SPO2_LOW',
          message: 'Oxygen level slightly low',
          severity: 'AMBER',
          status: 'OPEN',
          createdAt: '2026-04-13T07:04:00Z',
          resolutionNote: null,
          resolvedAt: null,
        );

  return source.isNotEmpty ? source : [criticalAlert, warningAlert];
}

String _detectionText(AlertItem alert) {
  if (alert.ruleCode == 'HEART_RATE_HIGH') {
    return 'Heart rate exceeded normal range';
  }
  if (alert.ruleCode == 'SPO2_LOW') {
    return 'Oxygen level fell below normal range';
  }
  if (alert.ruleCode.contains('BP') || alert.ruleCode.contains('SYSTOLIC')) {
    return 'Blood pressure exceeded normal range';
  }
  return alert.message;
}

String _formatTime(String value) {
  final parsed = DateTime.tryParse(value)?.toLocal();
  if (parsed == null) return value;

  final hour = parsed.hour == 0
      ? 12
      : parsed.hour > 12
          ? parsed.hour - 12
          : parsed.hour;
  final minute = parsed.minute.toString().padLeft(2, '0');
  return '$hour:$minute';
}
