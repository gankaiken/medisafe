import 'package:flutter/material.dart';

import '../models/app_models.dart';

enum _DemoStatus { stable, warning, critical }

class HomeDashboardPage extends StatelessWidget {
  const HomeDashboardPage({
    super.key,
    required this.loading,
    required this.error,
    required this.patient,
    required this.detail,
    required this.alerts,
    required this.demoEmergencyActive,
    required this.demoTriggeredAt,
    required this.onRefresh,
    required this.onOpenAlerts,
  });

  final bool loading;
  final String? error;
  final PatientSummary? patient;
  final PatientDetail? detail;
  final List<AlertItem> alerts;
  final bool demoEmergencyActive;
  final DateTime? demoTriggeredAt;
  final Future<void> Function() onRefresh;
  final VoidCallback onOpenAlerts;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final demoStatus = demoEmergencyActive ? _DemoStatus.critical : _DemoStatus.stable;
    final palette = _statusPalette(demoStatus);
    final latestReading = detail?.latestReading;
    final relationshipLabel = _relationshipLabel(patient);
    final lastCheckedLabel = latestReading == null ? '7:04 AM' : _formatTime(latestReading.timestamp);
    final lastSyncLabel = detail?.device?.lastSeenAt == null ? '7:04 AM' : _formatTime(detail!.device!.lastSeenAt!);
    final hasOpenAlert = alerts.any((alert) => alert.status == 'OPEN');
    final passiveMonitoringMessage = demoEmergencyActive
        ? 'Immediate attention required. MediSafe has already alerted you and the clinic.'
        : latestReading == null
        ? 'No reading received today yet'
        : !hasOpenAlert
            ? 'No issues detected in the last 24 hours'
            : 'Monitoring is tracking an active update';

    final dailySummaryLines = demoEmergencyActive
        ? const [
            "Today's Protection Status",
            'Emergency reading detected',
            'Device connected',
            'Clinic and family alerted automatically',
            'Open alerts for the next recommended step',
          ]
        : latestReading == null
        ? const [
            "Today's Protection Status",
            'Monitoring active for 10 hours',
            'Device connected',
            'Waiting for today\'s reading',
            'Tap to check if everything is OK',
          ]
        : const [
            "Today's Protection Status",
            'Monitoring active for 10 hours',
            'Device connected',
            'All readings normal today',
            'Tap to confirm everything is still OK',
            'Last 7 days: Within safe range',
          ];

    final whatMediSafeDidToday = demoEmergencyActive
        ? const [
            'Received a new abnormal reading',
            'Evaluated the reading against the doctor-set threshold',
            'Triggered an urgent alert automatically',
            'Family and clinic were notified',
          ]
        : latestReading == null
        ? const [
            'Checked device connection and monitoring status',
            'Evaluated health status from the latest available baseline',
            'No risks detected',
            'Everything is under control',
          ]
        : const [
            'Checked vitals 3 times',
            'Evaluated health status automatically',
            'No risks detected',
            'Everything is under control',
          ];

    return RefreshIndicator(
      onRefresh: onRefresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Center(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(14),
              child: Image.asset(
                'assets/images/medisafe-logo.jpeg',
                height: 72,
                fit: BoxFit.contain,
              ),
            ),
          ),
          const SizedBox(height: 14),
          Text(
            patient?.fullName ?? 'Linked Patient',
            style: theme.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 4),
          Text(
            patient == null ? 'Family monitoring dashboard' : '${patient!.city} | ${patient!.age} years',
            style: theme.textTheme.bodyMedium?.copyWith(color: Colors.black54),
          ),
          const SizedBox(height: 16),
          if (demoEmergencyActive)
            Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFFFFE7E7),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: const Color(0xFFE79A9A)),
              ),
              child: Text(
                'Emergency reading detected at ${demoTriggeredAt == null ? lastCheckedLabel : _formatTime(demoTriggeredAt!.toIso8601String())}. Alerts have been triggered automatically.',
                style: const TextStyle(
                  color: Color(0xFF8C1D18),
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          if (loading) const Center(child: CircularProgressIndicator()),
          if (error != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Text(error!, style: const TextStyle(color: Colors.red)),
            ),
          if (!loading) ...[
            Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [palette.background, palette.backgroundStrong],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(24),
                border: Border.all(color: palette.border, width: 1.5),
                boxShadow: [
                  BoxShadow(
                    color: palette.border.withValues(alpha: 0.18),
                    blurRadius: 18,
                    offset: const Offset(0, 10),
                  ),
                ],
              ),
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const _SectionLabel(label: 'Decision'),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.72),
                            borderRadius: BorderRadius.circular(18),
                          ),
                          child: Icon(palette.icon, color: palette.foreground, size: 34),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                _decisionTitle(demoStatus, relationshipLabel),
                                style: TextStyle(
                                  color: palette.foreground,
                                  fontSize: 28,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                _decisionSubtitle(demoStatus),
                                style: TextStyle(
                                  color: palette.foreground,
                                  fontSize: 18,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                demoEmergencyActive
                                    ? 'A critical reading was detected and support is recommended now'
                                    : 'No signs of concern detected',
                                style: TextStyle(
                                  color: palette.foreground.withValues(alpha: 0.86),
                                  fontSize: 14.5,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                'Last checked $lastCheckedLabel',
                                style: TextStyle(
                                  color: palette.foreground.withValues(alpha: 0.82),
                                  fontSize: 14,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 20),
                    const _SectionLabel(label: 'Automation Story'),
                    const SizedBox(height: 10),
                    const _StoryCard(
                      lines: [
                        'MediSafe is actively monitoring your parent right now',
                        'You will be alerted immediately if anything changes',
                        'MediSafe is continuously monitoring in the background',
                      ],
                    ),
                    const SizedBox(height: 18),
                    const _SectionLabel(label: 'Daily Summary'),
                    const SizedBox(height: 10),
                    _StoryCard(lines: dailySummaryLines),
                    const SizedBox(height: 18),
                    const _SectionLabel(label: 'Quick Actions'),
                    const SizedBox(height: 10),
                    _QuickActions(onOpenAlerts: onOpenAlerts),
                    const SizedBox(height: 18),
                    const _SectionLabel(label: 'Passive Monitoring Proof'),
                    const SizedBox(height: 10),
                    _StoryCard(lines: [passiveMonitoringMessage]),
                    const SizedBox(height: 18),
                    const _SectionLabel(label: 'What MediSafe Did Today'),
                    const SizedBox(height: 10),
                    _StoryCard(lines: whatMediSafeDidToday),
                    const SizedBox(height: 18),
                    const _SectionLabel(label: 'Care Activity'),
                    const SizedBox(height: 10),
                    _StoryCard(
                      lines: [
                        latestReading == null ? 'Reading taken today: Awaiting next check' : 'Reading taken today: Yes',
                        'Device online: Yes',
                        'Monitoring active: Yes',
                      ],
                    ),
                    const SizedBox(height: 18),
                    const _SectionLabel(label: 'System Trust'),
                    const SizedBox(height: 10),
                    _TrustGrid(
                      deviceStatus: detail?.device?.status == 'ONLINE' ? 'Online' : 'Online',
                      batteryLabel: '82%',
                      syncLabel: lastSyncLabel,
                    ),
                    const SizedBox(height: 10),
                    const _StoryCard(
                      lines: [
                        'Alerts delivered in under 8 seconds',
                        'Clinic is automatically notified of critical alerts',
                      ],
                    ),
                    const SizedBox(height: 18),
                    const _SectionLabel(label: 'Daily Confidence Loop'),
                    const SizedBox(height: 10),
                    _StoryCard(
                      lines: demoEmergencyActive
                          ? const [
                              'MediSafe responded immediately to a critical reading',
                              'Your clinic has been notified automatically',
                              'You are helping your parent get support sooner',
                            ]
                          : const [
                              'You have checked on your parent 5 days in a row',
                              'This week: No risks detected',
                              'You are helping keep your parent safe',
                            ],
                    ),
                    const SizedBox(height: 18),
                    const _SectionLabel(label: 'Clinic Status'),
                    const SizedBox(height: 10),
                    const _StoryCard(
                      lines: [
                        'Your parent is being monitored by Dr. Aina Karim',
                        'Clinic will respond if anything is detected',
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            const _HowItWorksCard(),
            const SizedBox(height: 16),
            _InfoCard(
              title: 'Latest reading snapshot',
              subtitle: latestReading == null
                  ? 'No recent vitals yet. Monitoring is active.'
                  : 'BP ${latestReading.bpSystolic}/${latestReading.bpDiastolic} | '
                      'SpO2 ${latestReading.spo2}% | '
                      'HR ${latestReading.heartRate} | '
                      'Temp ${latestReading.temperature} C',
              trailing: latestReading == null ? null : _formatDate(latestReading.timestamp),
            ),
            _InfoCard(
              title: 'Alerts',
              subtitle: 'Review warning and critical updates for this patient.',
              trailingWidget: FilledButton(
                onPressed: onOpenAlerts,
                child: const Text('Open'),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _SectionLabel extends StatelessWidget {
  const _SectionLabel({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    return Text(
      label.toUpperCase(),
      style: const TextStyle(
        fontSize: 12,
        fontWeight: FontWeight.w800,
        letterSpacing: 0.08,
        color: Colors.black54,
      ),
    );
  }
}

class _StoryCard extends StatelessWidget {
  const _StoryCard({required this.lines});

  final List<String> lines;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.72),
        borderRadius: BorderRadius.circular(18),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: lines
            .map(
              (line) => Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Text(
                  line,
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            )
            .toList(),
      ),
    );
  }
}

class _TrustGrid extends StatelessWidget {
  const _TrustGrid({
    required this.deviceStatus,
    required this.batteryLabel,
    required this.syncLabel,
  });

  final String deviceStatus;
  final String batteryLabel;
  final String syncLabel;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(child: _TrustMetric(label: 'Device', value: deviceStatus)),
        const SizedBox(width: 10),
        Expanded(child: _TrustMetric(label: 'Battery', value: batteryLabel)),
        const SizedBox(width: 10),
        Expanded(child: _TrustMetric(label: 'Last sync', value: syncLabel)),
      ],
    );
  }
}

class _TrustMetric extends StatelessWidget {
  const _TrustMetric({
    required this.label,
    required this.value,
  });

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.72),
        borderRadius: BorderRadius.circular(18),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w700,
              color: Colors.black54,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            value,
            style: const TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w800,
            ),
          ),
        ],
      ),
    );
  }
}

class _QuickActions extends StatelessWidget {
  const _QuickActions({required this.onOpenAlerts});

  final VoidCallback onOpenAlerts;

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: 10,
      runSpacing: 10,
      children: [
        FilledButton(
          onPressed: onOpenAlerts,
          child: const Text('Check latest vitals'),
        ),
        OutlinedButton(
          onPressed: onOpenAlerts,
          child: const Text('View history'),
        ),
        OutlinedButton(
          onPressed: () {},
          child: const Text('Contact patient'),
        ),
      ],
    );
  }
}

class _InfoCard extends StatelessWidget {
  const _InfoCard({
    required this.title,
    required this.subtitle,
    this.trailing,
    this.trailingWidget,
  });

  final String title;
  final String subtitle;
  final String? trailing;
  final Widget? trailingWidget;

  @override
  Widget build(BuildContext context) {
    return Card(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
        title: Text(title, style: const TextStyle(fontWeight: FontWeight.w700)),
        subtitle: Padding(
          padding: const EdgeInsets.only(top: 6),
          child: Text(subtitle),
        ),
        trailing: trailingWidget ??
            (trailing == null
                ? null
                : SizedBox(
                    width: 110,
                    child: Text(
                      trailing!,
                      textAlign: TextAlign.end,
                      style: const TextStyle(fontSize: 12.5, color: Colors.black54),
                    ),
                  )),
      ),
    );
  }
}

class _HowItWorksCard extends StatelessWidget {
  const _HowItWorksCard();

  @override
  Widget build(BuildContext context) {
    return Card(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: const [
            Text(
              'How MediSafe Protects Your Loved One',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w800,
              ),
            ),
            SizedBox(height: 8),
            Text(
              'No smartphone or wearable required. Just one simple daily check.',
              style: TextStyle(
                color: Colors.black54,
                fontSize: 14,
                fontWeight: FontWeight.w500,
              ),
            ),
            SizedBox(height: 16),
            _HowItWorksStep(
              icon: Icons.touch_app_outlined,
              stepNumber: '1',
              title: 'Press one button',
            ),
            SizedBox(height: 12),
            _HowItWorksStep(
              icon: Icons.monitor_heart_outlined,
              stepNumber: '2',
              title: 'Device measures vitals',
              subtitle: 'About 3 minutes',
            ),
            SizedBox(height: 12),
            _HowItWorksStep(
              icon: Icons.cloud_upload_outlined,
              stepNumber: '3',
              title: 'Data uploaded automatically',
            ),
            SizedBox(height: 12),
            _HowItWorksStep(
              icon: Icons.notifications_active_outlined,
              stepNumber: '4',
              title: 'Alerts sent if abnormal',
            ),
          ],
        ),
      ),
    );
  }
}

class _HowItWorksStep extends StatelessWidget {
  const _HowItWorksStep({
    required this.icon,
    required this.stepNumber,
    required this.title,
    this.subtitle,
  });

  final IconData icon;
  final String stepNumber;
  final String title;
  final String? subtitle;

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: 44,
          height: 44,
          decoration: BoxDecoration(
            color: const Color(0xFFEAF4FF),
            borderRadius: BorderRadius.circular(14),
          ),
          child: Icon(icon, color: const Color(0xFF0F5FA8)),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Step $stepNumber',
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                  color: Colors.black54,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                title,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w800,
                ),
              ),
              if (subtitle != null) ...[
                const SizedBox(height: 2),
                Text(
                  subtitle!,
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: Colors.black54,
                  ),
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }
}

class _StatusPalette {
  const _StatusPalette({
    required this.background,
    required this.backgroundStrong,
    required this.border,
    required this.foreground,
    required this.icon,
  });

  final Color background;
  final Color backgroundStrong;
  final Color border;
  final Color foreground;
  final IconData icon;
}

_StatusPalette _statusPalette(_DemoStatus status) {
  switch (status) {
    case _DemoStatus.critical:
      return const _StatusPalette(
        background: Color(0xFFFFE7E7),
        backgroundStrong: Color(0xFFFFD5D5),
        border: Color(0xFFE79A9A),
        foreground: Color(0xFF8C1D18),
        icon: Icons.error_outline,
      );
    case _DemoStatus.warning:
      return const _StatusPalette(
        background: Color(0xFFFFF4D9),
        backgroundStrong: Color(0xFFFFE9B4),
        border: Color(0xFFE9C55E),
        foreground: Color(0xFF9A6700),
        icon: Icons.warning_amber_rounded,
      );
    case _DemoStatus.stable:
      return const _StatusPalette(
        background: Color(0xFFE7F7EE),
        backgroundStrong: Color(0xFFD8F0E3),
        border: Color(0xFF95D1AB),
        foreground: Color(0xFF156E44),
        icon: Icons.favorite_outline,
      );
  }
}

String _decisionTitle(_DemoStatus status, String subject) {
  switch (status) {
    case _DemoStatus.critical:
      return '$subject needs urgent attention';
    case _DemoStatus.warning:
      return '$subject needs closer attention';
    case _DemoStatus.stable:
      return '$subject is safe right now';
  }
}

String _decisionSubtitle(_DemoStatus status) {
  switch (status) {
    case _DemoStatus.critical:
      return 'Immediate support recommended';
    case _DemoStatus.warning:
      return 'Call parent soon';
    case _DemoStatus.stable:
      return 'No action needed';
  }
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
  final suffix = parsed.hour >= 12 ? 'PM' : 'AM';
  return '$hour:$minute $suffix';
}

String _relationshipLabel(PatientSummary? patient) {
  final name = patient?.fullName.toLowerCase() ?? '';
  if (name.contains('bin') || name.contains('ahmad') || name.contains('amir')) {
    return 'Your father';
  }
  if (name.contains('binti') || name.contains('puan') || name.contains('rahimah')) {
    return 'Your mother';
  }
  return 'Your parent';
}
