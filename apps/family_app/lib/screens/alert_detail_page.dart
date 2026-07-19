import 'package:flutter/material.dart';

import '../models/app_models.dart';

class AlertDetailPage extends StatelessWidget {
  const AlertDetailPage({
    super.key,
    required this.alert,
    required this.demoEmergencyActive,
  });

  final AlertItem alert;
  final bool demoEmergencyActive;

  @override
  Widget build(BuildContext context) {
    final isCritical = alert.severity == 'RED';
    final foreground = isCritical ? const Color(0xFF8C1D18) : const Color(0xFF9A6700);
    final background = isCritical ? const Color(0xFFFFE7E7) : const Color(0xFFFFF4D9);
    final border = isCritical ? const Color(0xFFE59A9A) : const Color(0xFFE8C45E);
    final severityLabel = isCritical ? 'Immediate attention required' : 'Early signs detected';

    return Scaffold(
      appBar: AppBar(title: const Text('Alert Detail')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            decoration: BoxDecoration(
              color: background,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: border, width: 1.5),
            ),
            child: Padding(
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.65),
                      borderRadius: BorderRadius.circular(999),
                    ),
                    child: Text(
                      severityLabel,
                      style: TextStyle(
                        color: foreground,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),
                  Text(
                    _headlineText(alert),
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(
                          color: foreground,
                          fontWeight: FontWeight.w800,
                        ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    _headlineSupport(alert),
                    style: TextStyle(
                      color: foreground.withValues(alpha: 0.86),
                      fontWeight: FontWeight.w600,
                      height: 1.45,
                    ),
                  ),
                  const SizedBox(height: 16),
                  _SectionCard(
                    title: 'What was detected',
                    child: Text(
                      _detectionText(alert),
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                        color: Colors.black87,
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  _SectionCard(
                    title: 'Why this matters',
                    child: Text(
                      _whyThisMatters(alert),
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w600,
                        color: Colors.black87,
                        height: 1.45,
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  const _SectionCard(
                    title: 'What MediSafe already did',
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _SystemStep(label: 'Alert sent automatically'),
                        SizedBox(height: 8),
                        _SystemStep(label: 'Clinic notified for critical cases'),
                        SizedBox(height: 8),
                        _SystemStep(label: 'Event logged'),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                  _SectionCard(
                    title: 'What you can do now',
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _ActionButton(
                          label: isCritical ? 'Call parent now' : 'Call parent soon',
                          filled: true,
                        ),
                        const SizedBox(height: 10),
                        const _ActionButton(label: 'Contact clinic'),
                        const SizedBox(height: 10),
                        const _ActionButton(label: 'Mark as reviewed'),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                  _SectionCard(
                    title: 'Timeline',
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _TimelineRow(timeLabel: _formatTime(alert.createdAt), label: 'Reading received'),
                        _TimelineRow(timeLabel: _formatTime(alert.createdAt), label: 'Status evaluated'),
                        _TimelineRow(timeLabel: _formatTime(alert.createdAt), label: 'Alert triggered'),
                        _TimelineRow(timeLabel: _formatTime(alert.createdAt), label: 'Family notified'),
                        if (demoEmergencyActive || isCritical)
                          _TimelineRow(timeLabel: _formatTime(alert.createdAt), label: 'Clinic notified'),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                  _SectionCard(
                    title: 'Confidence layer',
                    child: Column(
                      children: [
                        const _InfoRow(label: 'Device', value: 'Online'),
                        _InfoRow(label: 'Reading time', value: _formatDate(alert.createdAt)),
                        _InfoRow(label: 'Last sync', value: _formatTime(alert.createdAt)),
                        _InfoRow(label: 'Status', value: alert.status),
                        _InfoRow(
                          label: 'Resolved',
                          value: alert.resolvedAt == null ? 'Not resolved' : _formatDate(alert.resolvedAt!),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _SectionCard extends StatelessWidget {
  const _SectionCard({
    required this.title,
    required this.child,
  });

  final String title;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.74),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w800,
              letterSpacing: 0.08,
              color: Colors.black54,
            ),
          ),
          const SizedBox(height: 10),
          child,
        ],
      ),
    );
  }
}

class _SystemStep extends StatelessWidget {
  const _SystemStep({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          '✓',
          style: TextStyle(
            color: Color(0xFF156E44),
            fontWeight: FontWeight.w800,
          ),
        ),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            label,
            style: const TextStyle(
              fontWeight: FontWeight.w600,
              color: Colors.black87,
            ),
          ),
        ),
      ],
    );
  }
}

class _ActionButton extends StatelessWidget {
  const _ActionButton({
    required this.label,
    this.filled = false,
  });

  final String label;
  final bool filled;

  @override
  Widget build(BuildContext context) {
    if (filled) {
      return SizedBox(
        width: double.infinity,
        child: FilledButton(
          onPressed: () {},
          child: Text(label),
        ),
      );
    }

    return SizedBox(
      width: double.infinity,
      child: OutlinedButton(
        onPressed: () {},
        child: Text(label),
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
            width: 60,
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

class _InfoRow extends StatelessWidget {
  const _InfoRow({
    required this.label,
    required this.value,
  });

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(
              label,
              style: const TextStyle(fontWeight: FontWeight.w600),
            ),
          ),
          Expanded(child: Text(value)),
        ],
      ),
    );
  }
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

String _headlineText(AlertItem alert) {
  if (alert.severity == 'RED') {
    return 'Your parent may need attention now';
  }
  return 'Your parent may need a closer check today';
}

String _headlineSupport(AlertItem alert) {
  if (alert.severity == 'RED') {
    return 'A critical reading was detected and MediSafe has already started the response flow for you.';
  }
  return 'Early signs were detected and MediSafe is keeping this under close review.';
}

String _whyThisMatters(AlertItem alert) {
  if (alert.ruleCode == 'HEART_RATE_HIGH') {
    return 'Sustained high heart rate can indicate cardiac stress and may need immediate follow-up.';
  }
  if (alert.ruleCode == 'SPO2_LOW') {
    return 'Low oxygen levels may affect breathing stability and should be checked soon.';
  }
  if (alert.ruleCode.contains('BP') || alert.ruleCode.contains('SYSTOLIC')) {
    return 'Blood pressure above the normal range may increase the risk of a hypertension episode if left unchecked.';
  }
  return 'This reading is outside the expected safe range and should be reviewed soon.';
}

String _formatDate(String value) {
  return DateTime.tryParse(value)?.toLocal().toString() ?? value;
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
